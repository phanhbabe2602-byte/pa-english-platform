import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  const client = await db.connect();

  try {
    const currentUser = await getCurrentUser();

    if (!currentUser || currentUser.role !== "admin") {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền ghi nhận thanh toán." },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const salaryId = Number(id);
    const body = await request.json();
    const amount = Number(body.amount);
    const date = String(body.date || "").trim();
    const note = String(body.note || "").trim();

    if (
      !Number.isInteger(salaryId) ||
      salaryId <= 0 ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))
    ) {
      return NextResponse.json(
        { success: false, message: "Thông tin thanh toán không hợp lệ." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    const salary = await client.query(
      `SELECT id, total
       FROM salary_records
       WHERE id = $1
       FOR UPDATE`,
      [salaryId]
    );

    if (salary.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, message: "Không tìm thấy bảng lương." },
        { status: 404 }
      );
    }

    const paidResult = await client.query(
      `SELECT COALESCE(SUM(amount), 0) AS paid
       FROM salary_payments
       WHERE salary_record_id = $1`,
      [salaryId]
    );

    const total = Number(salary.rows[0].total);
    const paid = Number(paidResult.rows[0].paid);
    const debt = total - paid;

    if (amount > debt) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        {
          success: false,
          message: "Số tiền thanh toán vượt quá số lương còn nợ.",
        },
        { status: 400 }
      );
    }

    const result = await client.query(
      `INSERT INTO salary_payments
        (salary_record_id, amount, payment_date, note)
       VALUES ($1, $2, COALESCE($3::date, CURRENT_DATE), $4)
       RETURNING id, amount, TO_CHAR(payment_date, 'YYYY-MM-DD') AS date, note`,
      [salaryId, amount, date || null, note]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: "Ghi nhận thanh toán thành công.",
      payment: {
        id: Number(result.rows[0].id),
        amount: Number(result.rows[0].amount),
        date: result.rows[0].date,
        note: result.rows[0].note || "",
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create salary payment error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể ghi nhận thanh toán." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
