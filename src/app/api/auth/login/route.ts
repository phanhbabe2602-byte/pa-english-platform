
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập email và mật khẩu.",
        },
        { status: 400 }
      );
    }

    const result = await db.query(
      `SELECT users.id, users.full_name, users.email,
              users.password_hash, users.role, users.is_active,
              teacher_profiles.approval_status
       FROM users
       LEFT JOIN teacher_profiles
         ON teacher_profiles.user_id = users.id
       WHERE users.email = $1
       LIMIT 1`,
      [email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Email hoặc mật khẩu không chính xác.",
        },
        { status: 401 }
      );
    }

    const user = result.rows[0];

    if (!user.is_active) {
      return NextResponse.json(
        {
          success: false,
          message: "Tài khoản đã bị khóa.",
        },
        { status: 403 }
      );
    }

    const passwordValid = await bcrypt.compare(
      password,
      user.password_hash
    );

    if (!passwordValid) {
      return NextResponse.json(
        {
          success: false,
          message: "Email hoặc mật khẩu không chính xác.",
        },
        { status: 401 }
      );
    }

    if (user.role === "teacher" && user.approval_status !== "approved") {
      const message = !user.approval_status
        ? "Hồ sơ giáo viên chưa được thiết lập. Vui lòng liên hệ Admin."
        : user.approval_status === "pending"
          ? "Tài khoản đang chờ Admin phê duyệt. Bạn chưa thể đăng nhập."
          : "Hồ sơ đăng ký chưa được phê duyệt. Vui lòng liên hệ Admin.";

      return NextResponse.json(
        { success: false, message },
        { status: 403 }
      );
    }

    await createSession(user.id);

    return NextResponse.json({
      success: true,
      message: "Đăng nhập thành công.",
      user: {
        id: String(user.id),
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Đã xảy ra lỗi khi đăng nhập.",
      },
      { status: 500 }
    );
  }
}
