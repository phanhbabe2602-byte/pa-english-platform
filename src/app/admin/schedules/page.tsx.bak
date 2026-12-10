
"use client";

import { useEffect, useState } from "react";

type Schedule = {
  id: number;
  className: string;
  teacher: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  status: string;
  note: string;
};

const emptyForm = {
  className: "",
  teacher: "",
  date: "",
  startTime: "19:00",
  endTime: "20:30",
  room: "",
  status: "Sắp diễn ra",
  note: "",
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tất cả");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_schedules");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) setSchedules(data);
      }
    } catch {
      console.error("Không thể đọc dữ liệu lịch học.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem("pa_schedules", JSON.stringify(schedules));
      } catch {
        alert("Không thể lưu dữ liệu lịch học.");
      }
    }
  }, [schedules, loaded]);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function saveSchedule() {
    if (!form.className.trim() || !form.teacher.trim() || !form.date) {
      alert("Vui lòng nhập lớp học, giáo viên và ngày học.");
      return;
    }

    if (form.startTime >= form.endTime) {
      alert("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }

    if (editingId !== null) {
      setSchedules((current) =>
        current.map((item) =>
          item.id === editingId
            ? {
                ...form,
                className: form.className.trim(),
                teacher: form.teacher.trim(),
                id: editingId,
              }
            : item
        )
      );
    } else {
      setSchedules((current) => [
        ...current,
        {
          ...form,
          className: form.className.trim(),
          teacher: form.teacher.trim(),
          id: Date.now(),
        },
      ]);
    }

    resetForm();
  }

  function editSchedule(item: Schedule) {
    setForm({
      className: item.className,
      teacher: item.teacher,
      date: item.date,
      startTime: item.startTime,
      endTime: item.endTime,
      room: item.room,
      status: item.status,
      note: item.note,
    });
    setEditingId(item.id);
    setShowForm(true);
  }

  function deleteSchedule(id: number) {
    if (confirm("Bạn có chắc chắn muốn xóa lịch học này?")) {
      setSchedules((current) => current.filter((item) => item.id !== id));
    }
  }

  const filteredSchedules = schedules.filter((item) => {
    const keyword =
      `${item.className} ${item.teacher} ${item.room}`.toLowerCase();

    const matchesSearch = keyword.includes(search.toLowerCase());
    const matchesStatus =
      filterStatus === "Tất cả" || item.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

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
            Quản lý lịch học
          </h1>
          <p className="mt-2 text-slate-500">
            Sắp xếp lịch học, phân công giáo viên và theo dõi các buổi học.
          </p>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Tổng buổi học</p>
            <p className="mt-3 text-3xl font-bold text-blue-700">
              {schedules.length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Sắp diễn ra</p>
            <p className="mt-3 text-3xl font-bold text-orange-600">
              {schedules.filter((s) => s.status === "Sắp diễn ra").length}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Đã hoàn thành</p>
            <p className="mt-3 text-3xl font-bold text-green-600">
              {schedules.filter((s) => s.status === "Đã hoàn thành").length}
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-xl font-bold">Danh sách lịch học</h2>

          <button
            onClick={() => {
              setForm(emptyForm);
              setEditingId(null);
              setShowForm(true);
            }}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            + Tạo lịch học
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
              aria-labelledby="schedule-form-title"
              className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2
                    id="schedule-form-title"
                    className="text-xl font-bold text-slate-900"
                  >
                    {editingId !== null
                      ? "Chỉnh sửa lịch học"
                      : "Tạo lịch học mới"}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Điền thông tin buổi học bên dưới.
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
                    value={form.className}
                    onChange={(e) => updateField("className", e.target.value)}
                    placeholder="Ví dụ: Starters 1"
                  />
                </div>

                <div>
                  <label className={labelClass}>Giáo viên phụ trách *</label>
                  <input
                    className={inputClass}
                    value={form.teacher}
                    onChange={(e) => updateField("teacher", e.target.value)}
                    placeholder="Nhập tên giáo viên"
                  />
                </div>

                <div>
                  <label className={labelClass}>Ngày học *</label>
                  <input
                    type="date"
                    className={inputClass}
                    value={form.date}
                    onChange={(e) => updateField("date", e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Giờ bắt đầu</label>
                  <input
                    type="time"
                    className={inputClass}
                    value={form.startTime}
                    onChange={(e) => updateField("startTime", e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Giờ kết thúc</label>
                  <input
                    type="time"
                    className={inputClass}
                    value={form.endTime}
                    onChange={(e) => updateField("endTime", e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Phòng học / Link lớp</label>
                  <input
                    className={inputClass}
                    value={form.room}
                    onChange={(e) => updateField("room", e.target.value)}
                    placeholder="Phòng 01 hoặc link Zoom"
                  />
                </div>

                <div>
                  <label className={labelClass}>Trạng thái</label>
                  <select
                    className={inputClass}
                    value={form.status}
                    onChange={(e) => updateField("status", e.target.value)}
                  >
                    <option>Sắp diễn ra</option>
                    <option>Đã hoàn thành</option>
                    <option>Đã hủy</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className={labelClass}>Ghi chú</label>
                  <textarea
                    className={inputClass}
                    rows={3}
                    value={form.note}
                    onChange={(e) => updateField("note", e.target.value)}
                    placeholder="Nội dung ghi chú..."
                  />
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
                  onClick={saveSchedule}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
                >
                  Lưu lịch học
                </button>
              </div>
            </section>
          </div>
        )}

        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="mb-5 grid gap-3 md:grid-cols-2">
            <input
              className="w-full rounded-xl border p-3"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm lớp học, giáo viên hoặc phòng học..."
            />

            <select
              className="w-full rounded-xl border p-3"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option>Tất cả</option>
              <option>Sắp diễn ra</option>
              <option>Đã hoàn thành</option>
              <option>Đã hủy</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-500">
                <tr>
                  <th className="p-4">Lớp học</th>
                  <th className="p-4">Giáo viên</th>
                  <th className="p-4">Ngày học</th>
                  <th className="p-4">Thời gian</th>
                  <th className="p-4">Phòng / Link</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>

              <tbody>
                {filteredSchedules.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="p-4 font-semibold">{item.className}</td>
                    <td className="p-4">{item.teacher}</td>
                    <td className="p-4">{item.date}</td>
                    <td className="p-4">
                      {item.startTime} - {item.endTime}
                    </td>
                    <td className="p-4">{item.room || "—"}</td>
                    <td className="p-4">{item.status}</td>
                    <td className="p-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => editSchedule(item)}
                          className="font-medium text-blue-600"
                        >
                          Sửa
                        </button>
                        <button
                          onClick={() => deleteSchedule(item.id)}
                          className="font-medium text-red-600"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredSchedules.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-400">
                      Chưa có lịch học nào. Hãy tạo lịch học đầu tiên.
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
