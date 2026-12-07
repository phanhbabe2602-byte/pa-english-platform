
"use client";

import { useEffect, useState } from "react";

type Announcement = {
  id: number;
  title: string;
  content: string;
  category: string;
  target: string;
  date: string;
  status: string;
};

const emptyForm = {
  title: "",
  content: "",
  category: "Thông báo chung",
  target: "Tất cả",
  status: "Đã đăng",
};

export default function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tất cả");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_announcements");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      console.error("Không thể tải thông báo.");
    }
  }, []);

  function saveItems(data: Announcement[]) {
    try {
      localStorage.setItem("pa_announcements", JSON.stringify(data));
      setItems(data);
      return true;
    } catch {
      alert("Không thể lưu dữ liệu. Vui lòng thử lại.");
      return false;
    }
  }

  function openAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
  }

  function openEdit(item: Announcement) {
    setForm({
      title: item.title,
      content: item.content,
      category: item.category,
      target: item.target,
      status: item.status,
    });
    setEditingId(item.id);
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const now = new Date().toLocaleDateString("vi-VN");

    if (editingId !== null) {
      const updated = items.map((item) =>
        item.id === editingId ? { ...item, ...form } : item
      );
      if (saveItems(updated)) setShowForm(false);
    } else {
      const newItem: Announcement = {
        id: Date.now(),
        ...form,
        date: now,
      };
      if (saveItems([newItem, ...items])) setShowForm(false);
    }
  }

  function deleteItem(id: number) {
    if (!confirm("Bạn có chắc chắn muốn xóa thông báo này?")) return;
    saveItems(items.filter((item) => item.id !== id));
  }

  const filteredItems = items.filter((item) => {
    const matchSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.content.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "Tất cả" || item.target === filter;
    return matchSearch && matchFilter;
  });

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Trung tâm thông báo
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Quản lý và đăng thông báo của PA English
            </p>
          </div>
          <button
            onClick={openAdd}
            className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            + Tạo thông báo
          </button>
        </div>

        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Tổng thông báo</p>
            <p className="mt-1 text-2xl font-bold">{items.length}</p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Đã đăng</p>
            <p className="mt-1 text-2xl font-bold text-green-600">
              {items.filter((item) => item.status === "Đã đăng").length}
            </p>
          </div>
          <div className="rounded-xl border bg-white p-4">
            <p className="text-sm text-gray-500">Bản nháp</p>
            <p className="mt-1 text-2xl font-bold text-orange-500">
              {items.filter((item) => item.status === "Bản nháp").length}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            className={inputClass}
            placeholder="Tìm kiếm thông báo..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className={inputClass}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="Tất cả">Tất cả</option>
            <option value="Giáo viên">Giáo viên</option>
            <option value="Học viên">Học viên</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredItems.length === 0 ? (
            <div className="rounded-xl border bg-white p-10 text-center">
              <div className="text-4xl">📢</div>
              <p className="mt-3 font-medium text-gray-700">
                Chưa có thông báo nào
              </p>
              <p className="mt-1 text-sm text-gray-500">
                Nhấn Tạo thông báo để đăng nội dung đầu tiên.
              </p>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                        {item.category}
                      </span>
                      <span className="rounded-full bg-purple-50 px-3 py-1 text-xs text-purple-700">
                        {item.target}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-xs ${
                          item.status === "Đã đăng"
                            ? "bg-green-50 text-green-700"
                            : "bg-orange-50 text-orange-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      {item.title}
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                      {item.content}
                    </p>
                    <p className="mt-3 text-xs text-gray-400">
                      Ngày tạo: {item.date}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(item)}
                      className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                    >
                      Sửa
                    </button>
                    <button
                      onClick={() => deleteItem(item.id)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId !== null ? "Chỉnh sửa thông báo" : "Tạo thông báo mới"}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-2xl text-gray-400 hover:text-gray-700"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Tiêu đề thông báo *</label>
                <input
                  required
                  maxLength={150}
                  className={inputClass}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Nhập tiêu đề..."
                />
              </div>

              <div>
                <label className={labelClass}>Nội dung *</label>
                <textarea
                  required
                  rows={5}
                  className={inputClass}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="Nhập nội dung thông báo..."
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Loại thông báo</label>
                  <select
                    className={inputClass}
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                  >
                    <option>Thông báo chung</option>
                    <option>Lịch học</option>
                    <option>Học phí</option>
                    <option>Nghỉ học</option>
                    <option>Quy định</option>
                    <option>Khẩn cấp</option>
                  </select>
                </div>

                <div>
                  <label className={labelClass}>Người nhận</label>
                  <select
                    className={inputClass}
                    value={form.target}
                    onChange={(e) =>
                      setForm({ ...form, target: e.target.value })
                    }
                  >
                    <option>Tất cả</option>
                    <option>Giáo viên</option>
                    <option>Học viên</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Trạng thái</label>
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value })
                  }
                >
                  <option>Đã đăng</option>
                  <option>Bản nháp</option>
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-5 py-2.5 text-sm"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Lưu thông báo
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
