ALTER TABLE teacher_profiles
ADD COLUMN IF NOT EXISTS approval_status VARCHAR(20)
NOT NULL DEFAULT 'pending';

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'teacher_profiles_approval_status_check'
    ) THEN
        ALTER TABLE teacher_profiles
        ADD CONSTRAINT teacher_profiles_approval_status_check
        CHECK (approval_status IN ('pending', 'approved', 'rejected'));
    END IF;
END $$;
