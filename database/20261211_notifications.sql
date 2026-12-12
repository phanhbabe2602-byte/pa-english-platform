ALTER TABLE notifications
ADD COLUMN IF NOT EXISTS source_key TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_notifications_user_source_key
ON notifications (user_id, source_key)
WHERE source_key IS NOT NULL;
