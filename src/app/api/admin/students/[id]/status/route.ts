
import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền thực hiện thao tác này." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID học viên không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (typeof body.is_active !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Trạng thái không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `UPDATE users
       SET is_active = $1
       WHERE id = $2 AND role = 'student'
       RETURNING id, is_active`,
      [body.is_active, studentId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy tài khoản học viên." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: body.is_active
        ? "Đã mở khóa tài khoản học viên."
        : "Đã khóa tài khoản học viên.",
      student: result.rows[0],
    });
  } catch (error) {
    console.error("Update student status error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật trạng thái tài khoản." },
      { status: 500 }
    );
  }
}
