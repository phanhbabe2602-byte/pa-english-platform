
"use client";

import { useEffect, useState } from "react";

type Teacher = {
  id: number;
  name: string;
  phone: string;
  email: string;
  gender: string;
  birthday: string;
  address: string;
  qualification: string;
  specialization: string;
  experience: string;
  workType: string;
  salary: string;
  status: string;
};

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  gender: "Nữ",
  birthday: "",
  address: "",
  qualification: "",
  specialization: "",
  experience: "",
  workType: "Part-time",
  salary: "",
  status: "Đang làm việc",
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_teachers");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) {
          setTeachers(data.map((t) => ({ ...emptyForm, ...t })));
        }
      }
    } catch {
      console.error("Không thể đọc dữ liệu giáo viên.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("pa_teachers", JSON.stringify(teachers));
      } catch {
        alert("Không thể lưu dữ liệu. Bộ nhớ trình duyệt có thể đã đầy.");
      }
    }
  }, [teachers, loaded]);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function saveTeacher() {
    if (!form.name.trim() || !form.phone.trim()) {
      alert("Vui lòng nhập họ tên và số điện thoại giáo viên.");
      return;
    }

    const duplicate = teachers.some(
      (teacher) =>
        teacher.phone.trim() === form.phone.trim() &&
        teacher.id !== editingId
    );

    if (duplicate) {
      alert("Số điện thoại này đã được sử dụng.");
      return;
    }

    if (editingId !== null) {
      setTeachers((current) =>
        current.map((teacher) =>
          teacher.id === editingId
            ? { ...form, id: editingId }
            : teacher
        )
      );
    } else {
      setTeachers((current) => [
        ...current,
        { ...form, id: Date.now() },
      ]);
    }

    resetForm();
  }

  function editTeacher(teacher: Teacher) {
    setForm({
      name: teacher.name,
      phone: teacher.phone,
      email: teacher.email,
      gender: teacher.gender,
      birthday: teacher.birthday,
      address: teacher.address,
      qualification: teacher.qualification,
      specialization: teacher.specialization,
      experience: teacher.experience,
      workType: teacher.workType,
      salary: teacher.salary,
      status: teacher.status,
    });
    setEditingId(teacher.id);
    setShowForm(true);
  }

  function deleteTeacher(id: number) {
    if (confirm("Bạn có chắc chắn muốn xóa giáo viên này?")) {
      setTeachers((current) =>
        current.filter((teacher) => teacher.id !== id)
      );
    }
  }

  const filteredTeachers = teachers.filter((teacher) =>
    `${teacher.name} ${teacher.phone} ${teacher.email} ${teacher.specialization}`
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
            Quản lý giáo viên
          </h1>
          <p className="mt-2 text-slate-500">
            Quản lý hồ sơ, chuyên môn, hợp đồng và thông tin lương giáo viên.
          </p>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Tổng giáo viên</p>
            <p className="mt-3 text-3xl font-bold text-blue-700">
              {teachers.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Đang làm việc</p>
            <p className="mt-3 text-3xl font-bold text-green-600">
              {teachers.filter((t) => t.status === "Đang làm việc").length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Tạm nghỉ</p>
            <p className="mt-3 text-3xl font-bold text-orange-600">
              {teachers.filter((t) => t.status === "Tạm nghỉ").length}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Danh sách giáo viên</h2>

          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Thêm giáo viên
          </button>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 md:p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveTeacher();
              }}
              className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl md:p-7"
            >
              <div className="mb-6 flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-xl font-bold">
                    {editingId !== null
                      ? "Chỉnh sửa hồ sơ giáo viên"
                      : "Thêm giáo viên mới"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Nhập thông tin cá nhân và chuyên môn giáo viên.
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

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelClass}>Họ và tên *</label>
                  <input required className={inputClass} value={form.name} onChange={(e) => updateField("name", e.target.value)} placeholder="Nhập họ và tên" />
                </div>

                <div>
                  <label className={labelClass}>Số điện thoại *</label>
                  <input required className={inputClass} value={form.phone} onChange={(e) => updateField("phone", e.target.value)} placeholder="Nhập số điện thoại" />
                </div>

                <div>
                  <label className={labelClass}>Email</label>
                  <input type="email" className={inputClass} value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="example@email.com" />
                </div>

                <div>
                  <label className={labelClass}>Giới tính</label>
                  <select className={inputClass} value={form.gender} onChange={(e) => updateField("gender", e.target.value)}>
                    <option>Nữ</option>
                    <option>Nam</option>
                    <option>Khác</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Ngày sinh</label>
                  <input type="date" className={inputClass} value={form.birthday} onChange={(e) => updateField("birthday", e.target.value)} />
                </div>

                <div>
                  <label className={labelClass}>Địa chỉ</label>
                  <input className={inputClass} value={form.address} onChange={(e) => updateField("address", e.target.value)} placeholder="Nhập địa chỉ" />
                </div>

                <div>
                  <label className={labelClass}>Trình độ chuyên môn</label>
                  <input className={inputClass} value={form.qualification} onChange={(e) => updateField("qualification", e.target.value)} placeholder="Ví dụ: Cử nhân Ngôn ngữ Anh" />
                </div>

                <div>
                  <label className={labelClass}>Chuyên môn giảng dạy</label>
                  <input className={inputClass} value={form.specialization} onChange={(e) => updateField("specialization", e.target.value)} placeholder="Ví dụ: Tiếng Anh trẻ em" />
                </div>

                <div>
                  <label className={labelClass}>Kinh nghiệm</label>
                  <input className={inputClass} value={form.experience} onChange={(e) => updateField("experience", e.target.value)} placeholder="Ví dụ: 2 năm" />
                </div>

                <div>
                  <label className={labelClass}>Hình thức làm việc</label>
                  <select className={inputClass} value={form.workType} onChange={(e) => updateField("workType", e.target.value)}>
                    <option>Part-time</option>
                    <option>Full-time</option>
                    <option>Online</option>
                    <option>Freelance</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Mức lương</label>
                  <input className={inputClass} value={form.salary} onChange={(e) => updateField("salary", e.target.value)} placeholder="Ví dụ: 150000 đồng/giờ" />
                </div>

                <div>
                  <label className={labelClass}>Trạng thái</label>
                  <select className={inputClass} value={form.status} onChange={(e) => updateField("status", e.target.value)}>
                    <option>Đang làm việc</option>
                    <option>Tạm nghỉ</option>
                    <option>Đã nghỉ việc</option>
                  </select>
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
                  Lưu giáo viên
                </button>
              </div>
            </form>
          </div>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <input
            className="mb-5 w-full rounded-xl border p-3 md:max-w-md"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên, số điện thoại, email hoặc chuyên môn..."
          />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Họ và tên</th>
                  <th className="p-4">Liên hệ</th>
                  <th className="p-4">Chuyên môn</th>
                  <th className="p-4">Trình độ</th>
                  <th className="p-4">Kinh nghiệm</th>
                  <th className="p-4">Hình thức</th>
                  <th className="p-4">Mức lương</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredTeachers.map((teacher) => (
                  <tr key={teacher.id} className="border-t">
                    <td className="p-4 font-semibold">{teacher.name}</td>
                    <td className="p-4">
                      <div>{teacher.phone}</div>
                      <div className="text-xs text-slate-500">
                        {teacher.email}
                      </div>
                    </td>
                    <td className="p-4">{teacher.specialization || "—"}</td>
                    <td className="p-4">{teacher.qualification || "—"}</td>
                    <td className="p-4">{teacher.experience || "—"}</td>
                    <td className="p-4">{teacher.workType}</td>
                    <td className="p-4">{teacher.salary || "—"}</td>
                    <td className="p-4">{teacher.status}</td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button onClick={() => editTeacher(teacher)} className="font-medium text-blue-600">
                          Sửa
                        </button>
                        <button onClick={() => deleteTeacher(teacher.id)} className="font-medium text-red-600">
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredTeachers.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-10 text-center text-slate-400">
                      Chưa có giáo viên nào. Hãy thêm hồ sơ giáo viên đầu tiên.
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
