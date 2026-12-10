"use client";

import { useEffect, useState } from "react";

type Student = {
  id: number;
  name: string;
  email: string;
  phone: string;
  is_active: boolean;
  created_at: string;
  birthday: string;
  gender: string;
  address: string;
  parentName: string;
  parentPhone: string;
  relationship: string;
  level: string;
  status: string;
  className: string;
  enrollmentDate: string;
};

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  birthday: "",
  gender: "",
  address: "",
  parentName: "",
  parentPhone: "",
  relationship: "Mẹ",
  level: "Beginner",
  status: "Đang học",
  className: "",
  enrollmentDate: "",
};

type StudentForm = typeof emptyForm;

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [credentials, setCredentials] = useState<{
    email: string;
    password: string;
  } | null>(null);

  async function loadStudents() {
    try {
      setLoading(true);
      const response = await fetch("/api/admin/students", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải danh sách học viên.");
      }

      setStudents(data.students || []);
    } catch (error) {
      console.error("Load students error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách học viên."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  function updateField(field: keyof StudentForm, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function openCreateForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function editStudent(student: Student) {
    setForm({
      name: student.name || "",
      email: student.email || "",
      phone: student.phone || "",
      birthday: student.birthday ? String(student.birthday).slice(0, 10) : "",
      gender: student.gender || "",
      address: student.address || "",
      parentName: student.parentName || "",
      parentPhone: student.parentPhone || "",
      relationship: student.relationship || "Mẹ",
      level: student.level || "Beginner",
      status: student.status || "Đang học",
      className: student.className || "",
      enrollmentDate: student.enrollmentDate
        ? String(student.enrollmentDate).slice(0, 10)
        : "",
    });
    setEditingId(student.id);
    setShowForm(true);
  }

  async function saveStudent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.phone.trim()) {
      alert("Vui lòng nhập họ tên, email và số điện thoại học viên.");
      return;
    }

    try {
      setSaving(true);

      const isEditing = editingId !== null;
      const response = await fetch(
        isEditing
          ? `/api/admin/students/${editingId}`
          : "/api/admin/students/new",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể lưu thông tin học viên.");
      }

      resetForm();
      await loadStudents();

      if (!isEditing && data.temporaryPassword) {
        setCredentials({
          email: data.student.email,
          password: data.temporaryPassword,
        });
      } else {
        alert(data.message || "Đã cập nhật hồ sơ học viên.");
      }
    } catch (error) {
      console.error("Save student error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi lưu học viên."
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleStudentStatus(student: Student) {
    const nextStatus = !student.is_active;
    const action = nextStatus ? "mở khóa" : "khóa";

    if (
      !window.confirm(
        `Bạn có chắc chắn muốn ${action} tài khoản ${student.name}?`
      )
    ) {
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/students/${student.id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_active: nextStatus }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể cập nhật tài khoản.");
      }

      setStudents((current) =>
        current.map((item) =>
          item.id === student.id
            ? { ...item, is_active: nextStatus }
            : item
        )
      );
      alert(data.message);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi cập nhật tài khoản."
      );
    }
  }

  async function deleteStudent(student: Student) {
    const confirmed = window.confirm(
      `CẢNH BÁO: Bạn có chắc chắn muốn xóa học viên "${student.name}" (${student.email}) không?\n\nTài khoản đăng nhập và hồ sơ học viên liên kết sẽ bị xóa vĩnh viễn. Thao tác này không thể hoàn tác.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/admin/students/${student.id}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể xóa học viên.");
      }

      setStudents((current) =>
        current.filter((item) => item.id !== student.id)
      );
      alert(data.message);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi xóa học viên."
      );
    }
  }

  const filteredStudents = students.filter((student) =>
    [
      student.name,
      student.email,
      student.phone,
      student.parentName,
      student.parentPhone,
      student.className,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-blue-500";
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
            Quản lý học viên
          </h1>
          <p className="mt-2 text-slate-500">
            Quản lý tài khoản, hồ sơ cá nhân, phụ huynh và quá trình học tập.
          </p>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          {[
            { title: "Tổng học viên", value: students.length },
            {
              title: "Đang hoạt động",
              value: students.filter((s) => s.is_active).length,
            },
            {
              title: "Đã khóa",
              value: students.filter((s) => !s.is_active).length,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border bg-white p-6 shadow-sm"
            >
              <p className="text-sm text-slate-500">{item.title}</p>
              <p className="mt-3 text-3xl font-bold text-blue-700">
                {loading ? "..." : item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Danh sách học viên</h2>
            <p className="mt-1 text-sm text-slate-500">
              Tổng số: {students.length} học viên · Đang hiển thị:{" "}
              {filteredStudents.length} học viên
            </p>
          </div>
          <button
            onClick={openCreateForm}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Thêm học viên
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
            <form
              onSubmit={saveStudent}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:p-7"
            >
              <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingId !== null
                      ? "Chỉnh sửa hồ sơ học viên"
                      : "Tạo tài khoản và hồ sơ học viên"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {editingId !== null
                      ? "Cập nhật thông tin tài khoản và hồ sơ."
                      : "Tài khoản đăng nhập sẽ được tạo tự động."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg px-3 py-2 text-2xl text-slate-500 hover:bg-slate-100"
                >
                  ×
                </button>
              </div>

              <h3 className="mb-4 font-semibold text-blue-700">
                1. Thông tin tài khoản và cá nhân
              </h3>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelClass}>Họ và tên *</label>
                  <input
                    required
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Nhập họ tên học viên"
                  />
                </div>

                <div>
                  <label className={labelClass}>Email đăng nhập *</label>
                  <input
                    required
                    type="email"
                    className={inputClass}
                    value={form.email}
                    onChange={(e) => updateField("email", e.target.value)}
                    placeholder="example@email.com"
                  />
                </div>

                <div>
                  <label className={labelClass}>Số điện thoại *</label>
                  <input
                    required
                    type="tel"
                    className={inputClass}
                    value={form.phone}
                    onChange={(e) => updateField("phone", e.target.value)}
                    placeholder="Số điện thoại học viên"
                  />
                </div>

                <div>
                  <label className={labelClass}>Ngày sinh</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.birthday}
                    onChange={(e) => updateField("birthday", e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Giới tính</label>
                  <select
                    className={inputClass}
                    value={form.gender}
                    onChange={(e) => updateField("gender", e.target.value)}
                  >
                    <option value="">Chọn giới tính</option>
                    <option>Nam</option>
                    <option>Nữ</option>
                    <option>Khác</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Ngày nhập học</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.enrollmentDate}
                    onChange={(e) =>
                      updateField("enrollmentDate", e.target.value)
                    }
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className={labelClass}>Địa chỉ</label>
                  <input
                    className={inputClass}
                    value={form.address}
                    onChange={(e) => updateField("address", e.target.value)}
                    placeholder="Địa chỉ học viên"
                  />
                </div>
              </div>

              <div className="mb-4 mt-8 border-t pt-6">
                <h3 className="mb-4 font-semibold text-blue-700">
                  2. Thông tin phụ huynh
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className={labelClass}>Họ tên phụ huynh</label>
                    <input
                      className={inputClass}
                      value={form.parentName}
                      onChange={(e) =>
                        updateField("parentName", e.target.value)
                      }
                      placeholder="Họ tên phụ huynh"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Số điện thoại phụ huynh
                    </label>
                    <input
                      className={inputClass}
                      value={form.parentPhone}
                      onChange={(e) =>
                        updateField("parentPhone", e.target.value)
                      }
                      placeholder="Số điện thoại"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Mối quan hệ</label>
                    <select
                      className={inputClass}
                      value={form.relationship}
                      onChange={(e) =>
                        updateField("relationship", e.target.value)
                      }
                    >
                      <option>Mẹ</option>
                      <option>Bố</option>
                      <option>Ông</option>
                      <option>Bà</option>
                      <option>Người giám hộ</option>
                      <option>Khác</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mb-4 mt-8 border-t pt-6">
                <h3 className="mb-4 font-semibold text-blue-700">
                  3. Thông tin học tập
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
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
                    <label className={labelClass}>Lớp đang học</label>
                    <input
                      className={inputClass}
                      value={form.className}
                      onChange={(e) =>
                        updateField("className", e.target.value)
                      }
                      placeholder="Ví dụ: Starters 1"
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Trạng thái học tập</label>
                    <select
                      className={inputClass}
                      value={form.status}
                      onChange={(e) => updateField("status", e.target.value)}
                    >
                      <option>Đang học</option>
                      <option>Bảo lưu</option>
                      <option>Đã nghỉ</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap justify-end gap-3 border-t pt-5">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border px-6 py-3 hover:bg-slate-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? "Đang lưu..."
                    : editingId !== null
                      ? "Lưu thay đổi"
                      : "Tạo học viên"}
                </button>
              </div>
            </form>
          </div>
        )}

        {credentials && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-xl text-green-700">
                  ✓
                </span>
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Tạo học viên thành công
                  </h2>
                  <p className="text-sm text-slate-500">
                    Hãy gửi thông tin đăng nhập này cho phụ huynh.
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                <div>
                  <p className="text-xs text-slate-500">Email đăng nhập</p>
                  <p className="break-all font-semibold">{credentials.email}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Mật khẩu tạm thời</p>
                  <p className="break-all font-mono text-lg font-bold text-blue-700">
                    {credentials.password}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm text-amber-700">
                Lưu ý: Mật khẩu này chỉ hiển thị một lần. Hãy sao chép và gửi
                cho phụ huynh ngay.
              </p>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(
                      `Email: ${credentials.email}\nMật khẩu: ${credentials.password}`
                    );
                    alert("Đã sao chép thông tin đăng nhập.");
                  }}
                  className="rounded-xl border px-4 py-3 font-medium hover:bg-slate-50"
                >
                  Sao chép thông tin
                </button>
                <button
                  onClick={() => setCredentials(null)}
                  className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Đã lưu thông tin
                </button>
              </div>
            </div>
          </div>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Danh sách tài khoản và hồ sơ
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Mỗi học viên có một tài khoản và một hồ sơ liên kết.
              </p>
            </div>
            <button
              onClick={loadStudents}
              disabled={loading}
              className="rounded-xl border border-blue-200 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
            >
              ↻ Làm mới
            </button>
          </div>

          <div className="mb-5">
            <input
              className="w-full rounded-xl border p-3 md:max-w-md"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, email, số điện thoại hoặc phụ huynh..."
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Đang tải danh sách học viên...
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-4">Học viên</th>
                    <th className="p-4">Liên hệ</th>
                    <th className="p-4">Phụ huynh</th>
                    <th className="p-4">Lớp học</th>
                    <th className="p-4">Tài khoản</th>
                    <th className="p-4">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-t">
                      <td className="p-4">
                        <p className="font-semibold">{student.name}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {student.level} · {student.status}
                        </p>
                      </td>
                      <td className="p-4">
                        <p>{student.email}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {student.phone || "Chưa cập nhật"}
                        </p>
                      </td>
                      <td className="p-4">
                        <p>{student.parentName || "Chưa cập nhật"}</p>
                        <p className="text-xs text-slate-500">
                          {student.parentPhone}
                        </p>
                      </td>
                      <td className="p-4">
                        {student.className || "Chưa xếp lớp"}
                      </td>
                      <td className="p-4">
                        <span
                          className={
                            student.is_active
                              ? "rounded-full bg-green-100 px-3 py-1 text-green-700"
                              : "rounded-full bg-red-100 px-3 py-1 text-red-700"
                          }
                        >
                          {student.is_active ? "Đang hoạt động" : "Đã khóa"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() => editStudent(student)}
                            className="rounded-lg bg-blue-50 px-3 py-2 font-medium text-blue-700 hover:bg-blue-100"
                          >
                            Sửa
                          </button>
                          <button
                            onClick={() => toggleStudentStatus(student)}
                            className={
                              student.is_active
                                ? "rounded-lg bg-amber-50 px-3 py-2 font-medium text-amber-700 hover:bg-amber-100"
                                : "rounded-lg bg-green-50 px-3 py-2 font-medium text-green-700 hover:bg-green-100"
                            }
                          >
                            {student.is_active ? "Khóa" : "Mở khóa"}
                          </button>
                          <button
                            onClick={() => deleteStudent(student)}
                            className="rounded-lg bg-red-50 px-3 py-2 font-medium text-red-700 hover:bg-red-100"
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={6} className="p-10 text-center text-slate-400">
                        {students.length === 0
                          ? "Chưa có học viên nào trong hệ thống."
                          : "Không tìm thấy học viên phù hợp."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
