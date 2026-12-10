import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const client = await db.connect();

  try {
    const body = await request.json();

    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    const qualification = String(body.qualification || "").trim();
    const experience = String(body.experience || "").trim();
    const specialty = String(body.specialty || "").trim();

    if (!fullName || !email || !password || !qualification || !experience || !specialty) {
      return NextResponse.json(
        { success: false, message: "Vui lòng điền đầy đủ thông tin." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Mật khẩu phải có ít nhất 8 ký tự." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    const existing = await client.query(
      "SELECT id FROM users WHERE email = $1 LIMIT 1",
      [email]
    );

    if (existing.rows.length > 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, message: "Email này đã được sử dụng." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await client.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'teacher')
       RETURNING id, full_name, email, phone, role`,
      [fullName, email, phone || null, passwordHash]
    );

    const user = result.rows[0];

    await client.query(
      `INSERT INTO teacher_profiles
        (user_id, qualification, experience, specialty)
       VALUES ($1, $2, $3, $4)`,
      [user.id, qualification, experience, specialty]
    );

    await client.query("COMMIT");

    await createSession(user.id);

    return NextResponse.json({
      success: true,
      message: "Đăng ký giáo viên thành công.",
      user: {
        id: String(user.id),
        full_name: user.full_name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Teacher registration error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể đăng ký giáo viên." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
