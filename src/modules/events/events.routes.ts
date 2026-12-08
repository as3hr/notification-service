import { Router } from 'express'
import { getEventTrace, notifyEvent } from './events.controller'
import { addEventSchema } from './events.dto'
import { validate } from '../../import'

const router = Router()

router.post('/notify', validate(addEventSchema), notifyEvent)
router.get('/events/:event_id', getEventTrace)

export { router as eventsRouter }