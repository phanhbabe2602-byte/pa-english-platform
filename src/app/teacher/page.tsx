
"use client";

import { useEffect, useState } from "react";

type ClassItem = {
  id: number;
  name: string;
  code: string;
  teacher: string;
  status: string;
};

type Schedule = {
  id: number;
  date: string;
  status: string;
  className: string;
  teacher: string;
  startTime: string;
};

type Lesson = {
  id: number;
  title: string;
  status: string;
};

type Announcement = {
  id: number;
  title: string;
  content: string;
  target: string;
  status: string;
  date: string;
};

const menu = [
  { name: "Tổng quan", icon: "📊", path: "/teacher" },
  { name: "Lớp học", icon: "🏫", path: "/teacher/classes" },
  { name: "Lịch dạy", icon: "📅", path: "/teacher/schedule" },
  { name: "Bài giảng", icon: "📚", path: "/teacher/lessons" },
  { name: "Bài tập", icon: "📝", path: "/teacher/homework" },
  { name: "Báo cáo", icon: "📈", path: "/teacher/reports" },
  { name: "Lương", icon: "💳", path: "/teacher/salary" },
  { name: "Hồ sơ cá nhân", icon: "👤", path: "/teacher/profile" },
  { name: "Tài khoản & Bảo mật", icon: "🔐", path: "/teacher/security" },
  { name: "Trợ lý AI", icon: "🤖", path: "/teacher/ai" },
  { name: "Thông báo", icon: "📢", path: "/teacher/announcements" },
];

export default function TeacherPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [teacherName, setTeacherName] = useState("");
  const [today, setToday] = useState("");

  useEffect(() => {
    const currentDate = new Date();
    const date = [
      currentDate.getFullYear(),
      String(currentDate.getMonth() + 1).padStart(2, "0"),
      String(currentDate.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(date);

    try {
      const savedName = localStorage.getItem("pa_teacher_name");
      if (savedName) setTeacherName(savedName);

      const savedClasses = localStorage.getItem("pa_classes");
      const savedSchedules = localStorage.getItem("pa_schedules");
      const savedAnnouncements = localStorage.getItem("pa_announcements");

      fetch("/api/lessons", { cache: "no-store" })
        .then((response) => response.json())
        .then((data) => {
          if (data.success && Array.isArray(data.lessons)) {
            setLessons(data.lessons);
          }
        })
        .catch((error) => {
          console.error("Không thể tải danh sách bài giảng:", error);
        });

      if (savedClasses) {
        const data = JSON.parse(savedClasses);
        if (Array.isArray(data)) setClasses(data);
      }

      if (savedSchedules) {
        const data = JSON.parse(savedSchedules);
        if (Array.isArray(data)) setSchedules(data);
      }

      if (savedAnnouncements) {
        const data = JSON.parse(savedAnnouncements);
        if (Array.isArray(data)) setAnnouncements(data);
      }
    } catch {
      console.error("Không thể đọc dữ liệu giáo viên.");
    }
  }, []);

  const myClasses = classes.filter(
    (item) => !teacherName || item.teacher === teacherName
  );

  const mySchedules = schedules.filter(
    (item) => !teacherName || item.teacher === teacherName
  );

  const todaySchedules = mySchedules
    .filter((item) => item.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const visibleAnnouncements = announcements
    .filter(
      (item) =>
        item.status === "Đã đăng" &&
        (item.target === "Tất cả" || item.target === "Giáo viên")
    )
    .sort((a, b) => b.id - a.id)
    .slice(0, 3);

  const stats = [
    {
      label: "Lớp được phân công",
      value: myClasses.length,
      icon: "🏫",
      color: "bg-blue-50 text-blue-700",
      path: "/teacher/classes",
    },
    {
      label: "Lịch dạy hôm nay",
      value: todaySchedules.length,
      icon: "📅",
      color: "bg-purple-50 text-purple-700",
      path: "/teacher/schedule",
    },
    {
      label: "Bài giảng",
      value: lessons.length,
      icon: "📚",
      color: "bg-green-50 text-green-700",
      path: "/teacher/lessons",
    },
    {
      label: "Thông báo mới",
      value: visibleAnnouncements.length,
      icon: "📢",
      color: "bg-orange-50 text-orange-700",
      path: "/teacher/announcements",
    },
  ];

  return (
    <main className="flex min-h-screen bg-slate-100 text-slate-800">
      <aside className="hidden w-64 shrink-0 bg-slate-950 p-5 text-white md:block">
        <h1 className="text-xl font-bold">PA English</h1>
        <p className="mb-9 mt-1 text-xs text-slate-400">
          TEACHER PORTAL
        </p>

        <nav className="space-y-2">
          {menu.map((item) => (
            <a
              key={item.name}
              href={item.path}
              className={`block rounded-xl px-4 py-3 text-sm transition ${
                item.name === "Tổng quan"
                  ? "bg-blue-600 text-white"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </a>
          ))}
        </nav>

        <a
          href="/"
          className="mt-10 block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
        >
          ← Về trang chủ
        </a>
      </aside>

      <section className="min-w-0 flex-1 p-5 md:p-9">
        <header className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              PA English Platform / Teacher Portal
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Tổng quan giảng dạy
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Chào mừng {teacherName || "Giáo viên"} đến với khu vực giảng dạy.
            </p>
          </div>

          <div className="rounded-xl border bg-white px-4 py-3 text-sm shadow-sm">
            👩‍🏫 Giáo viên
          </div>
        </header>

        <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((item) => (
            <a
              key={item.label}
              href={item.path}
              className="rounded-2xl border bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm text-slate-500">{item.label}</p>
                <span className="text-2xl">{item.icon}</span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
              <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium ${item.color}`}>
                Xem chi tiết →
              </span>
            </a>
          ))}
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold">📅 Lịch dạy hôm nay</h3>
            <p className="mt-1 text-sm text-slate-500">
              Các buổi học được phân công cho bạn.
            </p>

            {todaySchedules.length === 0 ? (
              <p className="mt-6 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                Hôm nay chưa có lịch dạy.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {todaySchedules.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-100 p-4"
                  >
                    <div className="flex flex-wrap justify-between gap-2">
                      <p className="font-semibold">{item.className}</p>
                      <span className="text-sm font-medium text-blue-700">
                        {item.startTime}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-500">
                      Trạng thái: {item.status}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <a
              href="/teacher/schedule"
              className="mt-5 inline-block text-sm font-semibold text-blue-700 hover:underline"
            >
              Xem toàn bộ lịch dạy →
            </a>
          </div>

          <div className="rounded-2xl border bg-white p-6 shadow-sm">
            <h3 className="text-lg font-bold">📢 Thông báo từ trung tâm</h3>
            <p className="mt-1 text-sm text-slate-500">
              Những thông tin mới dành cho giáo viên.
            </p>

            {visibleAnnouncements.length === 0 ? (
              <p className="mt-6 rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
                Chưa có thông báo mới.
              </p>
            ) : (
              <div className="mt-5 space-y-3">
                {visibleAnnouncements.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl border p-4"
                  >
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-2 line-clamp-2 whitespace-pre-wrap text-sm text-slate-500">
                      {item.content}
                    </p>
                    <p className="mt-2 text-xs text-slate-400">
                      {item.date}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <a
              href="/teacher/announcements"
              className="mt-5 inline-block text-sm font-semibold text-blue-700 hover:underline"
            >
              Xem tất cả thông báo →
            </a>
          </div>
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold">Truy cập nhanh</h3>
          <p className="mt-1 text-sm text-slate-500">
            Các chức năng phục vụ công việc giảng dạy.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {menu.slice(1).map((item) => (
              <a
                key={item.name}
                href={item.path}
                className="rounded-xl border p-4 font-medium transition hover:border-blue-400 hover:bg-blue-50"
              >
                <span className="mr-2">{item.icon}</span>
                {item.name}
                <span className="float-right text-slate-400">→</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
