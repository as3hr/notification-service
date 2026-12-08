import { pool } from "../../import"
import type { IDevice } from "./devices.model"

export class DeviceRepository {
    static async registerDevice(deviceData: Omit<IDevice, 'id' | 'created_at'>): Promise<IDevice> {
        const result = await pool.query(
            `INSERT INTO devices (user_id, token, platform)
             VALUES ($1, $2, $3) RETURNING *`,
            [deviceData.user_id, deviceData.token, deviceData.platform]
        )
        return result.rows[0] as IDevice
    }

    static async getDevicesByUserId(user_id: string): Promise<IDevice[]> {
        const result = await pool.query(
            `SELECT * FROM devices WHERE user_id = $1`,
            [user_id]
        )
        return result.rows as IDevice[]
    }

    static async deleteDevice(token: string): Promise<void> {
        await pool.query(
            `DELETE FROM devices WHERE token = $1`,
            [token]
        )
    }
}