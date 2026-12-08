import { Queue } from 'bullmq'
import { appConfig } from '../import'

const connection = {
    host: appConfig.redisHost,
    port: appConfig.redisPort,
}

export const queue = new Queue('delivery', { 
    connection, 
    defaultJobOptions: {
        attempts: appConfig.maxQueueRetries,
        backoff: { type: 'exponential', delay: 500 },
    }
})