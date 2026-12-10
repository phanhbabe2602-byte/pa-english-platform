import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xem bảng lương." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
        s.id,
        s.teacher_id,
        u.full_name AS teacher_name,
        s.month,
        s.work_type,
        s.hours,
        s.hourly_rate,
        s.total,
        s.note,
        COALESCE(
          json_agg(
            json_build_object(
              'id', p.id,
              'amount', p.amount,
              'date', TO_CHAR(p.payment_date, 'YYYY-MM-DD'),
              'note', p.note
            ) ORDER BY p.payment_date, p.id
          ) FILTER (WHERE p.id IS NOT NULL),
          '[]'::json
        ) AS payments
       FROM salary_records s
       INNER JOIN users u ON u.id = s.teacher_id
       LEFT JOIN salary_payments p ON p.salary_record_id = s.id
       GROUP BY s.id, u.full_name
       ORDER BY s.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      records: result.rows.map((record) => ({
        id: Number(record.id),
        teacherId: Number(record.teacher_id),
        teacherName: record.teacher_name,
        month: record.month,
        workType: record.work_type,
        hours: Number(record.hours),
        hourlyRate: Number(record.hourly_rate),
        total: Number(record.total),
        note: record.note || "",
        payments: record.payments.map((payment: any) => ({
          id: Number(payment.id),
          amount: Number(payment.amount),
          date: payment.date,
          note: payment.note || "",
        })),
      })),
    });
  } catch (error) {
    console.error("Get salary records error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tải bảng lương." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền tạo bảng lương." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const teacherId = Number(body.teacherId);
    const month = String(body.month || "").trim();
    const workType = String(body.workType || "").trim();
    const hours = Number(body.hours) || 0;
    const hourlyRate = Number(body.hourlyRate) || 0;
    const total =
      workType === "Theo giờ"
        ? hours * hourlyRate
        : Number(body.total);
    const note = String(body.note || "").trim();

    if (
      !Number.isInteger(teacherId) ||
      teacherId <= 0 ||
      !/^\d{4}-(0[1-9]|1[0-2])$/.test(month) ||
      !["Theo giờ", "Theo tháng"].includes(workType) ||
      !Number.isFinite(total) ||
      total <= 0
    ) {
      return NextResponse.json(
        { success: false, message: "Thông tin bảng lương không hợp lệ." },
        { status: 400 }
      );
    }

    if (
      workType === "Theo giờ" &&
      (!Number.isFinite(hours) ||
        !Number.isFinite(hourlyRate) ||
        hours <= 0 ||
        hourlyRate <= 0)
    ) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập số giờ và đơn giá hợp lệ." },
        { status: 400 }
      );
    }

    if (workType === "Theo tháng" && (!Number.isFinite(Number(body.total)) || Number(body.total) <= 0)) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập tổng lương tháng hợp lệ." },
        { status: 400 }
      );
    }

    const teacher = await db.query(
      `SELECT u.id
       FROM users u
       INNER JOIN teacher_profiles tp ON tp.user_id = u.id
       WHERE u.id = $1
         AND u.role = 'teacher'
         AND u.is_active = TRUE
         AND tp.approval_status = 'approved'`,
      [teacherId]
    );

    if (teacher.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy giáo viên đang hoạt động hợp lệ." },
        { status: 404 }
      );
    }

    const result = await db.query(
      `INSERT INTO salary_records
        (teacher_id, month, work_type, hours, hourly_rate, total, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id`,
      [teacherId, month, workType, hours, hourlyRate, total, note]
    );

    return NextResponse.json({
      success: true,
      message: "Tạo bảng lương thành công.",
      recordId: Number(result.rows[0].id),
    });
  } catch (error) {
    console.error("Create salary record error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tạo bảng lương." },
      { status: 500 }
    );
  }
}
