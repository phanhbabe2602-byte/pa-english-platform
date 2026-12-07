
"use client";

import { useEffect, useState } from "react";

type ClassItem = {
  id: number;
  name: string;
  code: string;
  level: string;
  teacher: string;
  schedule: string;
  capacity: number;
  status: string;
};

const emptyForm = {
  name: "",
  code: "",
  level: "Beginner",
  teacher: "",
  schedule: "",
  capacity: 10,
  status: "Đang tuyển sinh",
};

export default function ClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_classes");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) setClasses(data);
      }
    } catch {
      console.error("Không thể đọc dữ liệu lớp học.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("pa_classes", JSON.stringify(classes));
      } catch {
        alert("Không thể lưu dữ liệu lớp học.");
      }
    }
  }, [classes, loaded]);

  function updateField(field: string, value: string | number) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function saveClass() {
    if (!form.name.trim() || !form.code.trim()) {
      alert("Vui lòng nhập tên lớp và mã lớp.");
      return;
    }

    if (!Number.isFinite(form.capacity) || form.capacity < 1) {
      alert("Sĩ số tối đa phải lớn hơn 0.");
      return;
    }

    const duplicate = classes.some(
      (item) =>
        item.code.toLowerCase() === form.code.trim().toLowerCase() &&
        item.id !== editingId
    );

    if (duplicate) {
      alert("Mã lớp này đã tồn tại. Vui lòng chọn mã khác.");
      return;
    }

    if (editingId !== null) {
      setClasses((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...form, id: editingId, name: form.name.trim(), code: form.code.trim() }
            : item
        )
      );
    } else {
      setClasses((current) => [
        ...current,
        {
          ...form,
          name: form.name.trim(),
          code: form.code.trim(),
          id: Date.now(),
        },
      ]);
    }

    resetForm();
  }

  function editClass(item: ClassItem) {
    setForm({
      name: item.name,
      code: item.code,
      level: item.level,
      teacher: item.teacher,
      schedule: item.schedule,
      capacity: item.capacity,
      status: item.status,
    });
    setEditingId(item.id);
    setShowForm(true);
  }

  function deleteClass(id: number) {
    if (confirm("Bạn có chắc chắn muốn xóa lớp học này?")) {
      setClasses((current) => current.filter((item) => item.id !== id));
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
                  <input
                    className={inputClass}
                    value={form.teacher}
                    onChange={(e) => updateField("teacher", e.target.value)}
                    placeholder="Nhập tên giáo viên"
                  />
                </div>

                <div>
                  <label className={labelClass}>Lịch học</label>
                  <input
                    className={inputClass}
                    value={form.schedule}
                    onChange={(e) => updateField("schedule", e.target.value)}
                    placeholder="Ví dụ: T2, T4 - 19:00"
                  />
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

                <div className="md:col-span-2">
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

              <div className="mt-8 flex flex-wrap justify-end gap-3 border-t pt-5">
                <button
                  onClick={resetForm}
                  className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  onClick={saveClass}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Lưu lớp học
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
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
