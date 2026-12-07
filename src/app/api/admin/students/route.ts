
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
          message: "Bạn không có quyền xem danh sách học viên.",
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
        sp.birthday,
        sp.gender,
        sp.address,
        sp.parent_name,
        sp.parent_phone,
        sp.relationship,
        sp.level,
        sp.status,
        sp.class_name,
        sp.enrollment_date
       FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY u.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      students: result.rows.map((student) => ({
        id: Number(student.id),
        name: student.full_name,
        email: student.email,
        phone: student.phone || "",
        is_active: student.is_active,
        created_at: student.created_at,
        birthday: student.birthday,
        gender: student.gender,
        address: student.address,
        parentName: student.parent_name || "",
        parentPhone: student.parent_phone || "",
        relationship: student.relationship || "",
        level: student.level || "Beginner",
        status: student.status || "Đang học",
        className: student.class_name || "",
        enrollmentDate: student.enrollment_date,
      })),
    });
  } catch (error) {
    console.error("Get students error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể tải danh sách học viên.",
      },
      { status: 500 }
    );
  }
}
