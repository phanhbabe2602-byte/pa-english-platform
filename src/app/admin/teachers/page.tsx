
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

type RegisteredTeacher = {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
  qualification: string | null;
  experience: string | null;
  specialty: string | null;
  gender: string;
  birthday: string;
  address: string;
  work_type: string;
  salary: string;
  employment_status: string;
  is_active: boolean;
  approval_status: "pending" | "approved" | "rejected";
  created_at: string;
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
  password: "",
};

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [registeredTeachers, setRegisteredTeachers] = useState<RegisteredTeacher[]>([]);
  const [registrationLoading, setRegistrationLoading] = useState(true);
  const [registrationError, setRegistrationError] = useState("");
  const [updatingTeacherId, setUpdatingTeacherId] = useState<number | null>(null);

  async function loadRegisteredTeachers() {
    setRegistrationLoading(true);
    setRegistrationError("");

    try {
      const response = await fetch("/api/admin/teachers");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải hồ sơ đăng ký.");
      }

      setRegisteredTeachers(data.teachers || []);
    } catch (error) {
      setRegistrationError(
        error instanceof Error ? error.message : "Đã xảy ra lỗi khi tải dữ liệu."
      );
    } finally {
      setRegistrationLoading(false);
    }
  }

  async function updateTeacherApproval(
    id: number,
    status: "approved" | "rejected"
  ) {
    const action = status === "approved" ? "duyệt" : "từ chối";

    if (!window.confirm(`Bạn có chắc chắn muốn ${action} hồ sơ giáo viên này?`)) {
      return;
    }

    setUpdatingTeacherId(id);

    try {
      const response = await fetch(`/api/admin/teachers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Không thể ${action} hồ sơ.`);
      }

      alert(data.message || `Đã ${action} hồ sơ giáo viên.`);
      await loadTeachers();
      await loadRegisteredTeachers();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Đã xảy ra lỗi.");
    } finally {
      setUpdatingTeacherId(null);
    }
  }

  useEffect(() => {
    loadRegisteredTeachers();
  }, []);

  async function loadTeachers() {
    setLoaded(false);

    try {
      const response = await fetch("/api/admin/teachers");
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể tải danh sách giáo viên.");
      }

      setTeachers(
        (data.teachers || [])
          .filter((teacher: RegisteredTeacher) =>
            teacher.approval_status === "approved" && teacher.is_active
          )
          .map((teacher: RegisteredTeacher) => ({
            id: teacher.id,
            name: teacher.full_name,
            phone: teacher.phone || "",
            email: teacher.email,
            gender: teacher.gender || "Nữ",
            birthday: teacher.birthday || "",
            address: teacher.address || "",
            qualification: teacher.qualification || "",
            specialization: teacher.specialty || "",
            experience: teacher.experience || "",
            workType: teacher.work_type || "Part-time",
            salary: teacher.salary || "",
            status: teacher.employment_status || "Đang làm việc",
          }))
      );
    } catch (error) {
      console.error("Không thể tải danh sách giáo viên:", error);
      alert(error instanceof Error ? error.message : "Lỗi tải dữ liệu giáo viên.");
    } finally {
      setLoaded(true);
    }
  }

  useEffect(() => {
    loadTeachers();
  }, []);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function saveTeacher() {
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      alert("Vui lòng nhập họ tên, số điện thoại và email giáo viên.");
      return;
    }

    if (editingId === null && form.password.length < 8) {
      alert("Mật khẩu phải có ít nhất 8 ký tự.");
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

    const payload = {
      full_name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      gender: form.gender,
      birthday: form.birthday,
      address: form.address,
      qualification: form.qualification,
      experience: form.experience,
      specialty: form.specialization,
      work_type: form.workType,
      salary: form.salary,
      employment_status: form.status,
      ...(editingId === null ? { password: form.password } : {}),
    };

    try {
      const response = await fetch(
        editingId === null
          ? "/api/admin/teachers"
          : `/api/admin/teachers/${editingId}`,
        {
          method: editingId === null ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể lưu hồ sơ giáo viên.");
      }

      alert(data.message || "Đã lưu hồ sơ giáo viên.");
      resetForm();
      await loadTeachers();
      await loadRegisteredTeachers();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Đã xảy ra lỗi khi lưu.");
    }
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
      password: "",
    });
    setEditingId(teacher.id);
    setShowForm(true);
  }

  async function deleteTeacher(id: number) {
    if (!confirm("Bạn có chắc chắn muốn ngừng hoạt động giáo viên này?")) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/teachers/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "deactivate" }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể ngừng hoạt động giáo viên.");
      }

      alert(data.message || "Đã ngừng hoạt động giáo viên.");
      await loadTeachers();
      await loadRegisteredTeachers();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Đã xảy ra lỗi.");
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

        <section className="mb-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Hồ sơ đăng ký trực tuyến</h2>
              <p className="mt-1 text-sm text-gray-500">
                Xem xét và phê duyệt tài khoản giáo viên tự đăng ký.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-800">
                Chờ duyệt: {registeredTeachers.filter((t) => t.approval_status === "pending").length}
              </span>
              <button
                type="button"
                onClick={loadRegisteredTeachers}
                disabled={registrationLoading}
                className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                {registrationLoading ? "Đang tải..." : "Làm mới"}
              </button>
            </div>
          </div>

          {registrationError && (
            <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {registrationError}
            </p>
          )}

          {registrationLoading ? (
            <p className="py-8 text-center text-gray-500">Đang tải hồ sơ đăng ký...</p>
          ) : registeredTeachers.length === 0 ? (
            <p className="py-8 text-center text-gray-500">Chưa có hồ sơ giáo viên đăng ký trực tuyến.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="p-3">Giáo viên</th>
                    <th className="p-3">Thông tin</th>
                    <th className="p-3">Trình độ / Kinh nghiệm</th>
                    <th className="p-3">Chuyên môn</th>
                    <th className="p-3">Trạng thái</th>
                    <th className="p-3">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {registeredTeachers.map((teacher) => (
                    <tr key={teacher.id} className="align-top">
                      <td className="p-3">
                        <p className="font-semibold text-gray-900">{teacher.full_name}</p>
                        <p className="mt-1 text-xs text-gray-500">
                          {new Date(teacher.created_at).toLocaleDateString("vi-VN")}
                        </p>
                      </td>
                      <td className="p-3">
                        <p>{teacher.email}</p>
                        <p className="mt-1 text-gray-500">{teacher.phone || "Chưa có số điện thoại"}</p>
                      </td>
                      <td className="p-3">
                        <p>{teacher.qualification || "Chưa cập nhật trình độ"}</p>
                        <p className="mt-1 text-gray-500">{teacher.experience || "Chưa cập nhật kinh nghiệm"}</p>
                      </td>
                      <td className="p-3">{teacher.specialty || "Chưa cập nhật"}</td>
                      <td className="p-3">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          teacher.approval_status === "approved"
                            ? "bg-green-100 text-green-700"
                            : teacher.approval_status === "rejected"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}>
                          {teacher.approval_status === "approved"
                            ? "Đã duyệt"
                            : teacher.approval_status === "rejected"
                              ? "Đã từ chối"
                              : "Chờ duyệt"}
                        </span>
                      </td>
                      <td className="p-3">
                        {teacher.approval_status === "pending" ? (
                          <div className="flex flex-col gap-2">
                            <button
                              type="button"
                              onClick={() => updateTeacherApproval(teacher.id, "approved")}
                              disabled={updatingTeacherId === teacher.id}
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {updatingTeacherId === teacher.id ? "Đang xử lý..." : "Duyệt"}
                            </button>
                            <button
                              type="button"
                              onClick={() => updateTeacherApproval(teacher.id, "rejected")}
                              disabled={updatingTeacherId === teacher.id}
                              className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                            >
                              Từ chối
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">Không có thao tác</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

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
                  <label className={labelClass}>Email *</label>
                  <input type="email" required className={inputClass} value={form.email} onChange={(e) => updateField("email", e.target.value)} placeholder="example@email.com" />
                </div>

                {editingId === null && (
                  <div>
                    <label className={labelClass}>Mật khẩu đăng nhập *</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete="new-password"
                      className={inputClass}
                      value={form.password}
                      onChange={(e) => updateField("password", e.target.value)}
                      placeholder="Ít nhất 8 ký tự"
                    />
                  </div>
                )}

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
                {!loaded && (
                  <tr>
                    <td colSpan={9} className="p-10 text-center text-slate-400">
                      Đang tải danh sách giáo viên...
                    </td>
                  </tr>
                )}

                {loaded && filteredTeachers.map((teacher) => (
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
                          Ngừng hoạt động
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {loaded && filteredTeachers.length === 0 && (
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
