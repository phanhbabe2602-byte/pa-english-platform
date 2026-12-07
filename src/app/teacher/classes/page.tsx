
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ClassItem = {
  id: number | string;
  name: string;
  code?: string;
  level?: string;
  teacher?: string;
  schedule?: string;
  capacity?: number;
  status?: string;
};

type Student = {
  id: number | string;
  name?: string;
  fullName?: string;
  className?: string;
  level?: string;
  status?: string;
};

export default function TeacherClassesPage() {
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);

  useEffect(() => {
    const savedClasses = JSON.parse(
      localStorage.getItem("pa_classes") || "[]"
    );

    const savedStudents = JSON.parse(
      localStorage.getItem("pa_students") || "[]"
    );

    const teacherName = localStorage.getItem("pa_teacher_name") || "";

    const myClasses = savedClasses.filter(
      (item: ClassItem) =>
        !item.teacher ||
        !teacherName ||
        item.teacher.toLowerCase() === teacherName.toLowerCase()
    );

    setClasses(myClasses);
    setStudents(savedStudents);
  }, []);

  const filteredClasses = classes.filter((item) =>
    `${item.name} ${item.code || ""} ${item.level || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getStudentCount = (className: string) => {
    return students.filter(
      (student) =>
        student.className === className &&
        student.status !== "Inactive"
    ).length;
  };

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

          <h1 className="text-3xl font-bold mt-4">My Classes 🏫</h1>

          <p className="text-blue-100 mt-2">
            View your assigned classes and student information.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Classes</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {classes.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Students</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {classes.reduce(
                (total, item) => total + getStudentCount(item.name),
                0
              )}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Classes</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {classes.filter((item) => item.status === "Active").length}
            </p>
          </div>
        </section>

        <section className="mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search class name, code or level..."
            className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
          />
        </section>

        {filteredClasses.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
            <p className="text-4xl mb-3">🏫</p>
            <h2 className="font-bold text-lg">No classes found</h2>
            <p className="text-slate-500 text-sm mt-2">
              Your assigned classes will appear here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredClasses.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h2 className="text-xl font-bold">{item.name}</h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {item.code || "No class code"}
                    </p>
                  </div>

                  <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full">
                    {item.status || "Not specified"}
                  </span>
                </div>

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <p>📚 Level: {item.level || "Not specified"}</p>
                  <p>📅 Schedule: {item.schedule || "Not specified"}</p>
                  <p>
                    👥 Students: {getStudentCount(item.name)}
                    {item.capacity ? ` / ${item.capacity}` : ""}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedClass(item)}
                  className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
                >
                  View Class Details →
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedClass && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setSelectedClass(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold">
                  {selectedClass.name}
                </h2>

                <button
                  onClick={() => setSelectedClass(null)}
                  className="text-2xl text-slate-400 hover:text-slate-800"
                >
                  ×
                </button>
              </div>

              <p className="text-sm text-slate-500 mb-4">
                Student list
              </p>

              {students.filter(
                (student) =>
                  student.className === selectedClass.name &&
                  student.status !== "Inactive"
              ).length === 0 ? (
                <p className="text-slate-500 text-sm py-5 text-center">
                  No students assigned to this class yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {students
                    .filter(
                      (student) =>
                        student.className === selectedClass.name &&
                        student.status !== "Inactive"
                    )
                    .map((student) => (
                      <div
                        key={student.id}
                        className="bg-slate-50 rounded-xl p-4"
                      >
                        <p className="font-semibold">
                          {student.fullName || student.name || "Student"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {student.level || selectedClass.level || "English"}
                        </p>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
