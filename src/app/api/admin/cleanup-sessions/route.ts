import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    if (currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền thực hiện thao tác này." },
        { status: 403 }
      );
    }

    const result = await db.query(
      "DELETE FROM sessions WHERE expires_at <= NOW()"
    );

    return NextResponse.json({
      success: true,
      message: "Đã dọn các phiên đăng nhập hết hạn.",
      deletedCount: result.rowCount ?? 0,
    });
  } catch (error) {
    console.error("Cleanup sessions error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể dọn phiên đăng nhập." },
      { status: 500 }
    );
  }
}
