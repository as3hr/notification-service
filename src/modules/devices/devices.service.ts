import type { ServiceResponse } from "../../import"
import type { RegisterDeviceDto } from "./devices.dto"
import { DeviceRepository } from "./devices.repository"

export class DeviceService {
    static async registerDevice(deviceData: RegisterDeviceDto): Promise<ServiceResponse> {
        const device = await DeviceRepository.registerDevice(deviceData)
        return { data: device, statusCode: 201 }
    }

    static async deleteDevice(token: string): Promise<ServiceResponse> {
        await DeviceRepository.deleteDevice(token)
        return { data: null, statusCode: 200 }
    }
}