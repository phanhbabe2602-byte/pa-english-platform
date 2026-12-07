
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type SalaryRecord = {
  id: number;
  month: string;
  classes: number;
  hours: number;
  rate: number;
  bonus: number;
  deduction: number;
  status: "Pending" | "Paid";
  note: string;
};

const formatMoney = (amount: number) =>
  new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);

export default function TeacherSalaryPage() {
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [teacherName, setTeacherName] = useState("Teacher");

  useEffect(() => {
    setTeacherName(
      localStorage.getItem("pa_teacher_name") || "Teacher"
    );

    const saved = JSON.parse(
      localStorage.getItem("pa_teacher_salary") || "[]"
    );

    setRecords(saved);
  }, []);

  const totalSalary = records.reduce(
    (sum, item) =>
      sum +
      item.hours * item.rate +
      item.bonus -
      item.deduction,
    0
  );

  const paidSalary = records
    .filter((item) => item.status === "Paid")
    .reduce(
      (sum, item) =>
        sum +
        item.hours * item.rate +
        item.bonus -
        item.deduction,
      0
    );

  const pendingSalary = totalSalary - paidSalary;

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
            My Salary 💰
          </h1>

          <p className="text-blue-100 mt-2">
            Salary information and payment history for {teacherName}.
          </p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Total Salary
            </p>
            <p className="text-2xl font-bold text-blue-700 mt-2">
              {formatMoney(totalSalary)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Paid Salary
            </p>
            <p className="text-2xl font-bold text-green-600 mt-2">
              {formatMoney(paidSalary)}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <p className="text-sm text-slate-500">
              Pending Payment
            </p>
            <p className="text-2xl font-bold text-orange-600 mt-2">
              {formatMoney(pendingSalary)}
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold mb-5">
            Salary History
          </h2>

          {records.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">💼</p>
              <h3 className="font-bold text-lg">
                No salary records yet
              </h3>
              <p className="text-slate-500 text-sm mt-2">
                Your salary information will appear here when Admin adds payment records.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {records
                .sort((a, b) => b.month.localeCompare(a.month))
                .map((item) => {
                  const amount =
                    item.hours * item.rate +
                    item.bonus -
                    item.deduction;

                  return (
                    <div
                      key={item.id}
                      className="border border-slate-100 rounded-xl p-5"
                    >
                      <div className="flex flex-col sm:flex-row sm:justify-between gap-3">
                        <div>
                          <h3 className="font-bold text-lg">
                            {item.month}
                          </h3>
                          <p className="text-sm text-slate-500 mt-1">
                            {item.classes} classes · {item.hours} teaching hours
                          </p>
                        </div>

                        <span
                          className={`text-xs px-3 py-1 rounded-full w-fit h-fit ${
                            item.status === "Paid"
                              ? "bg-green-100 text-green-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-sm text-slate-600">
                        <p>
                          Hourly rate: {formatMoney(item.rate)}
                        </p>
                        <p>
                          Bonus: {formatMoney(item.bonus)}
                        </p>
                        <p>
                          Deduction: {formatMoney(item.deduction)}
                        </p>
                      </div>

                      {item.note && (
                        <p className="text-sm text-slate-500 mt-3">
                          Note: {item.note}
                        </p>
                      )}

                      <div className="border-t mt-4 pt-4 flex justify-between items-center">
                        <span className="font-semibold">
                          Net Salary
                        </span>
                        <span className="text-xl font-bold text-blue-700">
                          {formatMoney(amount)}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </section>

        <p className="text-xs text-slate-400 mt-5 text-center">
          Salary records are displayed for reference. Please contact Admin if you find any discrepancies.
        </p>
      </div>
    </main>
  );
}
