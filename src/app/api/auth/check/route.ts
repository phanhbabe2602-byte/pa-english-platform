
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  // Đọc dữ liệu theo từng yêu cầu thực tế, không tạo trước khi build
  await cookies();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn chưa đăng nhập.",
          user: null,
        },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Đăng nhập hợp lệ.",
      user,
    });
  } catch (error) {
    console.error("Auth check error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể kiểm tra đăng nhập.",
      },
      { status: 500 }
    );
  }
}
