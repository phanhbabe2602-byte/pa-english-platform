import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "ID không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `SELECT l.id, l.title, l.textbook, l.unit, l.lesson,
              l.level, l.class_name, l.description, l.status,
              l.file_name, l.pdf_text, l.uploaded_pdf,
              COALESCE(lc.content, '{"slides":[],"plan":"","answer":""}'::jsonb) AS content
       FROM lessons l
       LEFT JOIN lesson_contents lc ON lc.lesson_id = l.id
       WHERE l.id = $1
         AND ($2 <> 'student' OR l.status = 'Published')
       LIMIT 1`,
      [id, user.role]
    );

    if (!result.rows.length) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy bài giảng." },
        { status: 404 }
      );
    }

    const item = result.rows[0];

    return NextResponse.json({
      success: true,
      lesson: {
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
      },
      content: item.content,
    });
  } catch (error) {
    console.error("Get lesson content error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể tải nội dung bài giảng." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request, context: RouteContext) {
  await connection();

  try {
    const user = await getCurrentUser();

    if (!user || !["admin", "teacher"].includes(user.role)) {
      return NextResponse.json(
        { success: false, message: "Bạn không có quyền chỉnh sửa." },
        { status: 403 }
      );
    }

    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "ID không hợp lệ." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const content = body.content;

    if (
      !content ||
      !Array.isArray(content.slides) ||
      typeof content.plan !== "string" ||
      typeof content.answer !== "string"
    ) {
      return NextResponse.json(
        { success: false, message: "Nội dung bài giảng không hợp lệ." },
        { status: 400 }
      );
    }

    const exists = await db.query(
      "SELECT id FROM lessons WHERE id = $1",
      [id]
    );

    if (!exists.rowCount) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy bài giảng." },
        { status: 404 }
      );
    }

    await db.query(
      `INSERT INTO lesson_contents (lesson_id, content, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (lesson_id)
       DO UPDATE SET content = EXCLUDED.content, updated_at = NOW()`,
      [id, JSON.stringify(content)]
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Save lesson content error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể lưu nội dung bài giảng." },
      { status: 500 }
    );
  }
}
