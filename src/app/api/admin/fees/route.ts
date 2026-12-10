import { NextRequest, NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  await connection();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền xem học phí." },
        { status: 403 }
      );
    }

    const result = await db.query(
      `SELECT
        f.id,
        f.student_id,
        u.full_name AS student_name,
        COALESCE(sp.class_name, '') AS class_name,
        f.title,
        f.total,
        TO_CHAR(f.due_date, 'YYYY-MM-DD') AS due_date,
        f.note,
        COALESCE(
          json_agg(
            json_build_object(
              'id', fp.id,
              'amount', fp.amount,
              'date', TO_CHAR(fp.payment_date, 'YYYY-MM-DD'),
              'note', fp.note
            ) ORDER BY fp.payment_date, fp.id
          ) FILTER (WHERE fp.id IS NOT NULL),
          '[]'::json
        ) AS payments
       FROM fees f
       INNER JOIN users u ON u.id = f.student_id
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       LEFT JOIN fee_payments fp ON fp.fee_id = f.id
       GROUP BY f.id, u.full_name, sp.class_name
       ORDER BY f.created_at DESC`
    );

    return NextResponse.json({
      success: true,
      fees: result.rows.map((fee) => ({
        id: Number(fee.id),
        studentId: Number(fee.student_id),
        studentName: fee.student_name,
        className: fee.class_name,
        title: fee.title,
        total: Number(fee.total),
        dueDate: fee.due_date || "",
        note: fee.note || "",
        payments: fee.payments.map((payment: any) => ({
          id: Number(payment.id),
          amount: Number(payment.amount),
          date: payment.date,
          note: payment.note || "",
        })),
      })),
    });
  } catch (error) {
    console.error("Get fees error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách học phí." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền tạo học phí." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const studentId = Number(body.studentId);
    const title = String(body.title || "").trim();
    const total = Number(body.total);
    const dueDate = String(body.dueDate || "").trim();
    const note = String(body.note || "").trim();

    if (
      !Number.isInteger(studentId) ||
      studentId <= 0 ||
      !title ||
      !Number.isFinite(total) ||
      total <= 0
    ) {
      return NextResponse.json(
        { success: false, message: "Vui lòng nhập đầy đủ thông tin học phí hợp lệ." },
        { status: 400 }
      );
    }

    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      return NextResponse.json(
        { success: false, message: "Ngày đến hạn không hợp lệ." },
        { status: 400 }
      );
    }

    const student = await db.query(
      "SELECT id FROM users WHERE id = $1 AND role = 'student'",
      [studentId]
    );

    if (student.rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy học viên hợp lệ." },
        { status: 404 }
      );
    }

    const result = await db.query(
      `INSERT INTO fees (student_id, title, total, due_date, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [studentId, title, total, dueDate || null, note]
    );

    return NextResponse.json({
      success: true,
      message: "Tạo khoản học phí thành công.",
      feeId: Number(result.rows[0].id),
    });
  } catch (error) {
    console.error("Create fee error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể tạo khoản học phí." },
      { status: 500 }
    );
  }
}
