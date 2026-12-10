import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn không có quyền cập nhật hồ sơ giáo viên.",
        },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const teacherId = Number(id);

    if (!Number.isSafeInteger(teacherId) || teacherId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID giáo viên không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const status = body.status;

    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json(
        { success: false, message: "Trạng thái phê duyệt không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `UPDATE teacher_profiles tp
       SET approval_status = $1,
           updated_at = NOW()
       FROM users u
       WHERE tp.user_id = u.id
         AND tp.user_id = $2
         AND u.role = 'teacher'
       RETURNING tp.user_id, tp.approval_status`,
      [status, teacherId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy hồ sơ giáo viên." },
        { status: 404 }
      );
    }

    if (status === "rejected") {
      await db.query(
        "DELETE FROM sessions WHERE user_id = $1",
        [teacherId]
      );
    }

    return NextResponse.json({
      success: true,
      message:
        status === "approved"
          ? "Đã phê duyệt hồ sơ giáo viên."
          : "Đã từ chối hồ sơ giáo viên.",
      approval_status: status,
    });
  } catch (error) {
    console.error("Update teacher approval error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể cập nhật trạng thái hồ sơ giáo viên.",
      },
      { status: 500 }
    );
  }
}
