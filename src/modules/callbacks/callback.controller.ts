import { asyncHandler, DeliveryRepository, sendSuccess, type CallbackPayload } from "../../import"
import type { Request, Response } from "express";

export const handleCallback = asyncHandler(
    async (req: Request<{}, {}, CallbackPayload>, res: Response) => {
        const { event_id, device_token, status } = req.body as CallbackPayload
        
        if (status === 'delivered') {
            await DeliveryRepository.updateStatus(event_id, device_token, 'delivered')
        }

        return sendSuccess(res, 'Callback received', null, 200)
    }
)