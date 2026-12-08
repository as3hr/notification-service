import { DelayedError, Job, UnrecoverableError, Worker, type JobProgress } from 'bullmq';
import { 
    appConfig, 
    DeliveryRepository, 
    DeliveryService,
    logger,
    pushToGateway, 
    type GatewayResult,
    type IEvent 
} from '../import';

interface DeliveryPayload {
    event: IEvent;
    platform: 'ios' | 'android' | 'web';
    device_token: string;
}

export const worker = new Worker('delivery', async (job, token) => {
        await _deliveryJobExecutor(job, token);
    }, {
    connection: {
        host: appConfig.redisHost,
        port: appConfig.redisPort,
    },
    concurrency: appConfig.deliveryConcurrency,
    lockDuration: 10_000,
    stalledInterval: 5_000,
    maxStalledCount: 10,
    limiter: {
        max: Math.max(1, Math.round(appConfig.deliveryStartsPerSecond / 10)),
        duration: 100,
    }}
);

worker.on('failed', async (job, err) => {
    if (!job) return
    const payload = job.data as DeliveryPayload
    const attemptsLeft = (job.opts.attempts ?? 1) - job.attemptsMade
    const permanent = err instanceof UnrecoverableError || err.name === 'UnrecoverableError' || attemptsLeft <= 0

    if (permanent) {
        await DeliveryRepository.updateStatus(
            payload.event.event_id,
            payload.device_token,
            'failed'
        )
        logger.error('delivery_failed', {
            event_id: payload.event.event_id,
            device_token: payload.device_token,
            reason: err.message,
        })
        await DeliveryService.enqueueEligible([payload.device_token])
        await job.remove().catch(() => undefined);
    }
})

async function _deliveryJobExecutor(
    job: Job<any, any, string, JobProgress>,
    token?: string
) {
    const payload = job.data as DeliveryPayload;
    if (!payload || !job.id) return;

    const existing = await DeliveryRepository.getStatus(
      payload.event.event_id,
      payload.device_token
    );
    if (existing === 'delivered' || existing === 'expired') {
      await DeliveryService.enqueueEligible([payload.device_token]);
      return;
    }
   
    const startedAt = Date.now();
    const result = await pushToGateway({
      device_token: payload.device_token,
      platform: payload.platform,
      ...payload.event,
      callback_url: appConfig.callbackUrl,
    });

    const error = failureReason(result);
    logger.info('push_attempt', {
      event_id: payload.event.event_id,
      device_token: payload.device_token,
      priority: payload.event.priority,
      outcome: result.outcome,
      error,
      duration_ms: Date.now() - startedAt,
    });
    await DeliveryRepository.recordAttempt(payload.event.event_id, payload.device_token, error);
    await _handleGatewayResponse(result, job, payload, token);
}

async function _handleGatewayResponse(
    result: GatewayResult,
    job: Job,
    payload: DeliveryPayload,
    token?: string
) {
    switch (result.outcome) {
        case 'delivered':
            await DeliveryRepository.updateStatus(
                payload.event.event_id,
                payload.device_token,
                'delivered'
            );
            await DeliveryService.enqueueEligible([payload.device_token]);
            break;

        case 'expired':
            await DeliveryRepository.expireDevice(
                payload.device_token,
                payload.event.event_id
            );
            await DeliveryService.enqueueEligible([payload.device_token]);
            break;

        case 'rate_limited':
            return retryLater(job, token, result.retry_after * 1000, failureReason(result)!);

        case 'transient_error':
        case 'dropped':
        case 'unreachable':
            return retryLater(job, token, backoffMs(job.attemptsStarted), failureReason(result)!);
    }
}

function failureReason(result: GatewayResult): string | null {
    switch (result.outcome) {
        case 'delivered': return null;
        case 'expired': return 'token_expired_410';
        case 'rate_limited': return 'rate_limited_429';
        case 'transient_error': return `gateway_${result.status}`;
        case 'dropped': return 'no_response';
        case 'unreachable': return `unreachable_${result.reason}`;
    }
}

async function retryLater(job: Job, token: string | undefined, delayMs: number, reason: string): Promise<never> {
    const age = Date.now() - job.timestamp;
    if (age > appConfig.retryWindowMs) {
        throw new UnrecoverableError(`gave up after ${Math.round(age / 1000)}s: ${reason}`);
    }
    await job.moveToDelayed(Date.now() + delayMs, token);
    throw new DelayedError();
}

function backoffMs(attempt: number): number {
    const exp = Math.min(appConfig.retryBaseMs * 2 ** Math.max(attempt - 1, 0), appConfig.retryMaxMs);
    return Math.round(exp * (0.5 + Math.random()));
}