
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Homework = {
  id: number;
  title: string;
  subject: string;
  description: string;
  dueDate: string;
  status: "Not started" | "In progress" | "Completed";
};

export default function HomeworkPage() {
  const [homework, setHomework] = useState<Homework[]>([]);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const saved = localStorage.getItem("pa_homework");

    if (saved) {
      setHomework(JSON.parse(saved));
    } else {
      const examples: Homework[] = [
        {
          id: 1,
          title: "Vocabulary Practice",
          subject: "Unit 1",
          description: "Learn 10 new English words and write example sentences.",
          dueDate: "2026-12-10",
          status: "Not started",
        },
        {
          id: 2,
          title: "Grammar Exercises",
          subject: "Present Simple",
          description: "Complete exercises about the Present Simple tense.",
          dueDate: "2026-12-12",
          status: "In progress",
        },
        {
          id: 3,
          title: "Reading Practice",
          subject: "Reading",
          description: "Read the passage and answer all comprehension questions.",
          dueDate: "2026-12-14",
          status: "Completed",
        },
      ];

      setHomework(examples);
      localStorage.setItem("pa_homework", JSON.stringify(examples));
    }
  }, []);

  const filteredHomework =
    filter === "All"
      ? homework
      : homework.filter((item) => item.status === filter);

  const updateStatus = (id: number, status: Homework["status"]) => {
    const updated = homework.map((item) =>
      item.id === id ? { ...item, status } : item
    );

    setHomework(updated);
    localStorage.setItem("pa_homework", JSON.stringify(updated));
  };

  const getStatusStyle = (status: Homework["status"]) => {
    if (status === "Completed") {
      return "bg-green-100 text-green-700";
    }

    if (status === "In progress") {
      return "bg-orange-100 text-orange-700";
    }

    return "bg-slate-100 text-slate-600";
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-700 text-white px-6 py-7">
        <div className="max-w-6xl mx-auto">
          <Link href="/student" className="text-sm text-blue-100 hover:underline">
            ← Back to Student Home
          </Link>
          <h1 className="text-3xl font-bold mt-4">My Homework 📝</h1>
          <p className="text-blue-100 mt-2">
            Practice every day and improve your English!
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Homework</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {homework.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">In Progress</p>
            <p className="text-3xl font-bold text-orange-500 mt-2">
              {homework.filter((item) => item.status === "In progress").length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {homework.filter((item) => item.status === "Completed").length}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {["All", "Not started", "In progress", "Completed"].map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-4 py-2 rounded-xl text-sm font-medium ${
                filter === item
                  ? "bg-blue-600 text-white"
                  : "bg-white text-slate-600 border hover:bg-slate-100"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          {filteredHomework.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center">
              <p className="text-4xl mb-3">📚</p>
              <p className="font-semibold">No homework found</p>
            </div>
          ) : (
            filteredHomework.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
              >
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                  <div className="flex-1">
                    <p className="text-sm text-blue-600 font-medium">
                      {item.subject}
                    </p>
                    <h2 className="text-xl font-bold mt-1">{item.title}</h2>
                    <p className="text-slate-500 text-sm mt-2">
                      {item.description}
                    </p>
                    <p className="text-sm text-slate-500 mt-3">
                      📅 Due date: {item.dueDate}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 md:items-end">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusStyle(item.status)}`}
                    >
                      {item.status}
                    </span>

                    <select
                      value={item.status}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value as Homework["status"])
                      }
                      className="border rounded-lg px-3 py-2 text-sm bg-white"
                    >
                      <option value="Not started">Not started</option>
                      <option value="In progress">In progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <footer className="text-center text-sm text-slate-400 py-8">
          PA English Platform • Homework
        </footer>
      </div>
    </main>
  );
}
