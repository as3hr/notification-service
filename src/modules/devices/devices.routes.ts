import { Router } from 'express'
import { registerDevice, deleteDevice } from './devices.controller'
import { registerDeviceSchema } from './devices.dto'
import { validate } from '../../import'

const router = Router()

router.post('/devices', validate(registerDeviceSchema), registerDevice)
router.delete('/devices/:token', deleteDevice)

export { router as devicesRouter }