
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Lesson = {
  id: number | string;
  title?: string;
  textbook?: string;
  unit?: string;
  lesson?: string;
  level?: string;
  className?: string;
  description?: string;
  status?: string;
  fileName?: string;
};

export default function TeacherLessonsPage() {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [search, setSearch] = useState("");
  const [filterLevel, setFilterLevel] = useState("All");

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
        console.error("Load teacher lessons error:", error);
      }
    }

    loadLessons();

    return () => {
      active = false;
    };
  }, []);

  const filteredLessons = lessons.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      (item.title || "").toLowerCase().includes(keyword) ||
      (item.textbook || "").toLowerCase().includes(keyword) ||
      (item.className || "").toLowerCase().includes(keyword);

    const matchesLevel =
      filterLevel === "All" || item.level === filterLevel;

    return matchesSearch && matchesLevel;
  });

  const levels = Array.from(
    new Set(lessons.map((item) => item.level).filter(Boolean))
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-700 text-white px-6 py-7">
        <div className="max-w-6xl mx-auto">
          <Link
            href="/teacher"
            className="text-sm text-blue-100 hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-3xl font-bold mt-4">
            My Lessons 📚
          </h1>

          <p className="text-blue-100 mt-2">
            View and prepare your assigned teaching materials.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Lessons</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {lessons.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Published Lessons</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {lessons.filter((item) => item.status === "Published").length}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <h2 className="font-bold text-lg mb-4">Find a Lesson</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lesson, textbook or class..."
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
            />

            <select
              value={filterLevel}
              onChange={(e) => setFilterLevel(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white"
            >
              <option value="All">All levels</option>
              {levels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>
          </div>
        </section>

        {filteredLessons.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <p className="text-4xl mb-3">📖</p>
            <h2 className="font-bold text-lg">No lessons found</h2>
            <p className="text-slate-500 text-sm mt-2">
              Lessons created by Admin will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredLessons.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h2 className="text-xl font-bold">
                      {item.title || "Untitled Lesson"}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {item.textbook || "No textbook specified"}
                    </p>
                  </div>

                  <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    {item.status || "Draft"}
                  </span>
                </div>

                <div className="mt-5 space-y-2 text-sm text-slate-600">
                  <p>📚 Level: {item.level || "Not specified"}</p>
                  <p>🏫 Class: {item.className || "Not assigned"}</p>
                  <p>📌 Unit: {item.unit || "Not specified"}</p>
                  <p>📝 Lesson: {item.lesson || "Not specified"}</p>
                </div>

                {item.description && (
                  <p className="text-sm text-slate-500 mt-4">
                    {item.description}
                  </p>
                )}

                <div className="flex flex-wrap gap-3 mt-6">
                  <Link
                    href={`/learn/${item.id}`}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold"
                  >
                    View Slides →
                  </Link>

                  <Link
                    href={`/admin/lessons/${item.id}`}
                    className="border border-slate-200 hover:bg-slate-50 px-4 py-2 rounded-xl text-sm font-semibold"
                  >
                    Lesson Editor
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
