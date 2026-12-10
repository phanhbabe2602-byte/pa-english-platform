"use client";

import { useEffect, useState } from "react";

type ClassItem = {
  id: number;
  name: string;
  code: string;
  level: string;
  teacherId: number | null;
  teacher: string;
  schedule: string;
  capacity: number;
  status: string;
};

type TeacherItem = {
  id: number;
  full_name: string;
  approval_status: string;
  is_active: boolean;
};

const emptyForm = {
  name: "",
  code: "",
  level: "Beginner",
  teacherId: "",
  capacity: 10,
  status: "Đang tuyển sinh",
};

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    try {
      const [classResponse, teacherResponse] = await Promise.all([
        fetch("/api/admin/classes"),
        fetch("/api/admin/teachers"),
      ]);

      const classData = await classResponse.json();
      const teacherData = await teacherResponse.json();

      if (!classResponse.ok || !classData.success) {
        throw new Error(classData.message || "Không thể tải danh sách lớp.");
      }

      if (!teacherResponse.ok || !teacherData.success) {
        throw new Error(teacherData.message || "Không thể tải danh sách giáo viên.");
      }

      setClasses(classData.classes);
      setTeachers(
        teacherData.teachers.filter(
          (teacher: TeacherItem) =>
            teacher.approval_status === "approved" && teacher.is_active
        )
      );
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateField(field: string, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function saveClass() {
    if (!form.name.trim() || !form.code.trim()) {
      alert("Vui lòng nhập tên lớp và mã lớp.");
      return;
    }

    if (!Number.isSafeInteger(form.capacity) || form.capacity < 1) {
      alert("Sĩ số tối đa phải lớn hơn 0.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId !== null
          ? `/api/admin/classes/${editingId}`
          : "/api/admin/classes",
        {
          method: editingId !== null ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            teacherId: form.teacherId || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể lưu lớp học.");
      }

      await loadData();
      resetForm();
      alert(data.message || "Lưu lớp học thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    } finally {
      setSaving(false);
    }
  }

  function editClass(item: ClassItem) {
    setForm({
      name: item.name,
      code: item.code,
      level: item.level,
      teacherId: item.teacherId ? String(item.teacherId) : "",
      capacity: item.capacity,
      status: item.status,
    });
    setEditingId(item.id);
    setShowForm(true);
  }

  async function deleteClass(id: number) {
    if (!confirm("Bạn có chắc chắn muốn xóa lớp học này?")) return;

    try {
      const response = await fetch(`/api/admin/classes/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể xóa lớp học.");
      }

      await loadData();
      alert(data.message || "Xóa lớp học thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    }
  }

  const filteredClasses = classes.filter((item) =>
    `${item.name} ${item.code} ${item.teacher}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-2 block text-sm font-medium text-slate-700";

  return (
    <main className="min-h-screen bg-slate-100 p-5 text-slate-800 md:p-9">
      <div className="mx-auto max-w-7xl">
        <a href="/admin" className="text-sm font-medium text-blue-700">
          ← Quay lại trang quản trị
        </a>

        <header className="mb-8 mt-5">
          <p className="text-sm text-slate-500">
            PA English Platform / Administrator
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Quản lý lớp học
          </h1>
          <p className="mt-2 text-slate-500">
            Tạo lớp, phân công giáo viên và theo dõi sĩ số học viên.
          </p>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Tổng số lớp</p>
            <p className="mt-3 text-3xl font-bold text-blue-700">
              {classes.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Đang tuyển sinh</p>
            <p className="mt-3 text-3xl font-bold text-green-600">
              {classes.filter((item) => item.status === "Đang tuyển sinh").length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Đang học</p>
            <p className="mt-3 text-3xl font-bold text-purple-600">
              {classes.filter((item) => item.status === "Đang học").length}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Danh sách lớp học</h2>
          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Tạo lớp học
          </button>
        </div>

        {showForm && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
            onClick={resetForm}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="class-form-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 id="class-form-title" className="text-xl font-bold text-slate-900">
                    {editingId !== null ? "Chỉnh sửa lớp học" : "Tạo lớp học mới"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Điền thông tin lớp học bên dưới.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full p-2 text-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Đóng"
                >
                  ×
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Tên lớp *</label>
                  <input
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Ví dụ: Starters 1"
                  />
                </div>

                <div>
                  <label className={labelClass}>Mã lớp *</label>
                  <input
                    className={inputClass}
                    value={form.code}
                    onChange={(e) => updateField("code", e.target.value)}
                    placeholder="Ví dụ: PA-S01"
                  />
                </div>

                <div>
                  <label className={labelClass}>Trình độ</label>
                  <select
                    className={inputClass}
                    value={form.level}
                    onChange={(e) => updateField("level", e.target.value)}
                  >
                    <option>Beginner</option>
                    <option>Elementary</option>
                    <option>Pre-Intermediate</option>
                    <option>Intermediate</option>
                    <option>Upper-Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Giáo viên phụ trách</label>
                  <select
                    className={inputClass}
                    value={form.teacherId}
                    onChange={(e) => updateField("teacherId", e.target.value)}
                  >
                    <option value="">Chưa phân công</option>
                    {teachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.full_name}
                      </option>
                    ))}
                  </select>
                  {teachers.length === 0 && (
                    <p className="mt-1 text-xs text-amber-600">
                      Chưa có giáo viên nào được duyệt và đang hoạt động.
                    </p>
                  )}
                </div>

                <div>
                  <label className={labelClass}>Sĩ số tối đa</label>
                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={form.capacity}
                    onChange={(e) => updateField("capacity", Number(e.target.value))}
                  />
                </div>

                <div>
                  <label className={labelClass}>Trạng thái</label>
                  <select
                    className={inputClass}
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                  >
                    <option>Đang tuyển sinh</option>
                    <option>Đang học</option>
                    <option>Đã kết thúc</option>
                    <option>Tạm dừng</option>
                  </select>
                </div>
              </div>

              <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
                Lịch học được thiết lập riêng tại mục Quản lý lịch học sau khi tạo lớp.
              </p>

              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t pt-5">
                <button
                  onClick={resetForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  onClick={saveClass}
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? "Đang lưu..." : "Lưu lớp học"}
                </button>
              </div>
            </section>
          </div>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <input
            className="mb-5 w-full rounded-xl border p-3 md:max-w-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên lớp, mã lớp hoặc giáo viên..."
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Tên lớp</th>
                  <th className="p-4">Mã lớp</th>
                  <th className="p-4">Trình độ</th>
                  <th className="p-4">Giáo viên</th>
                  <th className="p-4">Lịch học</th>
                  <th className="p-4">Sĩ số tối đa</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={8} className="p-10 text-center text-slate-400">
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredClasses.map((item) => (
                      <tr key={item.id} className="border-t">
                        <td className="p-4 font-semibold">{item.name}</td>
                        <td className="p-4">{item.code}</td>
                        <td className="p-4">{item.level}</td>
                        <td className="p-4">{item.teacher || "Chưa phân công"}</td>
                        <td className="p-4">{item.schedule || "Chưa thiết lập"}</td>
                        <td className="p-4">{item.capacity}</td>
                        <td className="p-4">{item.status}</td>
                        <td className="p-4">
                          <div className="flex gap-3">
                            <button
                              onClick={() => editClass(item)}
                              className="font-medium text-blue-600"
                            >
                              Sửa
                            </button>
                            <button
                              onClick={() => deleteClass(item.id)}
                              className="font-medium text-red-600"
                            >
                              Xóa
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {filteredClasses.length === 0 && (
                      <tr>
                        <td colSpan={8} className="p-10 text-center text-slate-400">
                          Chưa có lớp học nào. Hãy tạo lớp học đầu tiên.
                        </td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
