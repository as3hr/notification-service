export interface IEvent {
  event_id: string
  recipient_user_id: string
  title: string
  body: string
  priority: 'high' | 'normal'
  occurred_at: string
  created_at?: Date
}