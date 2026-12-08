import { asyncHandler, sendError, sendSuccess } from "../../import"

import type { Request, Response } from "express"
import type { RegisterDeviceDto } from "./devices.dto"
import { DeviceService } from "./devices.service"

export const registerDevice = asyncHandler(
    async (req: Request<{}, {}, RegisterDeviceDto>, res: Response) => {
        const result = await DeviceService.registerDevice(req.body)

        if (result.error) {
            return sendError(res, result.error, result.statusCode || 400)
        }

        return sendSuccess(res, "Device registered successfully", result.data, 201)
    }
)

export const deleteDevice = asyncHandler(
    async (req: Request<{ token: string }>, res: Response) => {
        const result = await DeviceService.deleteDevice(req.params.token)

        if (result.error) {
            return sendError(res, result.error, result.statusCode || 400)
        }

        return sendSuccess(res, "Device deleted successfully", result.data, 200)
    }
)