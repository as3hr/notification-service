import { Pool } from 'pg'
import { appConfig } from './app_config';

export const pool = new Pool({
    user: appConfig.dbUser,
    password: appConfig.dbPassword,
    host: appConfig.dbHost,
    port: appConfig.dbPort,
    database: appConfig.dbName,
    max: appConfig.dbMaxConnections,
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});

const client = await pool.connect()
client.release()