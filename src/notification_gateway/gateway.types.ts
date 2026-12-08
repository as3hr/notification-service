export interface PushPayload {
    device_token: string
    platform: 'ios' | 'android' | 'web'
    event_id: string
    title: string
    body: string
    priority: 'high' | 'normal'
    callback_url: string
}

export interface PushResponse {
    message_id: string
    status: string
}

export interface CallbackPayload {
    event_id: string
    device_token: string
    delivered_at: string
    status: 'delivered'
}

export type GatewayResult =
    | { outcome: 'delivered'; message_id: string }
    | { outcome: 'expired' }
    | { outcome: 'rate_limited'; retry_after: number }
    | { outcome: 'transient_error'; status: number }
    | { outcome: 'dropped' }
    | { outcome: 'unreachable'; reason: string }