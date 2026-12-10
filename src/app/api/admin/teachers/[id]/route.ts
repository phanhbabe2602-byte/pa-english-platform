import { NextRequest, NextResponse, connection } from "next/server";
import type { PoolClient } from "pg";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  await connection();

  let client: PoolClient | undefined;
  let transactionStarted = false;

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền cập nhật hồ sơ giáo viên." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const teacherId = Number(id);

    if (!Number.isSafeInteger(teacherId) || teacherId <= 0) {
      return NextResponse.json(
        { success: false, message: "ID giáo viên không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();

    // Duyệt hoặc từ chối hồ sơ đăng ký
    if (body.status === "approved" || body.status === "rejected") {
      const result = await db.query(
        `UPDATE teacher_profiles tp
         SET approval_status = $1, updated_at = NOW()
         FROM users u
         WHERE tp.user_id = u.id
           AND tp.user_id = $2
           AND u.role = 'teacher'
         RETURNING tp.user_id`,
        [body.status, teacherId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { success: false, message: "Không tìm thấy hồ sơ giáo viên." },
          { status: 404 }
        );
      }

      if (body.status === "rejected") {
        await db.query("DELETE FROM sessions WHERE user_id = $1", [teacherId]);
      }

      return NextResponse.json({
        success: true,
        message: body.status === "approved"
          ? "Đã phê duyệt hồ sơ giáo viên."
          : "Đã từ chối hồ sơ giáo viên.",
        approval_status: body.status,
      });
    }

    // Ngừng tài khoản, không xóa dữ liệu
    if (body.action === "deactivate") {
      const result = await db.query(
        `UPDATE users u
         SET is_active = false, updated_at = NOW()
         FROM teacher_profiles tp
         WHERE u.id = tp.user_id
           AND u.id = $1
           AND u.role = 'teacher'
         RETURNING u.id`,
        [teacherId]
      );

      if (result.rows.length === 0) {
        return NextResponse.json(
          { success: false, message: "Không tìm thấy giáo viên." },
          { status: 404 }
        );
      }

      await db.query(
        `UPDATE teacher_profiles
         SET employment_status = 'Đã nghỉ việc', updated_at = NOW()
         WHERE user_id = $1`,
        [teacherId]
      );

      await db.query("DELETE FROM sessions WHERE user_id = $1", [teacherId]);

      return NextResponse.json({
        success: true,
        message: "Đã ngừng tài khoản giáo viên. Dữ liệu vẫn được bảo toàn.",
      });
    }

    // Cập nhật thông tin giáo viên
    const fullName = String(body.full_name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const birthday = String(body.birthday || "").trim();

    if (!fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập họ tên và email hợp lệ." },
        { status: 400 }
      );
    }

    if (birthday && !/^\d{4}-\d{2}-\d{2}$/.test(birthday)) {
      return NextResponse.json(
        { success: false, message: "Ngày sinh không hợp lệ." },
        { status: 400 }
      );
    }

    client = await db.connect();
    await client.query("BEGIN");
    transactionStarted = true;

    const userResult = await client.query(
      `UPDATE users
       SET full_name = $1, email = $2, phone = $3, updated_at = NOW()
       WHERE id = $4 AND role = 'teacher'
       RETURNING id`,
      [fullName, email, phone || null, teacherId]
    );

    if (userResult.rows.length === 0) {
      await client.query("ROLLBACK");
      transactionStarted = false;

      return NextResponse.json(
        { success: false, message: "Không tìm thấy giáo viên." },
        { status: 404 }
      );
    }

    await client.query(
      `UPDATE teacher_profiles
       SET gender = $1,
           birthday = $2,
           address = $3,
           qualification = $4,
           experience = $5,
           specialty = $6,
           work_type = $7,
           salary = $8,
           employment_status = $9,
           updated_at = NOW()
       WHERE user_id = $10`,
      [
        body.gender || "Nữ",
        birthday || null,
        body.address || null,
        body.qualification || null,
        body.experience || null,
        body.specialty || null,
        body.work_type || "Part-time",
        body.salary || null,
        body.employment_status || "Đang làm việc",
        teacherId,
      ]
    );

    await client.query("COMMIT");
    transactionStarted = false;

    return NextResponse.json({
      success: true,
      message: "Cập nhật hồ sơ giáo viên thành công.",
    });
  } catch (error) {
    if (transactionStarted && client) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("Teacher update rollback error:", rollbackError);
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

    console.error("Update teacher error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể cập nhật hồ sơ giáo viên." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
