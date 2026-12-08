import { pool } from "../../import"
import type { IDelivery, IEligibleDelivery } from "./delivery.model"

export class DeliveryRepository {
    static async registerDeliveries(event_id: string, tokens: string[]): Promise<void> {
      if (tokens.length === 0) return
      await pool.query(
        `INSERT INTO deliveries (event_id, device_token, status)
         SELECT $1, unnest($2::text[]), 'pending'
         ON CONFLICT (event_id, device_token) DO NOTHING`,
        [event_id, tokens]
      )
    }
    
    static async findEligible(tokens: string[]): Promise<IEligibleDelivery[]> {
        const result = await pool.query<IEligibleDelivery>(
            `SELECT dev.token AS device_token, dev.platform, row_to_json(e) AS event
               FROM devices dev
              CROSS JOIN LATERAL (
                    (SELECT d.event_id FROM deliveries d
                      WHERE d.device_token = dev.token AND d.status = 'pending'
                      ORDER BY d.id LIMIT 1)
                    UNION
                    (SELECT d.event_id FROM deliveries d
                       JOIN events he ON he.event_id = d.event_id
                      WHERE d.device_token = dev.token AND d.status = 'pending' AND he.priority = 'high'
                      ORDER BY d.id LIMIT 1)
              ) head
               JOIN events e ON e.event_id = head.event_id
              WHERE dev.token = ANY($1::text[])`,
            [tokens]
        )
        return result.rows
    }

    static async expireOrphaned(tokens: string[]): Promise<void> {
        await pool.query(
            `UPDATE deliveries d
                SET status = 'expired'
              WHERE d.device_token = ANY($1::text[])
                AND d.status = 'pending'
                AND NOT EXISTS (SELECT 1 FROM devices dev WHERE dev.token = d.device_token)`,
            [tokens]
        )
    }

    static async getTokensWithPending(): Promise<string[]> {
        const result = await pool.query<{ device_token: string }>(
            `SELECT DISTINCT device_token FROM deliveries WHERE status = 'pending'`
        )
        return result.rows.map((row) => row.device_token)
    }

    static async updateStatus(
        event_id: string,
        device_token: string,
        status: IDelivery['status']
    ): Promise<void> {
        await pool.query(
            `UPDATE deliveries 
                SET status = $1,
                    delivered_at = CASE WHEN $1 = 'delivered' AND delivered_at IS NULL THEN NOW() ELSE delivered_at END
                WHERE event_id = $2 AND device_token = $3`,
            [status, event_id, device_token]
        )
    }
    
    static async recordAttempt(event_id: string, device_token: string, error: string | null): Promise<void> {
        await pool.query(
            `UPDATE deliveries
                SET attempts = attempts + 1,
                    last_error = COALESCE($3, last_error)
              WHERE event_id = $1 AND device_token = $2`,
            [event_id, device_token, error]
        )
    }

    static async listByEvent(event_id: string): Promise<IDelivery[]> {
        const result = await pool.query<IDelivery>(
            `SELECT device_token, status, attempts, last_error, created_at, delivered_at
               FROM deliveries
              WHERE event_id = $1
              ORDER BY id`,
            [event_id]
        )
        return result.rows
    }

    static async getStatus(event_id: string, device_token: string): Promise<string | null> {
        const result = await pool.query(
            `SELECT status FROM deliveries WHERE event_id = $1 AND device_token = $2`,
            [event_id, device_token]
        )
        return result.rows[0]?.status ?? null
    }

    static async expireDevice(device_token: string, event_id: string): Promise<void> {
       await pool.query(
            `SELECT expire_device($1, $2)`,
            [device_token, event_id]
        )
    }
}