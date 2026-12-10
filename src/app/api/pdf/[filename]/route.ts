import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ filename: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Vui lòng đăng nhập." },
        { status: 401 }
      );
    }

    const { filename } = await context.params;

    if (
      !/^[a-zA-Z0-9._-]+\.pdf$/i.test(filename) ||
      path.basename(filename) !== filename
    ) {
      return NextResponse.json(
        { success: false, message: "Tên file không hợp lệ." },
        { status: 400 }
      );
    }

    const result = await db.query(
      `SELECT id
       FROM lessons
       WHERE uploaded_pdf = $1
         AND ($2 <> 'student' OR status = 'Published')
       LIMIT 1`,
      [filename, user.role]
    );

    if (!result.rows.length) {
      return NextResponse.json(
        { success: false, message: "Không tìm thấy tài liệu hoặc bạn không có quyền xem." },
        { status: 404 }
      );
    }

    const uploadDir = path.resolve(process.cwd(), "uploads", "pdfs");
    const filePath = path.resolve(uploadDir, filename);

    if (!filePath.startsWith(uploadDir + path.sep)) {
      return NextResponse.json(
        { success: false, message: "Đường dẫn không hợp lệ." },
        { status: 400 }
      );
    }

    const buffer = await readFile(filePath);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Content-Length": String(buffer.length),
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return NextResponse.json(
        { success: false, message: "File PDF không còn tồn tại trên máy chủ." },
        { status: 404 }
      );
    }

    console.error("PDF view error:", error);
    return NextResponse.json(
      { success: false, message: "Không thể mở tài liệu PDF." },
      { status: 500 }
    );
  }
}
