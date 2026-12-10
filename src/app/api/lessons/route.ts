import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user || !["admin", "teacher", "student"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Bạn cần đăng nhập." },
        { status: 401 }
      );
    }

    const result = await db.query(
      `SELECT id, title, textbook, unit, lesson, level,
              class_name, description, status, file_name,
              pdf_text, uploaded_pdf, created_at
       FROM lessons
       WHERE ($1 <> 'student' OR status = 'Published')
       ORDER BY created_at DESC`,
      [user.role]
    );

    const lessons = result.rows.map((item) => ({
      id: Number(item.id),
      title: item.title,
      textbook: item.textbook,
      unit: item.unit,
      lesson: item.lesson,
      level: item.level,
      className: item.class_name,
      description: item.description,
      status: item.status,
      fileName: item.file_name,
      pdfText: item.pdf_text,
      uploadedPdf: item.uploaded_pdf,
      createdAt: item.created_at,
    }));

    return NextResponse.json({ success: true, lessons });
  } catch (error) {
    console.error("Get lessons error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải danh sách bài giảng." },
      { status: 500 }
    );
  }
}
