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
        { success: false, message: "Bạn không có quyền xóa học phí." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const feeId = Number(id);

    if (!Number.isInteger(feeId) || feeId <= 0) {
      return NextResponse.json(
        { success: false, message: "Mã học phí không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      "DELETE FROM fees WHERE id = $1 RETURNING id",
      [feeId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy khoản học phí." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Xóa khoản học phí thành công.",
    });
  } catch (error) {
    console.error("Delete fee error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể xóa khoản học phí." },
      { status: 500 }
    );
  }
}
