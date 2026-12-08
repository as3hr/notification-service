export interface IDevice {
  id?: number
  user_id: string
  token: string
  platform: 'ios' | 'android' | 'web'
  created_at?: Date
}