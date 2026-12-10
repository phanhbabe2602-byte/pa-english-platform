import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  await connection();

  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { success: false, message: "Không có quyền thực hiện." },
      { status: 403 }
    );
  }

  const client = await db.connect();

  try {
    const body = await request.json();
    const lessons = body.lessons;

    if (!Array.isArray(lessons) || lessons.length > 500) {
      return NextResponse.json(
        { success: false, message: "Danh sách bài giảng không hợp lệ." },
        { status: 400 }
      );
    }

    await client.query("BEGIN");

    let imported = 0;
    let skipped = 0;

    for (const item of lessons) {
      const id = String(item.id ?? "");

      if (!/^\d+$/.test(id) || !item.title) {
        throw new Error("Bài giảng có ID hoặc tiêu đề không hợp lệ.");
      }

      const result = await client.query(
        `INSERT INTO lessons (
          id, title, textbook, unit, lesson, level, class_name,
          description, status, file_name, pdf_text, uploaded_pdf,
          created_by
        )
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
        ON CONFLICT (id) DO NOTHING
        RETURNING id`,
        [
          id,
          item.title,
          item.textbook || "",
          item.unit || "",
          item.lesson || "",
          item.level || "Beginner",
          item.className || "",
          item.description || "",
          item.status || "Draft",
          item.fileName || "",
          item.pdfText || "",
          item.uploadedPdf || "",
          user.id,
        ]
      );

      if (!result.rowCount) {
        skipped++;
        continue;
      }

      const content = item.content || {
        slides: [],
        plan: "",
        answer: "",
      };

      await client.query(
        `INSERT INTO lesson_contents (lesson_id, content)
         VALUES ($1, $2::jsonb)
         ON CONFLICT (lesson_id) DO NOTHING`,
        [id, JSON.stringify(content)]
      );

      imported++;
    }

    await client.query(
      `SELECT setval(
        pg_get_serial_sequence('lessons', 'id'),
        GREATEST(COALESCE((SELECT MAX(id) FROM lessons), 1), 1),
        EXISTS(SELECT 1 FROM lessons)
      )`
    );

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      imported,
      skipped,
      message: `Đã nhập ${imported} bài giảng; bỏ qua ${skipped} bài đã tồn tại.`,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Import lessons error:", error);

    return NextResponse.json(
      { success: false, message: "Nhập dữ liệu thất bại." },
      { status: 500 }
    );
  } finally {
    client.release();
  }
}
