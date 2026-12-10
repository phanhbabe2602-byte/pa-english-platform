import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

const scheduleStatuses = [
  "Sắp diễn ra",
  "Đã hoàn thành",
  "Đã hủy",
];

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền sửa lịch học." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const scheduleId = Number(id);

    if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID lịch học không hợp lệ." },
        { status: 400 }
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

    const result = await db.query(
      `UPDATE class_schedules
       SET class_id = $1,
           schedule_date = $2,
           start_time = $3,
           end_time = $4,
           room = $5,
           status = $6,
           note = $7,
           updated_at = NOW()
       WHERE id = $8
       RETURNING id`,
      [
        classId,
        date,
        startTime,
        endTime,
        room || null,
        status,
        note || null,
        scheduleId,
      ]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lịch học." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Cập nhật lịch học thành công.",
    });
  } catch (error) {
    console.error("Update schedule error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật lịch học." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: RouteContext
) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xóa lịch học." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const scheduleId = Number(id);

    if (!Number.isSafeInteger(scheduleId) || scheduleId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID lịch học không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `DELETE FROM class_schedules WHERE id = $1 RETURNING id`,
      [scheduleId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lịch học." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa lịch học thành công.",
    });
  } catch (error) {
    console.error("Delete schedule error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể xóa lịch học." },
      { status: 500 }
    );
  }
}
