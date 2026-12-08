import { pool, type AddEventDto, type IDevice } from "../../import"
import type { IEvent } from "./events.model"

export interface AcceptedEvent {
    event: IEvent | null
    devices: Pick<IDevice, "token" | "platform">[]
}

export class EventsRepository {
    static async acceptEvent(eventData: AddEventDto): Promise<AcceptedEvent> {
        const query = `
            WITH new_event AS (
                INSERT INTO events (
                    event_id,
                    recipient_user_id,
                    title,
                    body,
                    priority,
                    occurred_at
                )
                VALUES ($1, $2, $3, $4, $5, $6)
                ON CONFLICT (event_id) DO NOTHING
                RETURNING *
            ), user_devices AS (
                SELECT token, platform FROM devices WHERE user_id = $2
            ), new_deliveries AS (
                INSERT INTO deliveries (event_id, device_token, status)
                SELECT $1, token, 'pending' FROM user_devices
                ON CONFLICT (event_id, device_token) DO NOTHING
            )
            SELECT
                (SELECT row_to_json(new_event) FROM new_event) AS event,
                COALESCE((SELECT json_agg(user_devices) FROM user_devices), '[]'::json) AS devices
        `;

        const values = [
            eventData.event_id,
            eventData.recipient_user_id,
            eventData.title,
            eventData.body,
            eventData.priority,
            eventData.occurred_at,
        ];

        const result = await pool.query<AcceptedEvent>(query, values);
        return result.rows[0] as AcceptedEvent;
    }

    static async getEventById(eventId: string): Promise<IEvent | null> {
        const query = `
            SELECT * FROM events WHERE event_id = $1
        `;
        const result = await pool.query<IEvent>(query, [eventId]);
        return result.rows[0] ?? null;
    }
}