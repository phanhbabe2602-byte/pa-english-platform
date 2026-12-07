
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const result = await db.query(
      "SELECT NOW() AS server_time, current_database() AS database_name"
    );

    return NextResponse.json({
      success: true,
      message: "Kết nối PostgreSQL thành công!",
      database: result.rows[0].database_name,
      serverTime: result.rows[0].server_time,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Không thể kết nối PostgreSQL.",
      },
      { status: 500 }
    );
  }
}
