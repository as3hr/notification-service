CREATE TABLE IF NOT EXISTS events (
    event_id TEXT PRIMARY KEY,
    recipient_user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    priority TEXT NOT NULL CHECK (priority IN ('high', 'normal')),
    occurred_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS devices (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT UNIQUE NOT NULL,
    platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS deliveries (
    id SERIAL PRIMARY KEY,
    event_id TEXT NOT NULL REFERENCES events(event_id),
    device_token TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('pending', 'delivered', 'failed', 'expired')),
    attempts INT DEFAULT 0,
    delivered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (event_id, device_token)
);

ALTER TABLE deliveries ADD COLUMN IF NOT EXISTS last_error TEXT;

CREATE INDEX idx_devices_user_id ON devices(user_id);

CREATE INDEX IF NOT EXISTS idx_deliveries_pending_token
    ON deliveries(device_token) WHERE status = 'pending';

CREATE OR REPLACE FUNCTION expire_device(p_token TEXT, p_event_id TEXT)
RETURNS VOID AS $$
BEGIN
    DELETE FROM devices WHERE token = p_token;
    UPDATE deliveries
    SET status = 'expired'
    WHERE device_token = p_token AND status = 'pending';
END;
$$ LANGUAGE plpgsql;