interface AppConfig {
    port: number;
    dbUser: string;
    dbPassword: string;
    dbHost: string;
    dbPort: number;
    dbName: string;
    dbMaxConnections: number;
    redisHost: string;
    redisPort: number;
    gatewayUrl: string;
    callbackUrl: string;
    maxQueueRetries: number;
    gatewayTimeoutMs: number;
    retryWindowMs: number;
    retryBaseMs: number;
    retryMaxMs: number;
    deliveryConcurrency: number;
    deliveryStartsPerSecond: number;
    recoveryIntervalMs: number;
}

export const appConfig: AppConfig = {
    port: Number(process.env.PORT ?? 8080),
    dbUser: process.env.DB_USER ?? 'teton',
    dbPassword: process.env.DB_PASSWORD ?? 'teton',
    dbHost: process.env.DB_HOST ?? 'localhost',
    dbPort: Number(process.env.DB_PORT ?? 5434),
    dbName: process.env.DB_NAME ?? 'teton',
    dbMaxConnections: Number(process.env.DB_MAX_CONNECTIONS ?? 30),
    redisHost: process.env.REDIS_HOST ?? 'localhost',
    redisPort: Number(process.env.REDIS_PORT ?? 6379),
    gatewayUrl: process.env.GATEWAY_URL ?? 'http://localhost:9000',
    callbackUrl: process.env.CALLBACK_URL ?? 'http://localhost:8080/callback',
    maxQueueRetries: Number(process.env.MAX_QUEUE_RETRIES ?? 15),
    gatewayTimeoutMs: Number(process.env.GATEWAY_TIMEOUT_MS ?? 6000),
    retryWindowMs: Number(process.env.RETRY_WINDOW_MS ?? 5 * 60 * 1000),
    retryBaseMs: Number(process.env.RETRY_BASE_MS ?? 200),
    retryMaxMs: Number(process.env.RETRY_MAX_MS ?? 3000),
    deliveryConcurrency: Number(process.env.DELIVERY_CONCURRENCY ?? 500),
    deliveryStartsPerSecond: Number(process.env.DELIVERY_STARTS_PER_SECOND ?? 600),
    recoveryIntervalMs: Number(process.env.RECOVERY_INTERVAL_MS ?? 30_000),
};
