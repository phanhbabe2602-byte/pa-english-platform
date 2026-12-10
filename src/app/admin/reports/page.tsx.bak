"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

type Payment = {
  amount?: number;
};

type Fee = {
  total?: number;
  payments?: Payment[];
};

type SalaryRecord = {
  total?: number;
  payments?: Payment[];
};

function readStorage<T>(key: string): T[] {
  try {
    const value = localStorage.getItem(key);
    const parsed = value ? JSON.parse(value) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(value);
}

function getPaid(payments?: Payment[]) {
  if (!Array.isArray(payments)) return 0;
  return payments.reduce(
    (sum, payment) => sum + (Number(payment.amount) || 0),
    0
  );
}

export default function AdminReportsPage() {
  const [students, setStudents] = useState<unknown[]>([]);
  const [teachers, setTeachers] = useState<unknown[]>([]);
  const [classes, setClasses] = useState<unknown[]>([]);
  const [schedules, setSchedules] = useState<unknown[]>([]);
  const [fees, setFees] = useState<Fee[]>([]);
  const [salaries, setSalaries] = useState<SalaryRecord[]>([]);

  useEffect(() => {
    setStudents(readStorage("pa_students"));
    setTeachers(readStorage("pa_teachers"));
    setClasses(readStorage("pa_classes"));
    setSchedules(readStorage("pa_schedules"));
    setFees(readStorage<Fee>("pa_fees"));
    setSalaries(readStorage<SalaryRecord>("pa_teacher_salary"));
  }, []);

  const report = useMemo(() => {
    const totalFees = fees.reduce(
      (sum, fee) => sum + (Number(fee.total) || 0),
      0
    );
    const collectedFees = fees.reduce(
      (sum, fee) => sum + getPaid(fee.payments),
      0
    );

    const totalSalary = salaries.reduce(
      (sum, item) => sum + (Number(item.total) || 0),
      0
    );
    const paidSalary = salaries.reduce(
      (sum, item) => sum + getPaid(item.payments),
      0
    );

    return {
      totalFees,
      collectedFees,
      feeDebt: Math.max(0, totalFees - collectedFees),
      totalSalary,
      paidSalary,
      salaryDebt: Math.max(0, totalSalary - paidSalary),
    };
  }, [fees, salaries]);

  const cards = [
    { label: "Học viên", value: students.length, icon: "👨‍🎓", color: "bg-blue-50 text-blue-700" },
    { label: "Giáo viên", value: teachers.length, icon: "👩‍🏫", color: "bg-purple-50 text-purple-700" },
    { label: "Lớp học", value: classes.length, icon: "🏫", color: "bg-emerald-50 text-emerald-700" },
    { label: "Lịch học", value: schedules.length, icon: "📅", color: "bg-orange-50 text-orange-700" },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Báo cáo tổng hợp
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Tổng quan hoạt động và tài chính của PA English
            </p>
          </div>
          <Link
            href="/admin"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            ← Quay lại quản trị
          </Link>
        </div>

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">
                  {card.label}
                </span>
                <span className={`rounded-xl p-3 text-xl ${card.color}`}>
                  {card.icon}
                </span>
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-800">
                {card.value}
              </p>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-800">
              💰 Báo cáo học phí
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Tổng học phí</span>
                <strong>{formatMoney(report.totalFees)}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Đã thu</span>
                <strong className="text-emerald-600">
                  {formatMoney(report.collectedFees)}
                </strong>
              </div>
              <div className="flex justify-between gap-3 border-t pt-4">
                <span className="text-slate-500">Còn phải thu</span>
                <strong className="text-red-600">
                  {formatMoney(report.feeDebt)}
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-bold text-slate-800">
              💳 Báo cáo lương giáo viên
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Tổng lương</span>
                <strong>{formatMoney(report.totalSalary)}</strong>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Đã thanh toán</span>
                <strong className="text-emerald-600">
                  {formatMoney(report.paidSalary)}
                </strong>
              </div>
              <div className="flex justify-between gap-3 border-t pt-4">
                <span className="text-slate-500">Còn phải trả</span>
                <strong className="text-red-600">
                  {formatMoney(report.salaryDebt)}
                </strong>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          Lưu ý: Báo cáo hiện lấy dữ liệu từ bộ nhớ trình duyệt (localStorage)
          của các mục học viên, giáo viên, lớp học, lịch học, học phí và lương.
          Những dữ liệu đang lưu ở cơ sở dữ liệu hoặc trên thiết bị khác chưa
          được tự động tổng hợp vào báo cáo này.
        </div>
      </div>
    </main>
  );
}
