import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const classStatuses = [
  "Đang tuyển sinh",
  "Đang học",
  "Đã kết thúc",
  "Tạm dừng",
];

export async function GET() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xem danh sách lớp học." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
         c.id,
         c.name,
         c.code,
         c.level,
         c.teacher_id,
         c.capacity,
         c.status,
         u.full_name AS teacher,
         COALESCE(s.schedule, '') AS schedule
       FROM classes c
       LEFT JOIN users u ON u.id = c.teacher_id
       LEFT JOIN LATERAL (
         SELECT STRING_AGG(
           TO_CHAR(cs.schedule_date, 'DD/MM/YYYY') || ' ' ||
           TO_CHAR(cs.start_time, 'HH24:MI') || '-' ||
           TO_CHAR(cs.end_time, 'HH24:MI'),
           ', ' ORDER BY cs.schedule_date, cs.start_time
         ) AS schedule
         FROM class_schedules cs
         WHERE cs.class_id = c.id
           AND cs.status <> 'Đã hủy'
       ) s ON TRUE
       ORDER BY c.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      classes: result.rows.map((item) => ({
        id: Number(item.id),
        name: item.name,
        code: item.code,
        level: item.level,
        teacherId: item.teacher_id ? Number(item.teacher_id) : null,
        teacher: item.teacher || "",
        schedule: item.schedule,
        capacity: item.capacity,
        status: item.status,
      })),
    });
  } catch (error) {
    console.error("Get classes error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách lớp học." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền tạo lớp học." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const level = typeof body.level === "string" ? body.level.trim() : "Beginner";
    const capacity = Number(body.capacity);
    const teacherId =
      body.teacherId === null || body.teacherId === "" || body.teacherId === undefined
        ? null
        : Number(body.teacherId);
    const status = body.status;

    if (!name || !code) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập tên lớp và mã lớp." },
        { status: 400 }
      );
    }

    if (!Number.isSafeInteger(capacity) || capacity < 1) {
      return NextResponse.json(
        { success: false, message: "Sĩ số tối đa phải là số nguyên lớn hơn 0." },
        { status: 400 }
      );
    }

    if (!classStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Trạng thái lớp học không hợp lệ." },
        { status: 400 }
      );
    }

    if (
      teacherId !== null &&
      (!Number.isSafeInteger(teacherId) || teacherId <= 0)
    ) {
      return NextResponse.json(
        { success: false, message: "ID giáo viên không hợp lệ." },
        { status: 400 }
      );
    }

    if (teacherId !== null) {
      const teacher = await db.query(
        `SELECT u.id
         FROM users u
         INNER JOIN teacher_profiles tp ON tp.user_id = u.id
         WHERE u.id = $1
           AND u.role = 'teacher'
           AND u.is_active = TRUE
           AND tp.approval_status = 'approved'`,
        [teacherId]
      );

      if (teacher.rows.length === 0) {
        return NextResponse.json(
          { success: false, message: "Giáo viên không tồn tại hoặc chưa được phê duyệt." },
          { status: 400 }
        );
      }
    }

    const result = await db.query(
      `INSERT INTO classes (name, code, level, teacher_id, capacity, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, code, level, teacher_id, capacity, status`,
      [name, code, level || "Beginner", teacherId, capacity, status]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Tạo lớp học thành công.",
        class: {
          ...result.rows[0],
          id: Number(result.rows[0].id),
          teacherId: result.rows[0].teacher_id
            ? Number(result.rows[0].teacher_id)
            : null,
          teacher: "",
          schedule: "",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { success: false, message: "Mã lớp này đã tồn tại." },
        { status: 409 }
      );
    }

    console.error("Create class error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tạo lớp học." },
      { status: 500 }
    );
  }
}
