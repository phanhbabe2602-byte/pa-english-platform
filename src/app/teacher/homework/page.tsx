
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Homework = {
  id: number;
  title: string;
  className: string;
  description: string;
  dueDate: string;
  status: string;
  createdAt: string;
};

export default function TeacherHomeworkPage() {
  const [homework, setHomework] = useState<Homework[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [form, setForm] = useState({
    title: "",
    className: "",
    description: "",
    dueDate: "",
  });

  useEffect(() => {
    const savedHomework = JSON.parse(
      localStorage.getItem("pa_homework") || "[]"
    );

    const savedClasses = JSON.parse(
      localStorage.getItem("pa_classes") || "[]"
    );

    setHomework(savedHomework);

    setClasses(
      savedClasses.map((item: { name: string }) => item.name)
    );
  }, []);

  const saveHomework = (updated: Homework[]) => {
    setHomework(updated);
    localStorage.setItem("pa_homework", JSON.stringify(updated));
  };

  const addHomework = () => {
    if (!form.title.trim() || !form.className || !form.dueDate) {
      alert("Please enter the title, class and due date.");
      return;
    }

    const newHomework: Homework = {
      id: Date.now(),
      title: form.title.trim(),
      className: form.className,
      description: form.description.trim(),
      dueDate: form.dueDate,
      status: "Assigned",
      createdAt: new Date().toISOString(),
    };

    saveHomework([newHomework, ...homework]);

    setForm({
      title: "",
      className: "",
      description: "",
      dueDate: "",
    });

    setShowForm(false);
  };

  const deleteHomework = (id: number) => {
    if (!confirm("Are you sure you want to delete this homework?")) {
      return;
    }

    saveHomework(homework.filter((item) => item.id !== id));
  };

  const filteredHomework = homework.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.className.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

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
            Homework 📝
          </h1>

          <p className="text-blue-100 mt-2">
            Create assignments and manage homework for your students.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Assignments</p>
            <p className="text-3xl font-bold text-blue-700 mt-2">
              {homework.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Assigned</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {homework.filter((item) => item.status === "Assigned").length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">Completed</p>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {homework.filter((item) => item.status === "Completed").length}
            </p>
          </div>
        </section>

        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search homework or class..."
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3"
          />

          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold"
          >
            + Create Homework
          </button>
        </div>

        {showForm && (
          <section className="bg-white rounded-2xl p-6 shadow-sm mb-6">
            <h2 className="text-xl font-bold mb-5">
              Create New Homework
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Homework Title *
                </label>
                <input
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Example: Unit 2 - Vocabulary Practice"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Assign to Class *
                </label>
                <select
                  value={form.className}
                  onChange={(e) =>
                    setForm({ ...form, className: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 bg-white"
                >
                  <option value="">Select a class</option>
                  {classes.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>

                {classes.length === 0 && (
                  <p className="text-xs text-orange-600 mt-2">
                    Please create a class in Admin first.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Description / Instructions
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Write homework instructions..."
                  rows={4}
                  className="w-full border border-slate-200 rounded-xl px-4 py-3"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  Due Date *
                </label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) =>
                    setForm({ ...form, dueDate: e.target.value })
                  }
                  className="w-full border border-slate-200 rounded-xl px-4 py-3"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={addHomework}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold"
                >
                  Save Homework
                </button>

                <button
                  onClick={() => setShowForm(false)}
                  className="border border-slate-200 px-6 py-3 rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="bg-white rounded-2xl p-5 shadow-sm mb-6">
          <label className="block text-sm font-medium mb-2">
            Filter by Status
          </label>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full sm:w-64 border border-slate-200 rounded-xl px-4 py-3 bg-white"
          >
            <option value="All">All</option>
            <option value="Assigned">Assigned</option>
            <option value="Completed">Completed</option>
          </select>
        </section>

        <section>
          <h2 className="text-xl font-bold mb-4">
            Homework List
          </h2>

          {filteredHomework.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm">
              <p className="text-4xl mb-3">📚</p>
              <h3 className="font-bold text-lg">
                No homework found
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Create your first homework assignment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredHomework.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-bold">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        🏫 {item.className}
                      </p>
                    </div>

                    <span className="bg-blue-100 text-blue-700 text-xs px-3 py-1 rounded-full w-fit h-fit">
                      {item.status}
                    </span>
                  </div>

                  {item.description && (
                    <p className="text-sm text-slate-600 mt-4 whitespace-pre-wrap">
                      {item.description}
                    </p>
                  )}

                  <div className="flex flex-wrap justify-between items-center gap-3 mt-5">
                    <p className="text-sm text-slate-500">
                      📅 Due date: {item.dueDate}
                    </p>

                    <button
                      onClick={() => deleteHomework(item.id)}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
