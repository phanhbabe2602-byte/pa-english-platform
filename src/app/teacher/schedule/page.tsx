
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ScheduleItem = {
  id: number | string;
  className?: string;
  teacher?: string;
  date?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  link?: string;
  status?: string;
  note?: string;
};

export default function TeacherSchedulePage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [searchDate, setSearchDate] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    const savedSchedules = JSON.parse(
      localStorage.getItem("pa_schedules") || "[]"
    );

    const teacherName = localStorage.getItem("pa_teacher_name") || "";

    const mySchedules = savedSchedules.filter(
      (item: ScheduleItem) =>
        !item.teacher ||
        !teacherName ||
        item.teacher.toLowerCase() === teacherName.toLowerCase()
    );

    setSchedules(
      mySchedules.sort((a: ScheduleItem, b: ScheduleItem) =>
        `${a.date || ""} ${a.startTime || ""}`.localeCompare(
          `${b.date || ""} ${b.startTime || ""}`
        )
      )
    );
  }, []);

  const filteredSchedules = schedules.filter((item) => {
    const matchesDate = !searchDate || item.date === searchDate;
    const matchesStatus =
      filterStatus === "All" || item.status === filterStatus;

    return matchesDate && matchesStatus;
  });

  const [today, setToday] = useState("");
useEffect(() => {
  setToday(new Date().toLocaleDateString("en-CA"));
}, []);
  const todayCount = schedules.filter(
    (item) => item.date === today
  ).length;

  const upcomingCount = schedules.filter(
    (item) => item.date && item.date >= today
  ).length;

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
            My Schedule 📅
          </h1>

          <p className="text-blue-100 mt-2">
            Manage and view your teaching timetable.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Lessons</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {schedules.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Today's Lessons</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {todayCount}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Upcoming Lessons</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {upcomingCount}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <h2 className="font-bold text-lg mb-4">
            Filter Schedule
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm mb-2">
                Select date
              </label>
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Lesson status
              </label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white"
              >
                <option value="All">All statuses</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <button
            onClick={() => {
              setSearchDate("");
              setFilterStatus("All");
            }}
            className="mt-4 text-sm text-blue-600 hover:underline"
          >
            Clear filters
          </button>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">
            Teaching Timetable
          </h2>

          {filteredSchedules.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
              <p className="text-4xl mb-3">📅</p>
              <h3 className="font-bold text-lg">
                No lessons found
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Your teaching schedule will appear here when Admin assigns lessons.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSchedules.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                    <div>
                      <h3 className="text-lg font-bold">
                        {item.className || "Untitled Class"}
                      </h3>

                      <p className="text-sm text-slate-500 mt-1">
                        📅 {item.date || "Date not set"}
                      </p>
                    </div>

                    <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full w-fit">
                      {item.status || "Not specified"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-sm text-slate-600">
                    <p>
                      🕒 Time: {item.startTime || "--:--"} -{" "}
                      {item.endTime || "--:--"}
                    </p>

                    <p>
                      📍 Room: {item.room || "Not specified"}
                    </p>
                  </div>

                  {item.note && (
                    <p className="text-sm text-slate-500 mt-3">
                      📝 Note: {item.note}
                    </p>
                  )}

                  {(item.link || item.room?.startsWith("http")) && (
                    <a
                      href={item.link || item.room}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block mt-4 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-xl text-sm font-semibold"
                    >
                      Join Online Class →
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
