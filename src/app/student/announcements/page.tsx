
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Announcement = {
  id: number;
  title: string;
  content: string;
  category: string;
  target: string;
  date: string;
  status: string;
};

export default function StudentAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [filter, setFilter] = useState("Tất cả");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pa_announcements");
      if (saved) {
        const data: Announcement[] = JSON.parse(saved);
        setAnnouncements(
          data
            .filter(
              (item) =>
                item.status === "Đã đăng" &&
                (item.target === "Tất cả" ||
                  item.target === "Học viên")
            )
            .sort((a, b) => b.id - a.id)
        );
      }
    } catch (error) {
      console.error("Không thể tải thông báo:", error);
    }
  }, []);

  const categories = [
    "Tất cả",
    "Thông báo chung",
    "Lịch học",
    "Học phí",
    "Nghỉ học",
    "Quy định",
    "Khẩn cấp",
  ];

  const filtered = announcements.filter(
    (item) => filter === "Tất cả" || item.category === filter
  );

  return (
    <main className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/student"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Quay lại trang Học viên
        </Link>

        <div className="mt-6 rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-7 text-white shadow">
          <div className="text-4xl">📢</div>
          <h1 className="mt-3 text-2xl font-bold">
            Thông báo từ trung tâm
          </h1>
          <p className="mt-2 text-blue-100">
            Cập nhật lịch học, học phí và những thông tin quan trọng.
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                filter === category
                  ? "bg-blue-600 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <div className="text-4xl">📭</div>
              <h2 className="mt-3 font-semibold text-slate-700">
                Chưa có thông báo
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Các thông báo mới từ trung tâm sẽ xuất hiện tại đây.
              </p>
            </div>
          ) : (
            filtered.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {item.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    {item.date || ""}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-bold text-slate-800">
                  {item.title}
                </h2>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                  {item.content}
                </p>
              </article>
            ))
          )}
        </div>
      </div>
    </main>
  );
}
