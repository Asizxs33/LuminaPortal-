BEGIN;
CREATE TABLE IF NOT EXISTS classrooms (
  id UUID PRIMARY KEY,
  teacher_id INTEGER NOT NULL REFERENCES users(id),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
  invite_code TEXT NOT NULL UNIQUE,
  archived_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS classroom_members (
  classroom_id UUID NOT NULL REFERENCES classrooms(id),
  student_id INTEGER NOT NULL REFERENCES users(id),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (classroom_id, student_id)
);
CREATE INDEX IF NOT EXISTS classroom_members_student ON classroom_members(student_id, classroom_id);
CREATE INDEX IF NOT EXISTS classrooms_teacher ON classrooms(teacher_id);
CREATE TABLE IF NOT EXISTS classroom_tests (
  classroom_id UUID NOT NULL REFERENCES classrooms(id),
  test_id TEXT NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (classroom_id, test_id)
);
CREATE INDEX IF NOT EXISTS classroom_tests_test ON classroom_tests(test_id, classroom_id);
COMMIT;
