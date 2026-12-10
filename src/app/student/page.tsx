
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Lesson = {
  id: string | number;
  title: string;
  level?: string;
  className?: string;
  textbook?: string;
  unit?: string;
  lesson?: string;
  status?: string;
};

export default function StudentPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [studentName, setStudentName] = useState("Student");

  useEffect(() => {
    let active = true;

    async function verifyStudent() {
      try {
        const response = await fetch("/api/auth/check", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success || data.user?.role !== "student") {
          router.replace("/login");
          return;
        }

        if (active) setAuthChecking(false);
      } catch {
        router.replace("/login");
      }
    }

    verifyStudent();

    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    let active = true;

    async function loadLessons() {
      try {
        const response = await fetch("/api/lessons", { cache: "no-store" });
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load lessons.");
        }

        if (active) setLessons(data.lessons || []);
      } catch (error) {
        console.error("Load student lessons error:", error);
      }
    }

    loadLessons();

    const savedName = localStorage.getItem("pa_student_name");
    if (savedName) setStudentName(savedName);

    return () => {
      active = false;
    };
  }, []);

  if (authChecking) {
    return (
      <main className="min-h-screen flex items-center justify-center text-slate-500">
        Đang kiểm tra đăng nhập...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-700 text-white px-6 py-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-sm text-blue-100">PA English Platform</p>
          <h1 className="text-3xl font-bold mt-2">
            Hello, {studentName}! 👋
          </h1>
          <p className="mt-2 text-blue-100">
            Welcome back. Let's learn English today!
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <section>
          <h2 className="text-xl font-bold mb-4">My Learning</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-slate-500 text-sm">My Lessons</p>
              <p className="text-3xl font-bold text-blue-700 mt-2">
                {lessons.length}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-slate-500 text-sm">Homework</p>
              <p className="text-3xl font-bold text-orange-500 mt-2">0</p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-slate-500 text-sm">Completed</p>
              <p className="text-3xl font-bold text-green-600 mt-2">0</p>
            </div>
          </div>
                </section>

        {/* CENTER ANNOUNCEMENTS */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold">
                Thông báo từ trung tâm 📢
              </h2>
              <p className="text-sm text-slate-500 mt-2">
                Xem lịch học, học phí và các thông tin mới nhất.
              </p>
            </div>

            <Link
              href="/student/announcements"
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold transition"
            >
              Xem thông báo →
            </Link>
          </div>
                </section>


        {/* AI ENGLISH TUTOR */}
        <section className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-3xl p-7 md:p-9 text-white shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex-1">
              <span className="bg-white/20 text-xs px-3 py-1 rounded-full">
                YOUR PERSONAL AI ASSISTANT
              </span>

              <h2 className="text-2xl md:text-3xl font-bold mt-4">
                Meet Your AI English Tutor 🤖
              </h2>

              <p className="text-blue-100 mt-3 leading-7">
                Practice English every day with your personal AI tutor.
                Learn vocabulary, improve grammar, practice conversations
                and get help with writing.
              </p>

              <Link
                href="/student/ai"
                className="inline-block bg-white text-indigo-700 hover:bg-blue-50 font-bold px-6 py-3 rounded-xl mt-6 transition"
              >
                Start Learning with AI →
              </Link>
            </div>

            <div className="text-8xl md:text-9xl">
              🤖
            </div>
          </div>
        </section>

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">My Lessons 📚</h2>
            <span className="text-sm text-slate-500">
              {lessons.length} lessons
            </span>
          </div>

          {lessons.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
              <p className="text-4xl mb-3">📖</p>
              <h3 className="font-semibold text-lg">
                No lessons available yet
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Your teacher will add lessons here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {lessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div>
                      <h3 className="font-bold text-lg">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        {lesson.level || "English"}
                        {lesson.className
                          ? ` • ${lesson.className}`
                          : ""}
                      </p>
                    </div>
                    <span className="text-2xl">📘</span>
                  </div>

                  <p className="text-sm text-slate-500 mt-3">
                    {lesson.textbook || "PA English"}
                    {lesson.unit ? ` • ${lesson.unit}` : ""}
                    {lesson.lesson ? ` • ${lesson.lesson}` : ""}
                  </p>

                  <Link
                    href={`/learn/${lesson.id}`}
                    className="block text-center bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-3 mt-5 font-semibold"
                  >
                    Start Learning →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-3">
            My Learning Goals 🎯
          </h2>
          <p className="text-slate-500 text-sm">
            Keep learning every day. Practice your English and build
            your confidence!
          </p>
        </section>

        <footer className="text-center text-sm text-slate-400 py-5">
          PA English Platform • Student Portal
        </footer>
      </div>
    </main>
  );
}
