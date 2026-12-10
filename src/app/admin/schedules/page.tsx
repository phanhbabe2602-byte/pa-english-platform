"use client";

import { useEffect, useState } from "react";

type Schedule = {
  id: number;
  classId: number;
  className: string;
  teacher: string;
  date: string;
  startTime: string;
  endTime: string;
  room: string;
  status: string;
  note: string;
};

type ClassItem = {
  id: number;
  name: string;
  code: string;
  teacher: string;
};

const emptyForm = {
  classId: "",
  date: "",
  startTime: "19:00",
  endTime: "20:30",
  room: "",
  status: "Sắp diễn ra",
  note: "",
};

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Tất cả");

  async function loadData() {
    try {
      const [scheduleResponse, classResponse] = await Promise.all([
        fetch("/api/admin/schedules"),
        fetch("/api/admin/classes"),
      ]);

      const scheduleData = await scheduleResponse.json();
      const classData = await classResponse.json();

      if (!scheduleResponse.ok || !scheduleData.success) {
        throw new Error(
          scheduleData.message || "Không thể tải danh sách lịch học."
        );
      }

      if (!classResponse.ok || !classData.success) {
        throw new Error(
          classData.message || "Không thể tải danh sách lớp học."
        );
      }

      setSchedules(scheduleData.schedules);
      setClasses(classData.classes);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể tải dữ liệu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function updateField(field: string, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  async function saveSchedule() {
    if (!form.classId || !form.date) {
      alert("Vui lòng chọn lớp học và ngày học.");
      return;
    }

    if (form.startTime >= form.endTime) {
      alert("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(
        editingId !== null
          ? `/api/admin/schedules/${editingId}`
          : "/api/admin/schedules",
        {
          method: editingId !== null ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            classId: Number(form.classId),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể lưu lịch học.");
      }

      await loadData();
      resetForm();
      alert(data.message || "Lưu lịch học thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Có lỗi xảy ra.");
    } finally {
      setSaving(false);
    }
  }

  function editSchedule(item: Schedule) {
    setForm({
      classId: String(item.classId),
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

  async function deleteSchedule(id: number) {
    if (!confirm("Bạn có chắc chắn muốn xóa lịch học này?")) return;

    try {
      const response = await fetch(`/api/admin/schedules/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Không thể xóa lịch học.");
      }

      await loadData();
      alert(data.message || "Xóa lịch học thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Có lỗi xảy ra.");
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
            disabled={classes.length === 0}
            className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
          >
            + Tạo lịch học
          </button>
        </div>

        {classes.length === 0 && !loading && (
          <p className="mb-5 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-700">
            Chưa có lớp học nào. Vui lòng tạo lớp trong mục Quản lý lớp học
            trước khi xếp lịch.
          </p>
        )}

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
                  <select
                    className={inputClass}
                    value={form.classId}
                    onChange={(e) => updateField("classId", e.target.value)}
                  >
                    <option value="">-- Chọn lớp học --</option>
                    {classes.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name} ({item.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Giáo viên phụ trách</label>
                  <div className={`${inputClass} min-h-[46px] bg-slate-50 text-slate-600`}>
                    {classes.find(
                      (item) => String(item.id) === form.classId
                    )?.teacher || "Chưa phân công giáo viên"}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    Giáo viên được lấy tự động từ thông tin lớp học.
                  </p>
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
                  disabled={saving}
                  className="rounded-xl border border-slate-300 px-6 py-3 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Hủy
                </button>

                <button
                  onClick={saveSchedule}
                  disabled={saving}
                  className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? "Đang lưu..." : "Lưu lịch học"}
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
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-10 text-center text-slate-400">
                      Đang tải dữ liệu...
                    </td>
                  </tr>
                ) : (
                  <>
                    {filteredSchedules.map((item) => (
                      <tr key={item.id} className="border-t">
                        <td className="p-4 font-semibold">{item.className}</td>
                        <td className="p-4">
                          {item.teacher || "Chưa phân công"}
                        </td>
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
                        <td
                          colSpan={7}
                          className="p-10 text-center text-slate-400"
                        >
                          Chưa có lịch học nào. Hãy tạo lịch học đầu tiên.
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
