import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  await cookies();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    if (user.role !== "teacher") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền truy cập." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
        u.full_name,
        u.email,
        u.phone,
        tp.gender,
        tp.birthday,
        tp.address,
        tp.qualification,
        tp.specialty,
        tp.experience,
        tp.introduction,
        tp.avatar
      FROM users u
      LEFT JOIN teacher_profiles tp ON tp.user_id = u.id
      WHERE u.id = $1
      LIMIT 1`,
      [user.id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy hồ sơ." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      profile: result.rows[0],
    });
  } catch (error) {
    console.error("Get teacher profile error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải hồ sơ giáo viên." },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  await cookies();

  const client = await db.connect();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    if (user.role !== "teacher") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền cập nhật." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const fullName = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();

    if (!fullName) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập họ và tên." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    await client.query(
      `UPDATE users
       SET full_name = $1, phone = $2
       WHERE id = $3`,
      [fullName, phone || null, user.id]
    );

    await client.query(
      `INSERT INTO teacher_profiles (
        user_id, gender, birthday, address,
        qualification, specialty, experience,
        introduction, avatar
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT (user_id)
      DO UPDATE SET
        gender = EXCLUDED.gender,
        birthday = EXCLUDED.birthday,
        address = EXCLUDED.address,
        qualification = EXCLUDED.qualification,
        specialty = EXCLUDED.specialty,
        experience = EXCLUDED.experience,
        introduction = EXCLUDED.introduction,
        avatar = EXCLUDED.avatar,
        updated_at = NOW()`,
      [
        user.id,
        body.gender || null,
        body.birthday || null,
        body.address || null,
        body.qualification || null,
        body.specialization || null,
        body.experience || null,
        body.introduction || null,
        body.avatar || null,
      ]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: "Đã lưu hồ sơ thành công.",
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Update teacher profile error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật hồ sơ." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
