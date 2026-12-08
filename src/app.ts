import express from 'express'
import { errorHandler, devicesRouter, eventsRouter, callbackRouter, statsRouter } from './import'

const app = express()

app.use(express.json())

app.use(eventsRouter)
app.use(devicesRouter)
app.use(callbackRouter);
app.use(statsRouter)

app.use(errorHandler)

export { app }