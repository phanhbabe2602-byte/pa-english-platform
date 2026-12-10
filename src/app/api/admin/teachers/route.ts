import { NextRequest, NextResponse, connection } from "next/server";
import bcrypt from "bcryptjs";
import type { PoolClient } from "pg";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        {
          success: false,
          message: "Bạn không có quyền xem danh sách giáo viên.",
        },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
        u.id,
        u.full_name,
        u.email,
        u.phone,
        u.is_active,
        u.created_at,
        tp.gender,
        tp.birthday,
        tp.address,
        tp.qualification,
        tp.experience,
        tp.specialty,
        tp.work_type,
        tp.salary,
        tp.employment_status,
        tp.approval_status
       FROM users u
       INNER JOIN teacher_profiles tp ON tp.user_id = u.id
       WHERE u.role = 'teacher'
       ORDER BY
         CASE tp.approval_status
           WHEN 'pending' THEN 0
           WHEN 'approved' THEN 1
           WHEN 'rejected' THEN 2
         END,
         u.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      teachers: result.rows.map((teacher) => ({
        id: Number(teacher.id),
        full_name: teacher.full_name,
        email: teacher.email,
        phone: teacher.phone || "",
        is_active: teacher.is_active,
        created_at: teacher.created_at,
        gender: teacher.gender || "",
        birthday: teacher.birthday
          ? new Date(teacher.birthday).toISOString().slice(0, 10)
          : "",
        address: teacher.address || "",
        qualification: teacher.qualification || "",
        experience: teacher.experience || "",
        specialty: teacher.specialty || "",
        work_type: teacher.work_type || "Part-time",
        salary: teacher.salary || "",
        employment_status: teacher.employment_status || "Đang làm việc",
        approval_status: teacher.approval_status,
      })),
    });
  } catch (error) {
    console.error("Get registered teachers error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách hồ sơ giáo viên.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền tạo tài khoản giáo viên." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    const birthday = String(body.birthday || "").trim();

    if (!fullName || !email || password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Vui lòng nhập họ tên, email và mật khẩu tối thiểu 8 ký tự.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Email không hợp lệ." },
        { status: 400 }
      );
    }

    if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      return NextResponse.json(
        { success: false, message: "Ngày sinh không hợp lệ." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    client = await db.connect();
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query(
      `INSERT INTO users
        (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'teacher')
       RETURNING id, full_name, email, phone`,
      [fullName, email, phone || null, passwordHash]
    );

    const user = result.rows[0];

    await client.query(
      `INSERT INTO teacher_profiles (
        user_id, gender, birthday, address, qualification,
        experience, specialty, approval_status, work_type,
        salary, employment_status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'approved', $8, $9, $10)`,
      [
        user.id,
        body.gender || "Nữ",
        birthday || null,
        body.address || null,
        body.qualification || null,
        body.experience || null,
        body.specialty || null,
        body.work_type || "Part-time",
        body.salary || null,
        body.employment_status || "Đang làm việc",
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      success: true,
      message: "Tạo tài khoản giáo viên thành công.",
      teacher: {
        id: Number(user.id),
        full_name: user.full_name,
        email: user.email,
        phone: user.phone || "",
      },
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Create teacher rollback error:", rollbackError);
      }
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      return NextResponse.json(
        { success: false, message: "Email này đã được sử dụng." },
        { status: 409 }
      );
    }

    console.error("Create teacher error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tạo tài khoản giáo viên." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
