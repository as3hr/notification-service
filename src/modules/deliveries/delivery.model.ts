import type { IDevice, IEvent } from "../../import"

export interface IDelivery {
    id?: number
    event_id: string
    device_token: string
    status: 'pending' | 'delivered' | 'failed' | 'expired'
    attempts?: number
    last_error?: string | null
    delivered_at?: Date | null
    created_at?: Date
}

export interface IEligibleDelivery {
    device_token: string
    platform: IDevice['platform']
    event: IEvent
}
