
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const body = await request.json();

    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");

    // Người chưa đăng nhập chỉ được đăng ký học viên.
    // Chỉ Admin mới được tạo tài khoản giáo viên.
    let role: string;

    if (!currentUser) {
      role = "student";
    } else if (currentUser.role === "admin") {
      role = body.role;
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn không có quyền tạo tài khoản.",
        },
        { status: 403 }
      );
    }

    if (!fullName || !email || password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Vui lòng nhập đầy đủ thông tin. Mật khẩu tối thiểu 8 ký tự.",
        },
        { status: 400 }
      );
    }

    if (!["teacher", "student"].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: "Vai trò không hợp lệ.",
        },
        { status: 400 }
      );
    }

    const existing = await db.query(
      "SELECT id FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    if (existing.rows.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Email này đã được sử dụng.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await db.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, phone, role, is_active`,
      [fullName, email, phone || null, passwordHash, role]
    );

    return NextResponse.json({
      success: true,
      message: "Tạo tài khoản thành công.",
      user: {
        ...result.rows[0],
        id: String(result.rows[0].id),
      },
    });
  } catch (error) {
    console.error("Register error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tạo tài khoản.",
      },
      { status: 500 }
    );
  }
}
