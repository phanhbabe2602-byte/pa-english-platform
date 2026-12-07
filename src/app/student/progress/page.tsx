
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Result = {
  id: number;
  subject: string;
  score: number;
  date: string;
  teacherComment: string;
};

export default function ProgressPage() {
  const [results, setResults] = useState<Result[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("pa_student_results");

    if (saved) {
      setResults(JSON.parse(saved));
    } else {
      const examples: Result[] = [
        {
          id: 1,
          subject: "Vocabulary Test",
          score: 9,
          date: "2026-12-02",
          teacherComment: "Excellent vocabulary knowledge. Keep practicing!",
        },
        {
          id: 2,
          subject: "Grammar Test",
          score: 8,
          date: "2026-12-04",
          teacherComment: "Good work! Review the Present Simple tense.",
        },
        {
          id: 3,
          subject: "Speaking Practice",
          score: 8.5,
          date: "2026-12-06",
          teacherComment: "Good pronunciation. Try to speak more confidently.",
        },
      ];

      setResults(examples);
      localStorage.setItem("pa_student_results", JSON.stringify(examples));
    }
  }, []);

  const average =
    results.length > 0
      ? results.reduce((sum, item) => sum + item.score, 0) / results.length
      : 0;

  const getPerformance = () => {
    if (average >= 9) return "Excellent";
    if (average >= 8) return "Very Good";
    if (average >= 6.5) return "Good";
    if (average >= 5) return "Average";
    return "Keep Practicing";
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-700 text-white px-6 py-7">
        <div className="max-w-6xl mx-auto">
          <Link href="/student" className="text-sm text-blue-100 hover:underline">
            ← Back to Student Home
          </Link>
          <h1 className="text-3xl font-bold mt-4">My Learning Progress 📊</h1>
          <p className="text-blue-100 mt-2">
            Track your achievements and keep improving!
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Tests Completed</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {results.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Average Score</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {average.toFixed(1)}/10
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Performance</p>
            <p className="text-2xl font-bold text-orange-500 mt-2">
              {getPerformance()}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-5">Overall Performance</h2>

          <div className="flex justify-between text-sm mb-2">
            <span>Learning achievement</span>
            <span className="font-semibold">{average.toFixed(1)}/10</span>
          </div>

          <div className="w-full h-4 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 rounded-full transition-all"
              style={{ width: `${Math.min(average * 10, 100)}%` }}
            />
          </div>

          <p className="text-sm text-slate-500 mt-3">
            Keep practicing to achieve your learning goals!
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">Test Results 📝</h2>

          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {results.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                No test results available yet.
              </p>
            ) : (
              <div className="divide-y">
                {results.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                  >
                    <div>
                      <h3 className="font-bold">{item.subject}</h3>
                      <p className="text-sm text-slate-400 mt-1">
                        {item.date}
                      </p>
                      <p className="text-sm text-slate-600 mt-2">
                        Teacher's feedback: {item.teacherComment}
                      </p>
                    </div>

                    <div className="text-2xl font-bold text-blue-700">
                      {item.score}/10
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-3">My Next Goals 🎯</h2>
          <ul className="list-disc pl-5 text-slate-600 space-y-2 text-sm">
            <li>Practice English vocabulary every day.</li>
            <li>Improve pronunciation and speaking confidence.</li>
            <li>Review grammar lessons regularly.</li>
            <li>Complete all assigned homework on time.</li>
          </ul>
        </section>

        <footer className="text-center text-sm text-slate-400 py-5">
          PA English Platform • Learning Progress
        </footer>
      </div>
    </main>
  );
}
