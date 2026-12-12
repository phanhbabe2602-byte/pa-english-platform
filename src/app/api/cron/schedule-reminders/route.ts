import { NextRequest, NextResponse, connection } from "next/server";
import { timingSafeEqual } from "crypto";
import { db } from "@/lib/db";


export async function GET(request: NextRequest) {
  await connection();

  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization") || "";
  const suppliedSecret = authorization.startsWith("Bearer ")
    ? authorization.slice(7)
    : "";

  if (!secret || !suppliedSecret) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  const expected = Buffer.from(secret);
  const supplied = Buffer.from(suppliedSecret);

  if (
    expected.length !== supplied.length ||
    !timingSafeEqual(expected, supplied)
  ) {
    return NextResponse.json(
      { success: false, message: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const result = await db.query(
      `WITH upcoming AS (
         SELECT
           cs.id,
           cs.class_id,
           c.name AS class_name,
           cs.schedule_date,
           cs.start_time,
           COALESCE(cs.teacher_id, c.teacher_id) AS teacher_id,
           l.title AS lesson_title
         FROM class_schedules cs
         INNER JOIN classes c ON c.id = cs.class_id
         LEFT JOIN lessons l ON l.id = cs.lesson_id
         WHERE cs.status = 'Sắp diễn ra'
           AND cs.archived_at IS NULL
           AND c.archived_at IS NULL
           AND (
             (cs.schedule_date + cs.start_time)
             AT TIME ZONE 'Asia/Ho_Chi_Minh'
           ) > NOW() + INTERVAL '13 minutes'
           AND (
             (cs.schedule_date + cs.start_time)
             AT TIME ZONE 'Asia/Ho_Chi_Minh'
           ) <= NOW() + INTERVAL '15 minutes'
       ),
       recipients AS (
         SELECT
           up.id AS schedule_id,
           up.class_name,
           up.schedule_date,
           up.start_time,
           up.lesson_title,
           u.id AS user_id,
           '/teacher' AS link
         FROM upcoming up
         INNER JOIN users u
           ON u.id = up.teacher_id
          AND u.role = 'teacher'
          AND u.is_active = TRUE
         INNER JOIN teacher_profiles tp
           ON tp.user_id = u.id
          AND tp.approval_status = 'approved'

         UNION

         SELECT
           up.id,
           up.class_name,
           up.schedule_date,
           up.start_time,
           up.lesson_title,
           u.id,
           '/student'
         FROM upcoming up
         INNER JOIN class_students csu
           ON csu.class_id = up.class_id
         INNER JOIN users u
           ON u.id = csu.student_id
          AND u.role = 'student'
          AND u.is_active = TRUE
       )
       INSERT INTO notifications (
         user_id,
         category,
         title,
         message,
         link,
         source_key
       )
       SELECT
         user_id,
         'Lịch học',
         'Sắp đến giờ học',
         'Lớp ' || class_name ||
           CASE
             WHEN lesson_title IS NOT NULL AND lesson_title <> ''
             THEN ' - ' || lesson_title
             ELSE ''
           END ||
           ' sẽ bắt đầu lúc ' ||
           TO_CHAR(start_time, 'HH24:MI') ||
           ' ngày ' ||
           TO_CHAR(schedule_date, 'DD/MM/YYYY') || '.',
         link,
         'schedule:' || schedule_id::text || ':reminder15'
       FROM recipients
       ON CONFLICT (user_id, source_key)
         WHERE source_key IS NOT NULL
       DO NOTHING
       RETURNING id`
    );

    return NextResponse.json({
      success: true,
      sent: result.rowCount ?? 0,
    });
  } catch (error) {
    console.error("Schedule reminder cron error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể xử lý nhắc lịch." },
      { status: 500 }
    );
  }
}
