import { NextRequest, NextResponse, connection } from "next/server";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import type { PoolClient } from "pg";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

async function isAdmin() {
  const user = await getCurrentUser();
  return user?.role === "admin";
}

export async function POST(request: NextRequest) {
  await connection();
  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền tạo học viên." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập họ tên, email và số điện thoại." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Email không hợp lệ." },
        { status: 400 }
      );
    }

    const temporaryPassword = randomBytes(9).toString("base64url");
    const passwordHash = await bcrypt.hash(temporaryPassword, 12);

    client = await db.connect();
    await client.query("BEGIN");
    transactionStarted = true;

    const userResult = await client.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'student')
       RETURNING id`,
      [name, email, phone, passwordHash]
    );

    const studentId = userResult.rows[0].id;

    await client.query(
      `INSERT INTO student_profiles (
        user_id, birthday, gender, address, parent_name, parent_phone,
        relationship, level, status, class_name, enrollment_date
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
      [
        studentId,
        body.birthday || null,
        body.gender || null,
        body.address || null,
        body.parentName || null,
        body.parentPhone || null,
        body.relationship || null,
        body.level || "Beginner",
        body.status || "Đang học",
        body.className || null,
        body.enrollmentDate || null,
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      success: true,
      message: "Đã tạo tài khoản và hồ sơ học viên.",
      student: { id: Number(studentId), name, email, phone },
      temporaryPassword,
    });
  } catch (error) {
    if (transactionStarted && client) {
      await client.query("ROLLBACK").catch(() => {});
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

    console.error("Create student error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tạo tài khoản học viên." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();
  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền sửa hồ sơ học viên." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID học viên không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();

    if (!name || !email || !phone) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập họ tên, email và số điện thoại." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Email không hợp lệ." },
        { status: 400 }
      );
    }

    client = await db.connect();
    await client.query("BEGIN");
    transactionStarted = true;

    const userResult = await client.query(
      `UPDATE users
       SET full_name = $1, email = $2, phone = $3, updated_at = NOW()
       WHERE id = $4 AND role = 'student'
       RETURNING id`,
      [name, email, phone, studentId]
    );

    if (userResult.rowCount === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;
      return NextResponse.json(
        { success: false, message: "Không tìm thấy học viên." },
        { status: 404 }
      );
    }

    await client.query(
      `INSERT INTO student_profiles (
        user_id, birthday, gender, address, parent_name, parent_phone,
        relationship, level, status, class_name, enrollment_date, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        birthday = EXCLUDED.birthday,
        gender = EXCLUDED.gender,
        address = EXCLUDED.address,
        parent_name = EXCLUDED.parent_name,
        parent_phone = EXCLUDED.parent_phone,
        relationship = EXCLUDED.relationship,
        level = EXCLUDED.level,
        status = EXCLUDED.status,
        class_name = EXCLUDED.class_name,
        enrollment_date = EXCLUDED.enrollment_date,
        updated_at = NOW()`,
      [
        studentId,
        body.birthday || null,
        body.gender || null,
        body.address || null,
        body.parentName || null,
        body.parentPhone || null,
        body.relationship || null,
        body.level || "Beginner",
        body.status || "Đang học",
        body.className || null,
        body.enrollmentDate || null,
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      success: true,
      message: "Đã cập nhật hồ sơ học viên.",
    });
  } catch (error) {
    if (transactionStarted && client) {
      await client.query("ROLLBACK").catch(() => {});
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

    console.error("Update student error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể cập nhật hồ sơ học viên." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await connection();

  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xóa tài khoản học viên." },
        { status: 403 }
      );
    }

    const { id } = await params;
    const studentId = Number(id);

    if (!Number.isInteger(studentId) || studentId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID học viên không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `DELETE FROM users
       WHERE id = $1 AND role = 'student'
       RETURNING id`,
      [studentId]
    );

    if (result.rowCount === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy tài khoản học viên." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Đã xóa tài khoản học viên thành công.",
    });
  } catch (error) {
    console.error("Delete student error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể xóa tài khoản học viên." },
      { status: 500 }
    );
  }
}
