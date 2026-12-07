
"use client";

import { useEffect, useState } from "react";
type RegisteredStudent = {
  id: number;
  name: string;
  email: string;
  phone: string;
  is_active: boolean;
  created_at: string;
};
type Student = {
  id: number;
  name: string;
  phone: string;
  level: string;
  status: string;
  birthday: string;
  gender: string;
  address: string;
  parentName: string;
  parentPhone: string;
  relationship: string;
  className: string;
  enrollmentDate: string;
};

const emptyForm = {
  name: "",
  phone: "",
  level: "Beginner",
  status: "Đang học",
  birthday: "",
  gender: "",
  address: "",
  parentName: "",
  parentPhone: "",
  relationship: "Mẹ",
  className: "",
  enrollmentDate: "",
};

export default function StudentsPage() {
      async function loadRegisteredStudents() {
    try {
      setAccountsLoading(true);

      const response = await fetch("/api/admin/students", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải danh sách học viên.");
      }

      setRegisteredStudents(data.students);
    } catch (error) {
      console.error("Load registered students error:", error);
      alert("Không thể tải tài khoản học viên từ hệ thống.");
    } finally {
      setAccountsLoading(false);
    }
  }
    async function toggleStudentStatus(student: RegisteredStudent) {
    const nextStatus = !student.is_active;
    const action = nextStatus ? "mở khóa" : "khóa";

    const confirmed = window.confirm(
      `Em có chắc chắn muốn ${action} tài khoản ${student.name}?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/admin/students/${student.id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            is_active: nextStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể cập nhật tài khoản.");
      }

      setRegisteredStudents((previous) =>
        previous.map((item) =>
          item.id === student.id
            ? { ...item, is_active: nextStatus }
            : item
        )
      );

      alert(data.message);
    } catch (error) {
      console.error("Toggle student status error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi cập nhật tài khoản."
      );
    }
  }

  async function deleteRegisteredStudent(student: RegisteredStudent) {
    const confirmed = window.confirm(
      `CẢNH BÁO: Bạn có chắc chắn muốn xóa tài khoản "${student.name}" (${student.email}) không?\n\nTài khoản đăng nhập và hồ sơ học viên liên kết sẽ bị xóa vĩnh viễn. Thao tác này không thể hoàn tác.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `/api/admin/students/${student.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể xóa tài khoản.");
      }

      setRegisteredStudents((previous) =>
        previous.filter((item) => item.id !== student.id)
      );

      alert(data.message);
    } catch (error) {
      console.error("Delete student error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Có lỗi xảy ra khi xóa tài khoản."
      );
    }
  }


  const [students, setStudents] = useState<Student[]>([]);
  const [registeredStudents, setRegisteredStudents] = useState<RegisteredStudent[]>([]);
const [accountsLoading, setAccountsLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);

    useEffect(() => {
    loadRegisteredStudents();
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_students");

      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) {
          setStudents(
            data.map((s) => ({
              ...emptyForm,
              ...s,
              id: Number(s.id),
            }))
          );
        }
      }
    } catch {
      console.error("Không thể đọc dữ liệu học viên.");
    }

    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("pa_students", JSON.stringify(students));
      } catch {
        alert("Không thể lưu dữ liệu. Bộ nhớ trình duyệt có thể đã đầy.");
      }
    }
  }, [students, loaded]);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function saveStudent() {
    if (!form.name.trim() || !form.phone.trim()) {
      alert("Vui lòng nhập họ tên và số điện thoại học viên.");
      return;
    }

    if (editingId !== null) {
      setStudents((current) =>
        current.map((s) =>
          s.id === editingId ? { ...form, id: editingId } : s
        )
      );
    } else {
      setStudents((current) => [
        ...current,
        { ...form, id: Date.now() },
      ]);
    }

    resetForm();
  }

  function editStudent(student: Student) {
    setForm({
      name: student.name,
      phone: student.phone,
      level: student.level,
      status: student.status,
      birthday: student.birthday,
      gender: student.gender,
      address: student.address,
      parentName: student.parentName,
      parentPhone: student.parentPhone,
      relationship: student.relationship,
      className: student.className,
      enrollmentDate: student.enrollmentDate,
    });

    setEditingId(student.id);
    setShowForm(true);
  }

  function deleteStudent(id: number) {
    if (confirm("Bạn có chắc chắn muốn xóa học viên này?")) {
      setStudents((current) => current.filter((s) => s.id !== id));
    }
  }

  const filteredStudents = students.filter((s) =>
    `${s.name} ${s.phone} ${s.parentName} ${s.parentPhone}`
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
            Quản lý hồ sơ cá nhân, phụ huynh và quá trình học tập.
          </p>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
  {[
    {
      title: "Tổng học viên",
      value: registeredStudents.length,
    },
    {
      title: "Đang hoạt động",
      value: registeredStudents.filter((s) => s.is_active).length,
    },
    {
      title: "Đã khóa",
      value: registeredStudents.filter((s) => !s.is_active).length,
    },
  ].map((item) => (
    <div
      key={item.title}
      className="rounded-2xl border bg-white p-6 shadow-sm"
    >
      <p className="text-sm text-slate-500">{item.title}</p>
      <p className="mt-3 text-3xl font-bold text-blue-700">
        {accountsLoading ? "..." : item.value}
      </p>
    </div>
  ))}
</div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
  <h2 className="text-xl font-bold">Danh sách học viên</h2>
  <p className="mt-1 text-sm text-slate-500">
    Tổng số: {students.length} hồ sơ
    {" · "}
    Đang hiển thị: {filteredStudents.length} học viên
  </p>
</div>
          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Thêm học viên
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveStudent();
              }}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:p-7"
            >
              <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingId !== null
                      ? "Chỉnh sửa hồ sơ học viên"
                      : "Tạo hồ sơ học viên mới"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Điền thông tin học viên và phụ huynh.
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
                1. Thông tin cá nhân
              </h3>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelClass}>Họ và tên *</label>
                  <input required className={inputClass} value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Nhập họ tên" />
                </div>

                <div>
                  <label className={labelClass}>Số điện thoại *</label>
                  <input required className={inputClass} value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="Số điện thoại" />
                </div>

                <div>
                  <label className={labelClass}>Ngày sinh</label>
                  <input type="date" className={inputClass} value={form.birthday} onChange={(e) => updateField("birthday", e.target.value)} />
                </div>

                <div>
                  <label className={labelClass}>Giới tính</label>
                  <select className={inputClass} value={form.gender} onChange={(e) => updateField("gender", e.target.value)}>
                    <option value="">Chọn giới tính</option>
                    <option>Nam</option>
                    <option>Nữ</option>
                    <option>Khác</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Địa chỉ</label>
                  <input className={inputClass} value={form.address} onChange={(e) => updateField("address", e.target.value)} placeholder="Địa chỉ học viên" />
                </div>

                <div>
                  <label className={labelClass}>Ngày nhập học</label>
                  <input type="date" className={inputClass} value={form.enrollmentDate} onChange={(e) => updateField("enrollmentDate", e.target.value)} />
                </div>
              </div>

              <div className="mb-4 mt-8 border-t pt-6">
                <h3 className="mb-4 font-semibold text-blue-700">
                  2. Thông tin phụ huynh
                </h3>
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className={labelClass}>Họ tên phụ huynh</label>
                    <input className={inputClass} value={form.parentName} onChange={(e) => updateField("parentName", e.target.value)} placeholder="Họ tên phụ huynh" />
                  </div>

                  <div>
                    <label className={labelClass}>Số điện thoại phụ huynh</label>
                    <input className={inputClass} value={form.parentPhone} onChange={(e) => updateField("parentPhone", e.target.value)} placeholder="Số điện thoại" />
                  </div>

                  <div>
                    <label className={labelClass}>Mối quan hệ</label>
                    <select className={inputClass} value={form.relationship} onChange={(e) => updateField("relationship", e.target.value)}>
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
                    <select className={inputClass} value={form.level} onChange={(e) => updateField("level", e.target.value)}>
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
                    <input className={inputClass} value={form.className} onChange={(e) => updateField("className", e.target.value)} placeholder="Ví dụ: Starters 1" />
                  </div>

                  <div>
                    <label className={labelClass}>Trạng thái</label>
                    <select className={inputClass} value={form.status} onChange={(e) => updateField("status", e.target.value)}>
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
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Lưu hồ sơ
                </button>
              </div>
            </form>
          </div>
        )}

<section className="mb-6 rounded-2xl border bg-white p-6 shadow-sm">
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
    <div>
      <div>
  <h2 className="text-xl font-bold text-slate-900">
    Tài khoản học viên đã đăng ký
  </h2>
  <p className="mt-1 text-sm text-slate-500">
    Tổng số: {registeredStudents.length} tài khoản
  </p>
</div>
      <p className="mt-1 text-sm text-slate-500">
        Danh sách tài khoản được đăng ký trên PA English Platform.
      </p>
    </div>

    <button
      onClick={loadRegisteredStudents}
      className="rounded-xl border border-blue-200 px-4 py-2 font-medium text-blue-700 hover:bg-blue-50"
    >
      ↻ Làm mới
    </button>
  </div>

  {accountsLoading ? (
    <p className="py-8 text-center text-slate-500">
      Đang tải danh sách tài khoản...
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[650px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="p-4">Họ và tên</th>
            <th className="p-4">Email</th>
            <th className="p-4">Số điện thoại</th>
            <th className="p-4">Thao tác</th>
            <th className="p-4">Trạng thái tài khoản</th>
          </tr>
        </thead>

        <tbody>
          {registeredStudents.map((student) => (
            <tr key={student.id} className="border-t">
              <td className="p-4 font-semibold">
                {student.name}
              </td>
              <td className="p-4">{student.email}</td>
              <td className="p-4">
                {student.phone || "Chưa cập nhật"}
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
                <button
                  onClick={() => toggleStudentStatus(student)}
                  className={
                    student.is_active
                      ? "rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
                      : "rounded-lg bg-green-50 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-100"
                  }
                >
                  {student.is_active ? "Khóa tài khoản" : "Mở khóa"}
                </button>
                <button
  onClick={() => deleteRegisteredStudent(student)}
  className="ml-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
>
  Xóa
</button>
              </td>
            </tr>
          ))}

          {registeredStudents.length === 0 && (
            <tr>
              <td colSpan={5} className="p-8 text-center text-slate-400">
                Chưa có tài khoản học viên đăng ký.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )}
</section>
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5">
            <input
              className="w-full rounded-xl border p-3 md:max-w-md"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm tên, số điện thoại hoặc phụ huynh..."
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Học viên</th>
                  <th className="p-4">Liên hệ</th>
                  <th className="p-4">Phụ huynh</th>
                  <th className="p-4">Lớp học</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="border-t">
                    <td className="p-4">
                      <p className="font-semibold">{s.name}</p>
                      <p className="mt-1 text-xs text-slate-500">{s.level}</p>
                    </td>
                    <td className="p-4">{s.phone}</td>
                    <td className="p-4">
                      <p>{s.parentName || "Chưa cập nhật"}</p>
                      <p className="text-xs text-slate-500">{s.parentPhone}</p>
                    </td>
                    <td className="p-4">{s.className || "Chưa xếp lớp"}</td>
                    <td className="p-4">{s.status}</td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button onClick={() => editStudent(s)} className="font-medium text-blue-600">Sửa</button>
                        <button onClick={() => deleteStudent(s.id)} className="font-medium text-red-600">Xóa</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-slate-400">
                      Chưa có học viên phù hợp.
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
