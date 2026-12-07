
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Student = {
  id: number | string;
  name?: string;
  fullName?: string;
  className?: string;
  level?: string;
  status?: string;
};

type Result = {
  id: number | string;
  studentName?: string;
  studentId?: number | string;
  subject?: string;
  lesson?: string;
  score?: number;
  date?: string;
  feedback?: string;
};

export default function TeacherReportsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  useEffect(() => {
    const savedStudents = JSON.parse(
      localStorage.getItem("pa_students") || "[]"
    );

    const savedResults = JSON.parse(
      localStorage.getItem("pa_student_results") || "[]"
    );

    setStudents(savedStudents);
    setResults(savedResults);
  }, []);

  const getStudentName = (student: Student) =>
    student.fullName || student.name || "Student";

  const getStudentResults = (student: Student) =>
    results.filter(
      (result) =>
        String(result.studentId) === String(student.id) ||
        result.studentName === getStudentName(student)
    );

  const getAverage = (student: Student) => {
    const studentResults = getStudentResults(student);

    if (studentResults.length === 0) return null;

    const total = studentResults.reduce(
      (sum, result) => sum + (Number(result.score) || 0),
      0
    );

    return (total / studentResults.length).toFixed(1);
  };

  const filteredStudents = students.filter((student) => {
    const keyword = search.toLowerCase();

    return (
      getStudentName(student).toLowerCase().includes(keyword) ||
      (student.className || "").toLowerCase().includes(keyword)
    );
  });

  const activeStudents = students.filter(
    (student) => student.status !== "Inactive"
  );

  const averageScores = activeStudents
    .map((student) => Number(getAverage(student)))
    .filter((score) => !Number.isNaN(score));

  const overallAverage =
    averageScores.length > 0
      ? (
          averageScores.reduce((sum, score) => sum + score, 0) /
          averageScores.length
        ).toFixed(1)
      : "—";

  const selectedResults = selectedStudent
    ? getStudentResults(selectedStudent)
    : [];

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
            Student Reports 📊
          </h1>

          <p className="text-blue-100 mt-2">
            Monitor student performance, scores and learning progress.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Students</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {activeStudents.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Results</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {results.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Average Score</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {overallAverage}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <h2 className="font-bold text-lg mb-4">
            Search Students
          </h2>

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Enter student name or class..."
            className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-400"
          />
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">
            Student Performance
          </h2>

          {filteredStudents.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
              <p className="text-4xl mb-3">👩‍🎓</p>
              <h3 className="font-bold text-lg">
                No students found
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Student information will appear here after Admin adds students.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredStudents.map((student) => {
                const average = getAverage(student);

                return (
                  <div
                    key={student.id}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div>
                        <h3 className="text-lg font-bold">
                          {getStudentName(student)}
                        </h3>

                        <p className="text-sm text-slate-500 mt-1">
                          🏫 {student.className || "No class assigned"}
                        </p>

                        <p className="text-sm text-slate-500 mt-1">
                          📚 {student.level || "Level not specified"}
                        </p>
                      </div>

                      <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full">
                        {student.status || "Active"}
                      </span>
                    </div>

                    <div className="mt-5 bg-slate-50 rounded-xl p-4">
                      <p className="text-sm text-slate-500">
                        Average Score
                      </p>

                      <p className="text-3xl font-bold text-blue-700 mt-1">
                        {average === null ? "—" : average}
                        {average !== null && (
                          <span className="text-sm text-slate-400 ml-1">
                            / 10
                          </span>
                        )}
                      </p>

                      <p className="text-xs text-slate-500 mt-2">
                        {getStudentResults(student).length} recorded results
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedStudent(student)}
                      className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
                    >
                      View Student Report →
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {selectedStudent && (
          <div
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setSelectedStudent(null)}
          >
            <div
              className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center gap-3 mb-5">
                <div>
                  <h2 className="text-xl font-bold">
                    {getStudentName(selectedStudent)}
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">
                    Learning Report
                  </p>
                </div>

                <button
                  onClick={() => setSelectedStudent(null)}
                  className="text-2xl text-slate-400 hover:text-slate-800"
                >
                  ×
                </button>
              </div>

              <div className="bg-blue-50 rounded-xl p-4 mb-5">
                <p className="text-sm text-slate-500">
                  Average Score
                </p>
                <p className="text-3xl font-bold text-blue-700 mt-1">
                  {getAverage(selectedStudent) ?? "No results"}
                  {getAverage(selectedStudent) !== null && (
                    <span className="text-sm font-normal"> / 10</span>
                  )}
                </p>
              </div>

              <h3 className="font-bold mb-3">Test Results & Feedback</h3>

              {selectedResults.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-6">
                  No learning results recorded yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {selectedResults.map((result) => (
                    <div
                      key={result.id}
                      className="bg-slate-50 rounded-xl p-4"
                    >
                      <div className="flex justify-between gap-3">
                        <p className="font-semibold">
                          {result.subject || result.lesson || "Assessment"}
                        </p>
                        <span className="font-bold text-blue-700">
                          {result.score ?? "—"}/10
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        {result.date || "No date"}
                      </p>

                      {result.feedback && (
                        <p className="text-sm text-slate-600 mt-3">
                          💬 {result.feedback}
                        </p>
                      )}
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
