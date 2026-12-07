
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

export default function TeacherAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_announcements");
      if (saved) {
        const data = JSON.parse(saved);
        if (Array.isArray(data)) {
          setAnnouncements(data);
        }
      }
    } catch {
      setAnnouncements([]);
    }
  }, []);

  const visibleAnnouncements = announcements
    .filter(
      (item) =>
        item.status === "Đã đăng" &&
        (item.target === "Tất cả" || item.target === "Giáo viên")
    )
    .sort((a, b) => b.id - a.id);

  return (
    <main className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <a
          href="/teacher"
          className="mb-6 inline-block text-sm font-medium text-blue-600 hover:underline"
        >
          ← Quay lại trang Giáo viên
        </a>

        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
            PA English Platform
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Thông báo
          </h1>
          <p className="mt-2 text-slate-500">
            Cập nhật thông tin và thông báo từ trung tâm.
          </p>
        </div>

        <div className="mb-6 rounded-2xl bg-blue-600 p-6 text-white shadow-sm">
          <p className="text-sm text-blue-100">Thông báo dành cho giáo viên</p>
          <p className="mt-2 text-3xl font-bold">
            {visibleAnnouncements.length}
          </p>
          <p className="mt-1 text-sm text-blue-100">
            thông báo đang được hiển thị
          </p>
        </div>

        {visibleAnnouncements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <div className="text-5xl">📢</div>
            <h2 className="mt-4 text-lg font-semibold text-slate-800">
              Chưa có thông báo
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Các thông báo mới từ trung tâm sẽ xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleAnnouncements.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {item.category}
                  </span>
                  <span className="text-sm text-slate-400">
                    {item.date}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-slate-900">
                  {item.title}
                </h2>

                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
                  {item.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
