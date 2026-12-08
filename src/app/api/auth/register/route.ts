import type { PoolClient } from "pg";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    client = await db.connect();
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

    const passwordHash = await bcrypt.hash(password, 12);

    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name, email, phone, role, is_active`,
      [fullName, email, phone || null, passwordHash, role]
    );

    const user = result.rows[0];

    // Giáo viên do Admin tạo được phê duyệt ngay.
    if (role === "teacher") {
      await client.query(
        `INSERT INTO teacher_profiles (user_id, approval_status)
         VALUES ($1, 'approved')`,
        [user.id]
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      success: true,
      message: "Tạo tài khoản thành công.",
      user: {
        ...user,
        id: String(user.id),
      },
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Register rollback error:", rollbackError);
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email này đã được sử dụng.",
        },
        { status: 409 }
      );
    }

    console.error("Register error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tạo tài khoản.",
      },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
