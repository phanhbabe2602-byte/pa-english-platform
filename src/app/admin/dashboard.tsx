
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const menu = [
  { name: "Tổng quan", icon: "📊", href: "/admin" },
  { name: "Học viên", icon: "👨‍🎓", href: "/admin/students" },
  { name: "Giáo viên", icon: "👩‍🏫", href: "/admin/teachers" },
  { name: "Lớp học", icon: "🏫", href: "/admin/classes" },
  { name: "Lịch học", icon: "📅", href: "/admin/schedules" },
  { name: "Bài giảng", icon: "📚", href: "/admin/lessons" },
  { name: "Học phí", icon: "💰", href: "/admin/fees" },
{ name: "Lương giáo viên", icon: "💳", href: "/admin/salary" },
  { name: "Báo cáo", icon: "📈", href: "/admin/reports" },
  { name: "Cài đặt", icon: "⚙️", href: "/admin/settings" },
];

export default function AdminPage() {
 const router = useRouter();
  const [stats, setStats] = useState([
    { label: "Tổng học viên", value: 0, icon: "👨‍🎓" },
    { label: "Giáo viên", value: 0, icon: "👩‍🏫" },
    { label: "Lớp học", value: 0, icon: "🏫" },
    { label: "Lịch học hôm nay", value: 0, icon: "📅" },
  ]);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [studentResponse, teacherResponse, classResponse, scheduleResponse] =
          await Promise.all([
            fetch("/api/admin/students"),
            fetch("/api/admin/teachers"),
            fetch("/api/admin/classes"),
            fetch("/api/admin/schedules"),
          ]);

        const [studentData, teacherData, classData, scheduleData] =
          await Promise.all([
            studentResponse.json(),
            teacherResponse.json(),
            classResponse.json(),
            scheduleResponse.json(),
          ]);

        if (
          !studentResponse.ok || !studentData.success ||
          !teacherResponse.ok || !teacherData.success ||
          !classResponse.ok || !classData.success ||
          !scheduleResponse.ok || !scheduleData.success
        ) {
          throw new Error("Không thể tải đầy đủ dữ liệu tổng quan.");
        }

        const teachers = teacherData.teachers.filter(
          (teacher: { approval_status: string; is_active: boolean }) =>
            teacher.approval_status === "approved" && teacher.is_active
        );

        const now = new Date();
        const today = [
          now.getFullYear(),
          String(now.getMonth() + 1).padStart(2, "0"),
          String(now.getDate()).padStart(2, "0"),
        ].join("-");

        const todaySchedules = scheduleData.schedules.filter(
          (item: { date?: string }) => item.date?.slice(0, 10) === today
        );

        setStats([
          { label: "Tổng học viên", value: studentData.students.length, icon: "👨‍🎓" },
          { label: "Giáo viên", value: teachers.length, icon: "👩‍🏫" },
          { label: "Lớp học", value: classData.classes.length, icon: "🏫" },
          { label: "Lịch học hôm nay", value: todaySchedules.length, icon: "📅" },
        ]);
      } catch (error) {
        console.error("Không thể tải dữ liệu quản trị:", error);
      }
    };

    loadDashboard();
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
    } finally {
      router.push("/login");
    }
  }

  return (
    <main className="flex min-h-screen bg-slate-100 text-slate-800">
      <aside className="w-64 shrink-0 bg-slate-950 p-5 text-white">
        <h1 className="text-xl font-bold">PA English</h1>
        <p className="mb-9 mt-1 text-xs text-slate-400">
          ADMINISTRATION SYSTEM
        </p>

        <nav className="space-y-2">
          {menu.map((item) => (
            <div key={item.name}>
              {item.href ? (
                <a
                  href={item.href}
                  className={`block w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                    item.href === "/admin"
                      ? "bg-blue-600 text-white"
                      : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  {item.name}
                </a>
              ) : (
                <div
                  className="flex cursor-not-allowed items-center justify-between rounded-xl px-4 py-3 text-sm text-slate-500"
                  title="Chức năng đang được phát triển"
                >
                  <span>
                    <span className="mr-3">{item.icon}</span>
                    {item.name}
                  </span>
                  <span className="text-xs">Sắp triển khai</span>
                </div>
              )}
            </div>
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
              PA English Platform / Administrator
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Tổng quan
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Chào mừng bạn đến với hệ thống quản trị PA English.
            </p>
          </div>

                   <div className="flex items-center gap-3">
            <div className="rounded-xl border bg-white px-4 py-3 text-sm shadow-sm">
              ⚙️ Administrator
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <span className="text-2xl">{item.icon}</span>
              </div>
              <p className="mt-5 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-white p-6">
            <h3 className="text-lg font-bold">Hoạt động hệ thống</h3>
            <p className="mt-3 text-sm text-slate-500">
              Các hoạt động quản trị sẽ được hiển thị tại đây.
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-6">
            <h3 className="text-lg font-bold">Thông báo quản trị</h3>
            <p className="mt-3 text-sm text-slate-500">
              Các thông báo mới sẽ xuất hiện tại đây.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
