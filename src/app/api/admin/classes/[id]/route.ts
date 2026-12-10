import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const classStatuses = [
  "Đang tuyển sinh",
  "Đang học",
  "Đã kết thúc",
  "Tạm dừng",
];

async function checkAdmin() {
  const user = await getCurrentUser();
  return user?.role === "admin";
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  await connection();

  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền sửa lớp học." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const classId = Number(id);

    if (!Number.isSafeInteger(classId) || classId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID lớp học không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const level =
      typeof body.level === "string" ? body.level.trim() : "Beginner";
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
        { success: false, message: "Sĩ số tối đa phải lớn hơn 0." },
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
          { success: false, message: "Giáo viên chưa được phê duyệt hoặc không tồn tại." },
          { status: 400 }
        );
      }
    }

    const result = await db.query(
      `UPDATE classes
       SET name = $1,
           code = $2,
           level = $3,
           teacher_id = $4,
           capacity = $5,
           status = $6,
           updated_at = NOW()
       WHERE id = $7
       RETURNING id`,
      [name, code, level || "Beginner", teacherId, capacity, status, classId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lớp học." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Cập nhật lớp học thành công.",
    });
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

    console.error("Update class error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật lớp học." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  await connection();

  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xóa lớp học." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const classId = Number(id);

    if (!Number.isSafeInteger(classId) || classId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID lớp học không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      "DELETE FROM classes WHERE id = $1 RETURNING id",
      [classId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy lớp học." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa lớp học thành công.",
    });
  } catch (error) {
    console.error("Delete class error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể xóa lớp học." },
      { status: 500 }
    );
  }
}
