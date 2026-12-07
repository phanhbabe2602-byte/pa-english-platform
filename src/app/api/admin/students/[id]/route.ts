
import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn không có quyền xóa tài khoản học viên.",
        },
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

    const result = await db.query(
      `DELETE FROM users
       WHERE id = $1 AND role = 'student'
       RETURNING id`,
      [studentId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy tài khoản học viên." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Đã xóa tài khoản học viên thành công.",
    });
  } catch (error) {
    console.error("Delete student error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể xóa tài khoản học viên.",
      },
      { status: 500 }
    );
  }
}
