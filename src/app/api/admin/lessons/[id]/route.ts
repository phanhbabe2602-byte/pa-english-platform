import { NextResponse, connection } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, message: "Bạn không có quyền." }, { status: 403 });
    }

    const { id } = await context.params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ success: false, message: "ID không hợp lệ." }, { status: 400 });
    }

    const body = await request.json();
    const title = String(body.title || "").trim();

    if (!title) {
      return NextResponse.json({ success: false, message: "Vui lòng nhập tên bài giảng." }, { status: 400 });
    }

    const result = await db.query(
      `UPDATE lessons SET
        title=$1, textbook=$2, unit=$3, lesson=$4, level=$5,
        class_name=$6, description=$7, status=$8, file_name=$9,
        pdf_text=$10, uploaded_pdf=$11, updated_at=NOW()
       WHERE id=$12 RETURNING id`,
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
        id,
      ]
    );

    if (!result.rowCount) {
      return NextResponse.json({ success: false, message: "Không tìm thấy bài giảng." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Update lesson error:", error);
    return NextResponse.json({ success: false, message: "Không thể cập nhật bài giảng." }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  await connection();

  try {
    const user = await getCurrentUser();
    if (!user || user.role !== "admin") {
      return NextResponse.json({ success: false, message: "Bạn không có quyền." }, { status: 403 });
    }

    const { id } = await context.params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ success: false, message: "ID không hợp lệ." }, { status: 400 });
    }

    const result = await db.query("DELETE FROM lessons WHERE id=$1 RETURNING id", [id]);

    if (!result.rowCount) {
      return NextResponse.json({ success: false, message: "Không tìm thấy bài giảng." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete lesson error:", error);
    return NextResponse.json({ success: false, message: "Không thể xóa bài giảng." }, { status: 500 });
  }
}
