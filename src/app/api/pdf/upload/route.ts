
import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { PDFParse } from "pdf-parse";
import { pathToFileURL } from "url";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { success: false, message: "Vui lòng đăng nhập." },
      { status: 401 }
    );
  }

  if (user.role !== "admin" && user.role !== "teacher") {
    return NextResponse.json(
      { success: false, message: "Bạn không có quyền tải PDF." },
      { status: 403 }
    );
  }

  let parser: PDFParse | undefined;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select a PDF file." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { success: false, message: "Only PDF files are accepted." },
        { status: 400 }
      );
    }

    const maxSize = 20 * 1024 * 1024;

    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, message: "PDF must be smaller than 20 MB." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

const workerPath = path.join(
  process.cwd(),
  "node_modules",
  "pdfjs-dist",
  "legacy",
  "build",
  "pdf.worker.mjs"
);

PDFParse.setWorker(pathToFileURL(workerPath).href);

parser = new PDFParse({
  data: new Uint8Array(buffer),
});

    const result = await parser.getText();
    const extractedText = result.text?.trim() || "";

    if (!extractedText) {
      return NextResponse.json(
        {
          success: false,
          message:
            "No readable text found. This PDF may contain scanned images.",
        },
        { status: 422 }
      );
    }

    const uploadDir = path.join(process.cwd(), "uploads", "pdfs");
    await mkdir(uploadDir, { recursive: true });

    const safeName = file.name
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/\.pdf$/i, "");

    const fileName = `${Date.now()}-${safeName}.pdf`;
    const filePath = path.join(uploadDir, fileName);

    await writeFile(filePath, buffer);

    return NextResponse.json({
      success: true,
      message: "PDF uploaded and text extracted successfully.",
      fileName,
      originalName: file.name,
      pageCount: result.total,
      textLength: extractedText.length,
      extractedText,
    });
  } catch (error) {
    console.error("PDF upload error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Could not upload or read this PDF.",
      },
      { status: 500 }
    );
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}
