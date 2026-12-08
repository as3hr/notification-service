import { z } from "zod"

export const registerDeviceSchema = z.object({
    user_id: z.string().min(1, { message: "User ID is required" }),
    token: z.string().min(1, { message: "Token is required" }),
    platform: z.enum(['ios', 'android', 'web'], { message: "Platform must be ios, android or web" }),
})

export type RegisterDeviceDto = z.infer<typeof registerDeviceSchema>