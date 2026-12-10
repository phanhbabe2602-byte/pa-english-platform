import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, message: "Bạn không có quyền." }, { status: 403 });
    }

    const result = await db.query(
      `SELECT id, title, textbook, unit, lesson, level, class_name,
              description, status, file_name, pdf_text, uploaded_pdf
       FROM lessons ORDER BY created_at DESC`
    );

    return NextResponse.json({
      success: true,
      lessons: result.rows.map((row) => ({
        id: Number(row.id),
        title: row.title,
        textbook: row.textbook,
        unit: row.unit,
        lesson: row.lesson,
        level: row.level,
        className: row.class_name,
        description: row.description,
        status: row.status,
        fileName: row.file_name,
        pdfText: row.pdf_text,
        uploadedPdf: row.uploaded_pdf,
      })),
    });
  } catch (error) {
    console.error("Get lessons error:", error);
    return NextResponse.json({ success: false, message: "Không thể tải bài giảng." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, message: "Bạn không có quyền." }, { status: 403 });
    }

    const body = await request.json();
    const title = String(body.title || "").trim();

    if (!title) {
      return NextResponse.json({ success: false, message: "Vui lòng nhập tên bài giảng." }, { status: 400 });
    }

    const result = await db.query(
      `INSERT INTO lessons
        (title, textbook, unit, lesson, level, class_name, description,
         status, file_name, pdf_text, uploaded_pdf, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
       RETURNING id`,
      [
        title,
        body.textbook || "",
        body.unit || "",
        body.lesson || "",
        body.level || "Beginner",
        body.className || "",
        body.description || "",
        body.status === "Published" ? "Published" : "Draft",
        body.fileName || "",
        body.pdfText || "",
        body.uploadedPdf || "",
        user.id,
      ]
    );

    return NextResponse.json({ success: true, id: Number(result.rows[0].id) });
  } catch (error) {
    console.error("Create lesson error:", error);
    return NextResponse.json({ success: false, message: "Không thể thêm bài giảng." }, { status: 500 });
  }
}
