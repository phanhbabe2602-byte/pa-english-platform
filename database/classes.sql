CREATE TABLE IF NOT EXISTS classes (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(50) NOT NULL UNIQUE,
    level VARCHAR(50) NOT NULL DEFAULT 'Beginner',
    teacher_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    capacity INTEGER NOT NULL DEFAULT 10 CHECK (capacity > 0),
    status VARCHAR(50) NOT NULL DEFAULT 'Đang tuyển sinh',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS class_students (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (class_id, student_id)
);

CREATE TABLE IF NOT EXISTS class_schedules (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    class_id BIGINT NOT NULL REFERENCES classes(id) ON DELETE CASCADE,
    schedule_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'Sắp diễn ra',
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (end_time > start_time),
    CHECK (status IN ('Sắp diễn ra', 'Đã hoàn thành', 'Đã hủy'))
);

CREATE INDEX IF NOT EXISTS idx_classes_teacher_id
ON classes(teacher_id);

CREATE INDEX IF NOT EXISTS idx_class_students_student_id
ON class_students(student_id);

CREATE INDEX IF NOT EXISTS idx_class_schedules_class_date
ON class_schedules(class_id, schedule_date);
