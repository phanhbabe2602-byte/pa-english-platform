import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, context: RouteContext) {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "admin") {
    return NextResponse.json(
      { success: false, message: "Bạn không có quyền ghi nhận thanh toán." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const feeId = Number(id);

  if (!Number.isInteger(feeId) || feeId <= 0) {
    return NextResponse.json(
      { success: false, message: "Mã học phí không hợp lệ." },
      { status: 400 }
    );
  }

  let body: any;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Dữ liệu gửi lên không hợp lệ." },
      { status: 400 }
    );
  }

  const amount = Number(body.amount);
  const note = String(body.note || "").trim();

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { success: false, message: "Số tiền thanh toán phải lớn hơn 0." },
      { status: 400 }
    );
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const feeResult = await client.query(
      "SELECT id, total FROM fees WHERE id = $1 FOR UPDATE",
      [feeId]
    );

    if (feeResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, message: "Không tìm thấy khoản học phí." },
        { status: 404 }
      );
    }

    const paymentResult = await client.query(
      "SELECT COALESCE(SUM(amount), 0) AS paid FROM fee_payments WHERE fee_id = $1",
      [feeId]
    );

    const total = Number(feeResult.rows[0].total);
    const paid = Number(paymentResult.rows[0].paid);
    const debt = Math.max(0, total - paid);

    if (amount > debt) {
      await client.query("ROLLBACK");
      return NextResponse.json(
        { success: false, message: "Số tiền thanh toán vượt quá học phí còn nợ." },
        { status: 400 }
      );
    }

    const result = await client.query(
      `INSERT INTO fee_payments (fee_id, amount, payment_date, note)
       VALUES ($1, $2, CURRENT_DATE, $3)
       RETURNING id, amount, TO_CHAR(payment_date, 'YYYY-MM-DD') AS date, note`,
      [feeId, amount, note]
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: "Ghi nhận thanh toán học phí thành công.",
      payment: {
        id: Number(result.rows[0].id),
        amount: Number(result.rows[0].amount),
        date: result.rows[0].date,
        note: result.rows[0].note,
      },
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Create fee payment error:", error);

    return NextResponse.json(
      { success: false, message: "Không thể ghi nhận thanh toán." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
