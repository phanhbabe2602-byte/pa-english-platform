import { NextResponse, connection } from "next/server";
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
        tp.qualification,
        tp.experience,
        tp.specialty,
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
        qualification: teacher.qualification || "",
        experience: teacher.experience || "",
        specialty: teacher.specialty || "",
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
