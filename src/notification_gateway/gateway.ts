import { client } from './api_client'
import type { PushPayload, GatewayResult } from './gateway.types'
import { appConfig } from '../config'

export async function pushToGateway(payload: PushPayload): Promise<GatewayResult> {
    try {
        const response = await client.call({
            url: `${appConfig.gatewayUrl}/push`,
            method: 'POST',
            data: payload,
            timeoutMs: appConfig.gatewayTimeoutMs,
        })

        switch (response.status) {
            case 202:
                return {
                    outcome: 'delivered',
                    message_id: (response.body as any).message_id,
                }
            case 410:
                return { outcome: 'expired' }
            case 429: {
                const retryAfter = Number(response.headers.get('Retry-After') ?? '1')
                return { outcome: 'rate_limited', retry_after: retryAfter }
            }
            case 500:
            case 503:
                return { outcome: 'transient_error', status: response.status }
            default:
                return { outcome: 'transient_error', status: response.status }
        }
    } catch (err: any) {
        if (err.name === 'AbortError') return { outcome: 'dropped' }
        return { outcome: 'unreachable', reason: String(err.code ?? err.cause?.code ?? err.message) }
    }
}