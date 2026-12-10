CREATE TABLE IF NOT EXISTS fees (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  student_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  title VARCHAR(200) NOT NULL,
  total NUMERIC(14,2) NOT NULL CHECK (total > 0),
  due_date DATE,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS fee_payments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  fee_id BIGINT NOT NULL REFERENCES fees(id) ON DELETE CASCADE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS salary_records (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  teacher_id BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  month VARCHAR(7) NOT NULL CHECK (month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  work_type VARCHAR(50) NOT NULL,
  hours NUMERIC(10,2) NOT NULL DEFAULT 0 CHECK (hours >= 0),
  hourly_rate NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (hourly_rate >= 0),
  total NUMERIC(14,2) NOT NULL CHECK (total > 0),
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS salary_payments (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  salary_record_id BIGINT NOT NULL REFERENCES salary_records(id) ON DELETE CASCADE,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
  note TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_fees_student_id ON fees(student_id);
CREATE INDEX IF NOT EXISTS idx_fee_payments_fee_id ON fee_payments(fee_id);
CREATE INDEX IF NOT EXISTS idx_salary_records_teacher_id ON salary_records(teacher_id);
CREATE INDEX IF NOT EXISTS idx_salary_payments_record_id ON salary_payments(salary_record_id);
