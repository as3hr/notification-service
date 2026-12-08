import { pool } from "../../import"

export class StatsRepository {
    static async countByStatus(): Promise<Record<string, number>> {
        const result = await pool.query<{ status: string; count: number }>(
            `SELECT status, count(*)::int AS count FROM deliveries GROUP BY status`
        )
        return Object.fromEntries(result.rows.map((row) => [row.status, row.count]))
    }

    static async latencyByPriority() {
        const result = await pool.query(
            `SELECT e.priority,
                    count(*)::int AS delivered,
                    percentile_cont(0.5)  WITHIN GROUP (ORDER BY extract(epoch FROM d.delivered_at - e.created_at)) AS p50_seconds,
                    percentile_cont(0.95) WITHIN GROUP (ORDER BY extract(epoch FROM d.delivered_at - e.created_at)) AS p95_seconds,
                    percentile_cont(0.99) WITHIN GROUP (ORDER BY extract(epoch FROM d.delivered_at - e.created_at)) AS p99_seconds
               FROM deliveries d
               JOIN events e ON e.event_id = d.event_id
              WHERE d.status = 'delivered'
              GROUP BY e.priority`
        )
        return result.rows
    }

    static async oldestPendingSeconds(): Promise<number | null> {
        const result = await pool.query<{ seconds: number | null }>(
            `SELECT extract(epoch FROM now() - min(created_at))::float AS seconds
               FROM deliveries WHERE status = 'pending'`
        )
        return result.rows[0]?.seconds ?? null
    }
}
