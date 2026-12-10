ALTER TABLE teacher_profiles
ADD COLUMN IF NOT EXISTS gender VARCHAR(20),
ADD COLUMN IF NOT EXISTS birthday DATE,
ADD COLUMN IF NOT EXISTS address TEXT,
ADD COLUMN IF NOT EXISTS introduction TEXT,
ADD COLUMN IF NOT EXISTS avatar TEXT;

-- Thông tin công việc và lương giáo viên
ALTER TABLE teacher_profiles
ADD COLUMN IF NOT EXISTS work_type VARCHAR(50) DEFAULT 'Part-time',
ADD COLUMN IF NOT EXISTS salary TEXT,
ADD COLUMN IF NOT EXISTS employment_status VARCHAR(50) NOT NULL DEFAULT 'Đang làm việc';
