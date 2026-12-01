// Publication and classroom membership are both required for a learner to open a test.
export const assignedTest = `EXISTS (
  SELECT 1 FROM classroom_tests ct
  JOIN classrooms c ON c.id=ct.classroom_id AND c.archived_at IS NULL
  JOIN classroom_members cm ON cm.classroom_id=c.id
  WHERE ct.test_id=t.id AND cm.student_id=$1
)`;

export async function studentHasTest(db: any, studentId: number, testId: unknown) {
  return !!(await db.query(`SELECT 1 FROM tests t WHERE t.id=$2 AND ${assignedTest}`, [studentId, testId])).rowCount;
}

// Shared administrator tests expose only results from this teacher's own groups.
export const teacherStudent = `EXISTS (
  SELECT 1 FROM classrooms c JOIN classroom_members cm ON cm.classroom_id=c.id
  WHERE c.teacher_id=$2 AND cm.student_id=r.user_id
)`;
