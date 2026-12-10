import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const scheduleStatuses = [
  "Sắp diễn ra",
  "Đã hoàn thành",
  "Đã hủy",
];

export async function GET() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xem lịch học." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
         cs.id,
         cs.class_id,
         c.name AS class_name,
         COALESCE(u.full_name, '') AS teacher,
         TO_CHAR(cs.schedule_date, 'YYYY-MM-DD') AS date,
         TO_CHAR(cs.start_time, 'HH24:MI') AS start_time,
         TO_CHAR(cs.end_time, 'HH24:MI') AS end_time,
         COALESCE(cs.room, '') AS room,
         cs.status,
         COALESCE(cs.note, '') AS note
       FROM class_schedules cs
       INNER JOIN classes c ON c.id = cs.class_id
       LEFT JOIN users u ON u.id = c.teacher_id
       ORDER BY cs.schedule_date DESC, cs.start_time DESC`
    );

    return NextResponse.json({
      success: true,
      schedules: result.rows.map((item) => ({
        id: Number(item.id),
        classId: Number(item.class_id),
        className: item.class_name,
        teacher: item.teacher,
        date: item.date,
        startTime: item.start_time,
        endTime: item.end_time,
        room: item.room,
        status: item.status,
        note: item.note,
      })),
    });
  } catch (error) {
    console.error("Get schedules error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách lịch học." },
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
        { success: false, message: "Bạn không có quyền tạo lịch học." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const classId = Number(body.classId);
    const date = typeof body.date === "string" ? body.date : "";
    const startTime =
      typeof body.startTime === "string" ? body.startTime : "";
    const endTime =
      typeof body.endTime === "string" ? body.endTime : "";
    const room = typeof body.room === "string" ? body.room.trim() : "";
    const note = typeof body.note === "string" ? body.note.trim() : "";
    const status = body.status;

    const validDate =
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      !Number.isNaN(Date.parse(`${date}T00:00:00Z`)) &&
      new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;

    if (!Number.isSafeInteger(classId) || classId <= 0) {
      return NextResponse.json(
        { success: false, message: "Vui lòng chọn lớp học hợp lệ." },
        { status: 400 }
      );
    }

    if (
      !validDate ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(endTime)
    ) {
      return NextResponse.json(
        { success: false, message: "Ngày hoặc giờ học không hợp lệ." },
        { status: 400 }
      );
    }

    if (startTime >= endTime) {
      return NextResponse.json(
        { success: false, message: "Giờ kết thúc phải sau giờ bắt đầu." },
        { status: 400 }
      );
    }

    if (!scheduleStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, message: "Trạng thái lịch học không hợp lệ." },
        { status: 400 }
      );
    }

    const classResult = await db.query(
      `SELECT id FROM classes WHERE id = $1`,
      [classId]
    );

    if (classResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Lớp học không tồn tại." },
        { status: 404 }
      );
    }

    const result = await db.query(
      `INSERT INTO class_schedules
         (class_id, schedule_date, start_time, end_time, room, status, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [classId, date, startTime, endTime, room || null, status, note || null]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Tạo lịch học thành công.",
        id: Number(result.rows[0].id),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create schedule error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tạo lịch học." },
      { status: 500 }
    );
  }
}
