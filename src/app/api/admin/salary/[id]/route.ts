import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function DELETE(
  _request: Request,
  context: RouteContext
) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xóa bảng lương." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const salaryId = Number(id);

    if (!Number.isInteger(salaryId) || salaryId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID bảng lương không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `DELETE FROM salary_records
       WHERE id = $1
       RETURNING id`,
      [salaryId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy bảng lương." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa bảng lương thành công.",
    });
  } catch (error) {
    console.error("Delete salary record error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể xóa bảng lương." },
      { status: 500 }
    );
  }
}
