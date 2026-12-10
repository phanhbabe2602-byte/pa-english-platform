
"use client";

import { useEffect, useState } from "react";

type Lesson = {
  id: number;
  title: string;
  textbook: string;
  unit: string;
  lesson: string;
  level: string;
  className: string;
  description: string;
  status: string;
  fileName: string;
  pdfText?: string;
  uploadedPdf?: string;
};

const emptyLesson: Omit<Lesson, "id"> = {
  title: "",
  textbook: "",
  unit: "",
  lesson: "",
  level: "Beginner",
  className: "",
  description: "",
  status: "Draft",
  fileName: "",
  pdfText: "",
  uploadedPdf: "",
};

export default function LessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [form, setForm] = useState<Omit<Lesson, "id">>(emptyLesson);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_lessons");
      if (saved) setLessons(JSON.parse(saved));
    } catch {
      alert("Không thể đọc dữ liệu bài giảng.");
    } finally {
      setLoading(false);
    }
  }, []);

  function saveLessons(data: Lesson[]) {
    try {
      localStorage.setItem("pa_lessons", JSON.stringify(data));
      setLessons(data);
    } catch {
      alert("Không đủ dung lượng lưu trữ. Vui lòng kiểm tra nội dung PDF.");
    }
  }

  async function handlePdfUpload(file: File) {
    if (file.type !== "application/pdf") {
      alert("Vui lòng chọn file PDF.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      alert("File PDF không được vượt quá 20 MB.");
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/pdf/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải PDF.");
      }

      setForm((previous) => ({
        ...previous,
        fileName: file.name,
        pdfText: data.extractedText || "",
        uploadedPdf: data.fileName || "",
      }));

      alert("Đã tải PDF và trích xuất nội dung thành công!");
    } catch (error) {
      alert(
        error instanceof Error ? error.message : "Có lỗi khi tải PDF."
      );
    } finally {
      setUploading(false);
    }
  }

  function resetForm() {
    setForm({ ...emptyLesson });
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(item: Lesson) {
    const { id, ...data } = item;
    setForm({ ...emptyLesson, ...data });
    setEditingId(id);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim()) {
      alert("Vui lòng nhập tên bài giảng.");
      return;
    }

    const lessonData: Lesson = {
      ...form,
      id: editingId ?? Date.now(),
    };

    const updated =
      editingId !== null
        ? lessons.map((item) =>
            item.id === editingId ? lessonData : item
          )
        : [...lessons, lessonData];

    saveLessons(updated);
    resetForm();
  }

  function handleDelete(id: number) {
    if (confirm("Bạn có chắc muốn xóa bài giảng này?")) {
      saveLessons(lessons.filter((item) => item.id !== id));
    }
  }

  const filteredLessons = lessons.filter((item) =>
    `${item.title} ${item.textbook} ${item.unit} ${item.className}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <a
          href="/admin"
          className="mb-5 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          ← Quay lại Dashboard Admin
        </a>

        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Quản lý bài giảng
            </h1>
            <p className="mt-2 text-gray-500">
              Quản lý giáo trình, Unit, Lesson và tài liệu giảng dạy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Thêm bài giảng
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Tổng bài giảng</p>
            <p className="mt-2 text-3xl font-bold text-gray-800">
              {lessons.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Đã xuất bản</p>
            <p className="mt-2 text-3xl font-bold text-green-600">
              {lessons.filter((item) => item.status === "Published").length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Bản nháp</p>
            <p className="mt-2 text-3xl font-bold text-orange-500">
              {lessons.filter((item) => item.status === "Draft").length}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
            <form
              onSubmit={handleSubmit}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:p-7"
            >
              <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-800">
                    {editingId !== null
                      ? "Chỉnh sửa bài giảng"
                      : "Thêm bài giảng mới"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Nhập thông tin và tải giáo trình PDF.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg px-3 py-1 text-2xl text-gray-500 hover:bg-gray-100"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Tên bài giảng *
                  </label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm({ ...form, title: e.target.value })
                    }
                    placeholder="Ví dụ: My House"
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Tên giáo trình
                  </label>
                  <input
                    value={form.textbook}
                    onChange={(e) =>
                      setForm({ ...form, textbook: e.target.value })
                    }
                    placeholder="Ví dụ: Global Success 6"
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Unit
                  </label>
                  <input
                    value={form.unit}
                    onChange={(e) =>
                      setForm({ ...form, unit: e.target.value })
                    }
                    placeholder="Ví dụ: Unit 2"
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Lesson
                  </label>
                  <input
                    value={form.lesson}
                    onChange={(e) =>
                      setForm({ ...form, lesson: e.target.value })
                    }
                    placeholder="Ví dụ: Lesson 1"
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Trình độ
                  </label>
                  <select
                    value={form.level}
                    onChange={(e) =>
                      setForm({ ...form, level: e.target.value })
                    }
                    className="w-full rounded-lg border bg-white p-3 text-gray-800"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Elementary">Elementary</option>
                    <option value="Pre-Intermediate">Pre-Intermediate</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Upper-Intermediate">Upper-Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Lớp học
                  </label>
                  <input
                    value={form.className}
                    onChange={(e) =>
                      setForm({ ...form, className: e.target.value })
                    }
                    placeholder="Ví dụ: Lớp 6A"
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Mô tả nội dung
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    rows={3}
                    placeholder="Nhập nội dung chính của bài giảng..."
                    className="w-full rounded-lg border p-3 text-gray-800"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Tải sách giáo khoa hoặc tài liệu PDF
                  </label>

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    disabled={uploading}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePdfUpload(file);
                      e.currentTarget.value = "";
                    }}
                    className="w-full rounded-lg border bg-white p-3 text-gray-700"
                  />

                  {uploading && (
                    <p className="mt-2 text-sm text-blue-600">
                      Đang tải PDF và trích xuất nội dung...
                    </p>
                  )}

                  {form.uploadedPdf && (
                    <p className="mt-2 text-sm text-green-700">
                      Đã tải lên: {form.fileName}
                    </p>
                  )}

                  {form.pdfText && (
                    <div className="mt-3 rounded-lg border bg-gray-50 p-3">
                      <p className="mb-2 font-semibold text-gray-800">
                        Nội dung PDF đã trích xuất
                      </p>
                      <textarea
                        readOnly
                        value={form.pdfText}
                        rows={6}
                        className="w-full rounded-lg border bg-white p-3 text-sm text-gray-700"
                      />
                      <p className="mt-1 text-xs text-gray-500">
                        Nội dung được lưu cùng bài giảng trên trình duyệt này.
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Trạng thái
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value })
                    }
                    className="w-full rounded-lg border bg-white p-3 text-gray-800"
                  >
                    <option value="Draft">Bản nháp</option>
                    <option value="Published">Đã xuất bản</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3 border-t pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border px-5 py-3 text-gray-700 hover:bg-gray-100"
                >
                  Hủy
                </button>

                <button
                  type="submit"
                  disabled={uploading}
                  className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {uploading ? "Đang tải PDF..." : "Lưu bài giảng"}
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="rounded-xl bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <h2 className="text-xl font-bold text-gray-800">
              Danh sách bài giảng
            </h2>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm kiếm bài giảng..."
              className="rounded-lg border p-3 text-gray-800 md:w-80"
            />
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Đang tải dữ liệu...
            </p>
          ) : filteredLessons.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              Chưa có bài giảng phù hợp.
            </p>
          ) : (
            <div className="space-y-4">
              {filteredLessons.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 rounded-lg border p-4 md:flex-row md:items-center"
                >
                  <div className="min-w-0">
                    <h3 className="font-bold text-gray-800">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {item.textbook || "Chưa có giáo trình"}
                      {item.unit ? ` • ${item.unit}` : ""}
                      {item.lesson ? ` • ${item.lesson}` : ""}
                    </p>
                    <p className="mt-1 text-sm text-gray-500">
                      {item.level}
                      {item.className ? ` • ${item.className}` : ""}
                    </p>

                    {item.fileName && (
                      <p className="mt-1 text-xs text-blue-600">
                        PDF: {item.fileName}
                      </p>
                    )}

                    {item.pdfText && (
                      <p className="mt-1 text-xs text-green-700">
                        Đã trích xuất nội dung PDF
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Published"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {item.status === "Published" ? "Đã xuất bản" : "Bản nháp"}
                    </span>

                    <a
                      href={`/admin/lessons/${item.id}`}
                      className="rounded-lg bg-purple-600 px-3 py-2 text-sm font-medium text-white hover:bg-purple-700"
                    >
                      Soạn slide
                    </a>

                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                    >
                      Sửa
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
