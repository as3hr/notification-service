import { app } from './app'
import { appConfig, pool } from './config'
import { DeliveryService, logger } from './import';
import { worker } from './worker/worker';

const PORT = appConfig.port

async function start() {
    await pool.query('SELECT 1');
    console.log('Connected to database!');
    await DeliveryService.recoverPending();
    
    setInterval(() => {
        DeliveryService.recoverPending().catch((err) => logger.error('recovery_failed', { reason: err.message }));
    }, appConfig.recoveryIntervalMs);

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`)
        console.log(`Worker ready!`)
    })
}

start().catch((err) => {
    console.error('Failed to start:', err)
    process.exit(1)
})

process.on('SIGTERM', async () => {
    await worker.close()
    process.exit(0)
})