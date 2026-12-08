import { queue, type ServiceResponse } from "../../import"
import { DeliveryRepository } from "./delivery.repository"

export class DeliveryService {
    static async enqueueEligible(tokens: string[]): Promise<void> {
        if (tokens.length === 0) return
        await DeliveryRepository.expireOrphaned(tokens)
        const deliveries = await DeliveryRepository.findEligible(tokens)

        await queue.addBulk(
            deliveries.map(({ event, device_token, platform }) => ({
                name: 'deliver-notification',
                data: { event, device_token, platform },
                opts: {
                    jobId: `${event.event_id}-${device_token}`,
                    priority: event.priority === 'high' ? 1 : 2,
                },
            }))
        )
    }

    static async recoverPending(): Promise<void> {
        await this.enqueueEligible(await DeliveryRepository.getTokensWithPending())
    }

    static async updateStatus(
        event_id: string,
        device_token: string,
        status: 'pending' | 'delivered' | 'failed' | 'expired'
    ): Promise<ServiceResponse> {
        await DeliveryRepository.updateStatus(event_id, device_token, status)
        return { data: null, statusCode: 200 }
    }
}