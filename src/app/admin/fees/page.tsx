
"use client";

import { useEffect, useMemo, useState } from "react";

type Student = {
  id: number;
  name: string;
  phone: string;
  className: string;
};

type Payment = {
  id: number;
  amount: number;
  date: string;
  note: string;
};

type Fee = {
  id: number;
  studentId: number;
  studentName: string;
  className: string;
  title: string;
  total: number;
  dueDate: string;
  payments: Payment[];
  note: string;
};

const emptyForm = {
  studentId: "",
  title: "Học phí tháng",
  total: "",
  dueDate: "",
  note: "",
};

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value) + " đ";

export default function FeesPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [fees, setFees] = useState<Fee[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tất cả");
  const [paymentFee, setPaymentFee] = useState<Fee | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [studentResponse, feeResponse] = await Promise.all([
          fetch("/api/admin/students").then((res) => res.json()),
          fetch("/api/admin/fees").then((res) => res.json()),
        ]);

        if (!studentResponse.success) {
          throw new Error(studentResponse.message || "Không thể tải học viên.");
        }

        if (!feeResponse.success) {
          throw new Error(feeResponse.message || "Không thể tải học phí.");
        }

        setStudents(studentResponse.students || []);
        setFees(feeResponse.fees || []);
      } catch (error) {
        console.error("Load fee data error:", error);
        alert(error instanceof Error ? error.message : "Không thể tải dữ liệu học phí.");
      }
    };

    loadData();
  }, []);

  const getPaid = (fee: Fee) =>
    fee.payments.reduce((sum, payment) => sum + payment.amount, 0);

  const getDebt = (fee: Fee) => Math.max(0, fee.total - getPaid(fee));

  const getStatus = (fee: Fee) => {
    const paid = getPaid(fee);
    if (paid >= fee.total) return "Đã thanh toán";
    if (paid > 0) return "Đã đóng một phần";
    return "Chưa thanh toán";
  };

  const filteredFees = useMemo(() => {
    return fees.filter((fee) => {
      const matchesSearch =
        `${fee.studentName} ${fee.className} ${fee.title}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "Tất cả" || getStatus(fee) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [fees, search, filter]);

  const totalAmount = fees.reduce((sum, fee) => sum + fee.total, 0);
  const paidAmount = fees.reduce((sum, fee) => sum + getPaid(fee), 0);
  const debtAmount = fees.reduce((sum, fee) => sum + getDebt(fee), 0);

  async function createFee() {
    const student = students.find(
      (item) => item.id === Number(form.studentId)
    );

    if (!student) {
      alert("Vui lòng chọn học viên.");
      return;
    }

    const total = Number(form.total);

    if (!Number.isFinite(total) || total <= 0) {
      alert("Vui lòng nhập số tiền học phí hợp lệ.");
      return;
    }

    try {
      const response = await fetch("/api/admin/fees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          title: form.title.trim() || "Học phí",
          total,
          dueDate: form.dueDate,
          note: form.note,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể tạo khoản học phí.");
      }

      const refresh = await fetch("/api/admin/fees").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại học phí.");
      }

      setFees(refresh.fees || []);
      setForm(emptyForm);
      setShowForm(false);
      alert("Tạo khoản học phí thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể tạo khoản học phí.");
    }
  }

  async function addPayment() {
    if (!paymentFee) return;

    const amount = Number(paymentAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Vui lòng nhập số tiền thanh toán hợp lệ.");
      return;
    }

    if (amount > getDebt(paymentFee)) {
      alert("Số tiền thanh toán không được vượt quá số tiền còn nợ.");
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/fees/${paymentFee.id}/payments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            note: paymentNote,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể ghi nhận thanh toán.");
      }

      const refresh = await fetch("/api/admin/fees").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại học phí.");
      }

      setFees(refresh.fees || []);
      setPaymentFee(null);
      setPaymentAmount("");
      setPaymentNote("");
      alert("Ghi nhận thanh toán thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể ghi nhận thanh toán.");
    }
  }

  async function deleteFee(id: number) {
    if (!confirm("Bạn có chắc muốn xóa khoản học phí này?")) return;

    try {
      const response = await fetch(`/api/admin/fees/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể xóa khoản học phí.");
      }

      const refresh = await fetch("/api/admin/fees").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại học phí.");
      }

      setFees(refresh.fees || []);
      alert("Xóa khoản học phí thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể xóa khoản học phí.");
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white p-3 outline-none focus:border-blue-500";

  return (
    <main className="min-h-screen bg-slate-100 p-5 text-slate-800 md:p-9">
      <div className="mx-auto max-w-7xl">
        <a href="/admin" className="text-sm font-medium text-blue-700">
          ← Quay lại trang quản trị
        </a>

        <header className="mb-8 mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">
              PA English Platform / Administrator
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Quản lý học phí
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Theo dõi học phí, thanh toán và công nợ học viên.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            + Thêm học phí
          </button>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          {[
            { title: "Tổng học phí phải thu", value: totalAmount, icon: "💰" },
            { title: "Đã thu", value: paidAmount, icon: "✅" },
            { title: "Còn nợ", value: debtAmount, icon: "⏳" },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border bg-white p-6 shadow-sm">
              <div className="flex justify-between">
                <p className="text-sm text-slate-500">{item.title}</p>
                <span className="text-2xl">{item.icon}</span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">
                {money(item.value)}
              </p>
            </div>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên học viên, lớp học..."
            className={`${inputClass} min-w-0 flex-1`}
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`${inputClass} sm:w-64`}
          >
            <option>Tất cả</option>
            <option>Chưa thanh toán</option>
            <option>Đã đóng một phần</option>
            <option>Đã thanh toán</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Học viên</th>
                  <th className="p-4">Khoản thu</th>
                  <th className="p-4">Phải thu</th>
                  <th className="p-4">Đã thu</th>
                  <th className="p-4">Còn nợ</th>
                  <th className="p-4">Hạn đóng</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredFees.map((fee) => (
                  <tr key={fee.id} className="hover:bg-slate-50">
                    <td className="p-4">
                      <p className="font-semibold">{fee.studentName}</p>
                      <p className="text-xs text-slate-500">{fee.className}</p>
                    </td>
                    <td className="p-4">{fee.title}</td>
                    <td className="p-4">{money(fee.total)}</td>
                    <td className="p-4 text-green-700">{money(getPaid(fee))}</td>
                    <td className="p-4 font-semibold text-red-600">
                      {money(getDebt(fee))}
                    </td>
                    <td className="p-4">{fee.dueDate || "—"}</td>
                    <td className="p-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                        {getStatus(fee)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        {getDebt(fee) > 0 && (
                          <button
                            onClick={() => setPaymentFee(fee)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                          >
                            Thu tiền
                          </button>
                        )}
                        <button
                          onClick={() => deleteFee(fee.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-red-600"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredFees.length === 0 && (
                  <tr>
                    <td colSpan={8} className="p-10 text-center text-slate-500">
                      Chưa có khoản học phí nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border bg-white p-6">
          <h2 className="mb-4 text-lg font-bold">Lịch sử thanh toán</h2>
          {fees.some((fee) => fee.payments.length > 0) ? (
            <div className="space-y-3">
              {fees.flatMap((fee) =>
                fee.payments.map((payment) => (
                  <div key={payment.id} className="flex flex-wrap justify-between gap-2 border-b pb-3 text-sm">
                    <div>
                      <p className="font-semibold">{fee.studentName}</p>
                      <p className="text-slate-500">
                        {payment.date} · {payment.note || fee.title}
                      </p>
                    </div>
                    <p className="font-semibold text-green-700">
                      +{money(payment.amount)}
                    </p>
                  </div>
                ))
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              Chưa có giao dịch thanh toán nào.
            </p>
          )}
        </div>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowForm(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex justify-between">
              <h2 className="text-xl font-bold">Thêm khoản học phí</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">Học viên</label>
                <select
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">-- Chọn học viên --</option>
                  {students.map((student) => (
                    <option key={student.id} value={student.id}>
                      {student.name} - {student.phone}
                    </option>
                  ))}
                </select>
                {students.length === 0 && (
                  <p className="mt-2 text-sm text-red-600">
                    Chưa có học viên. Hãy thêm học viên trước.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Tên khoản thu</label>
                <input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className={inputClass}
                  placeholder="Ví dụ: Học phí tháng 12"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Số tiền phải thu (VNĐ)</label>
                <input
                  type="number"
                  min="1"
                  value={form.total}
                  onChange={(e) => setForm({ ...form, total: e.target.value })}
                  className={inputClass}
                  placeholder="Ví dụ: 1500000"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Hạn thanh toán</label>
                <input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Ghi chú</label>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className={inputClass}
                  rows={3}
                  placeholder="Ghi chú nếu có..."
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="rounded-xl border px-5 py-3"
              >
                Hủy
              </button>
              <button
                onClick={createFee}
                className="rounded-xl bg-blue-600 px-5 py-3 text-white"
              >
                Lưu học phí
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentFee && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-bold">Ghi nhận thanh toán</h2>
              <button onClick={() => setPaymentFee(null)}>✕</button>
            </div>

            <p className="mb-2 text-sm text-slate-600">
              Học viên: <strong>{paymentFee.studentName}</strong>
            </p>
            <p className="mb-5 text-sm text-slate-600">
              Còn nợ: <strong className="text-red-600">{money(getDebt(paymentFee))}</strong>
            </p>

            <label className="mb-2 block text-sm font-medium">Số tiền nhận (VNĐ)</label>
            <input
              type="number"
              min="1"
              max={getDebt(paymentFee)}
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              className={inputClass}
              placeholder="Nhập số tiền"
            />

            <label className="mb-2 mt-4 block text-sm font-medium">Ghi chú</label>
            <input
              value={paymentNote}
              onChange={(e) => setPaymentNote(e.target.value)}
              className={inputClass}
              placeholder="Ví dụ: Chuyển khoản"
            />

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setPaymentFee(null)}
                className="rounded-xl border px-5 py-3"
              >
                Hủy
              </button>
              <button
                onClick={addPayment}
                className="rounded-xl bg-blue-600 px-5 py-3 text-white"
              >
                Xác nhận thu tiền
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
