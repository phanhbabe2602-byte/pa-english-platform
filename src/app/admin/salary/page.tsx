
"use client";

import { useEffect, useMemo, useState } from "react";

type Teacher = {
  id: number;
  name: string;
  phone: string;
  salary: string;
  workType: string;
};

type Payment = {
  id: number;
  amount: number;
  date: string;
  note: string;
};

type SalaryRecord = {
  id: number;
  teacherId: number;
  teacherName: string;
  month: string;
  workType: string;
  hours: number;
  hourlyRate: number;
  total: number;
  payments: Payment[];
  note: string;
};

const emptyForm = {
  teacherId: "",
  month: new Date().toISOString().slice(0, 7),
  workType: "Theo giờ",
  hours: "",
  hourlyRate: "",
  total: "",
  note: "",
};

const money = (value: number) =>
  new Intl.NumberFormat("vi-VN").format(value) + " đ";

export default function SalaryPage() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [records, setRecords] = useState<SalaryRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Tất cả");
  const [paymentRecord, setPaymentRecord] = useState<SalaryRecord | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentNote, setPaymentNote] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [teacherResponse, salaryResponse] = await Promise.all([
          fetch("/api/admin/teachers").then((res) => res.json()),
          fetch("/api/admin/salary").then((res) => res.json()),
        ]);

        if (!teacherResponse.success) {
          throw new Error(teacherResponse.message || "Không thể tải giáo viên.");
        }

        if (!salaryResponse.success) {
          throw new Error(salaryResponse.message || "Không thể tải bảng lương.");
        }

        setTeachers(
          teacherResponse.teachers
            .filter(
              (teacher: any) =>
                teacher.approval_status === "approved" &&
                teacher.is_active
            )
            .map((teacher: any) => ({
              id: teacher.id,
              name: teacher.full_name,
              phone: teacher.phone || "",
              salary: teacher.salary || "",
              workType: teacher.work_type || "Part-time",
            }))
        );

        setRecords(salaryResponse.records || []);
      } catch (error) {
        console.error("Load salary data error:", error);
        alert("Không thể tải danh sách giáo viên hoặc dữ liệu lương.");
      } finally {
        setLoaded(true);
      }
    };

    loadData();
  }, []);

  const getPaid = (record: SalaryRecord) =>
    record.payments.reduce((sum, payment) => sum + payment.amount, 0);

  const getDebt = (record: SalaryRecord) =>
    Math.max(0, record.total - getPaid(record));

  const getStatus = (record: SalaryRecord) => {
    const paid = getPaid(record);
    if (paid >= record.total) return "Đã thanh toán";
    if (paid > 0) return "Đã trả một phần";
    return "Chưa thanh toán";
  };

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const matchesSearch =
        `${record.teacherName} ${record.month}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "Tất cả" || getStatus(record) === filter;

      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter]);

  const totalSalary = records.reduce((sum, item) => sum + item.total, 0);
  const totalPaid = records.reduce((sum, item) => sum + getPaid(item), 0);
  const totalDebt = records.reduce((sum, item) => sum + getDebt(item), 0);

  async function createRecord() {
    const teacher = teachers.find(
      (item) => item.id === Number(form.teacherId)
    );

    if (!teacher) {
      alert("Vui lòng chọn giáo viên.");
      return;
    }

    const hours = Number(form.hours) || 0;
    const hourlyRate = Number(form.hourlyRate) || 0;
    const total =
      form.workType === "Theo giờ"
        ? hours * hourlyRate
        : Number(form.total);

    if (!Number.isFinite(total) || total <= 0) {
      alert("Vui lòng nhập thông tin lương hợp lệ.");
      return;
    }

    if (form.workType === "Theo giờ" && (hours <= 0 || hourlyRate <= 0)) {
      alert("Vui lòng nhập số giờ dạy và đơn giá hợp lệ.");
      return;
    }

    try {
      const response = await fetch("/api/admin/salary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherId: teacher.id,
          month: form.month,
          workType: form.workType,
          hours,
          hourlyRate,
          total,
          note: form.note,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể tạo bảng lương.");
      }

      const refresh = await fetch("/api/admin/salary").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại bảng lương.");
      }

      setRecords(refresh.records || []);
      setForm(emptyForm);
      setShowForm(false);
      alert("Tạo bảng lương thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể tạo bảng lương.");
    }
  }

  async function addPayment() {
    if (!paymentRecord) return;

    const amount = Number(paymentAmount);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Vui lòng nhập số tiền thanh toán hợp lệ.");
      return;
    }

    if (amount > getDebt(paymentRecord)) {
      alert("Số tiền trả không được vượt quá số lương còn nợ.");
      return;
    }

    try {
      const response = await fetch(
        `/api/admin/salary/${paymentRecord.id}/payments`,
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

      const refresh = await fetch("/api/admin/salary").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại bảng lương.");
      }

      setRecords(refresh.records || []);
      setPaymentRecord(null);
      setPaymentAmount("");
      setPaymentNote("");
      alert("Ghi nhận thanh toán thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể ghi nhận thanh toán.");
    }
  }

  async function deleteRecord(id: number) {
    if (!confirm("Bạn có chắc muốn xóa bảng lương này?")) return;

    try {
      const response = await fetch(`/api/admin/salary/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Không thể xóa bảng lương.");
      }

      const refresh = await fetch("/api/admin/salary").then((res) => res.json());

      if (!refresh.success) {
        throw new Error(refresh.message || "Không thể tải lại bảng lương.");
      }

      setRecords(refresh.records || []);
      alert("Xóa bảng lương thành công.");
    } catch (error) {
      alert(error instanceof Error ? error.message : "Không thể xóa bảng lương.");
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
              Quản lý lương giáo viên
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Theo dõi giờ dạy, tiền lương và các lần thanh toán.
            </p>
          </div>

          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            + Tạo bảng lương
          </button>
        </header>

        <div className="mb-7 grid gap-5 sm:grid-cols-3">
          {[
            { title: "Tổng lương phải trả", value: totalSalary, icon: "💰" },
            { title: "Đã thanh toán", value: totalPaid, icon: "✅" },
            { title: "Còn phải trả", value: totalDebt, icon: "⏳" },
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
            placeholder="Tìm tên giáo viên hoặc tháng..."
            className={`${inputClass} min-w-0 flex-1`}
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className={`${inputClass} sm:w-64`}
          >
            <option>Tất cả</option>
            <option>Chưa thanh toán</option>
            <option>Đã trả một phần</option>
            <option>Đã thanh toán</option>
          </select>
        </div>

        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="p-4">Giáo viên</th>
                  <th className="p-4">Tháng</th>
                  <th className="p-4">Hình thức</th>
                  <th className="p-4">Giờ dạy</th>
                  <th className="p-4">Tổng lương</th>
                  <th className="p-4">Đã trả</th>
                  <th className="p-4">Còn nợ</th>
                  <th className="p-4">Trạng thái</th>
                  <th className="p-4">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="p-4 font-semibold">{record.teacherName}</td>
                    <td className="p-4">{record.month}</td>
                    <td className="p-4">{record.workType}</td>
                    <td className="p-4">
                      {record.workType === "Theo giờ"
                        ? `${record.hours} giờ`
                        : "—"}
                    </td>
                    <td className="p-4">{money(record.total)}</td>
                    <td className="p-4 text-green-700">{money(getPaid(record))}</td>
                    <td className="p-4 font-semibold text-red-600">
                      {money(getDebt(record))}
                    </td>
                    <td className="p-4">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs">
                        {getStatus(record)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        {getDebt(record) > 0 && (
                          <button
                            onClick={() => setPaymentRecord(record)}
                            className="rounded-lg bg-blue-50 px-3 py-2 text-blue-700"
                          >
                            Trả lương
                          </button>
                        )}
                        <button
                          onClick={() => deleteRecord(record.id)}
                          className="rounded-lg bg-red-50 px-3 py-2 text-red-600"
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={9} className="p-10 text-center text-slate-500">
                      Chưa có bảng lương nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border bg-white p-6">
          <h2 className="mb-4 text-lg font-bold">Lịch sử thanh toán lương</h2>
          {records.some((record) => record.payments.length > 0) ? (
            <div className="space-y-3">
              {records.flatMap((record) =>
                record.payments.map((payment) => (
                  <div key={payment.id} className="flex flex-wrap justify-between gap-2 border-b pb-3 text-sm">
                    <div>
                      <p className="font-semibold">{record.teacherName}</p>
                      <p className="text-slate-500">
                        {payment.date} · {payment.note || record.month}
                      </p>
                    </div>
                    <p className="font-semibold text-green-700">
                      -{money(payment.amount)}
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
              <h2 className="text-xl font-bold">Tạo bảng lương</h2>
              <button onClick={() => setShowForm(false)}>✕</button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">Giáo viên</label>
                <select
                  value={form.teacherId}
                  onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                  className={inputClass}
                >
                  <option value="">-- Chọn giáo viên --</option>
                  {teachers.map((teacher) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.name} - {teacher.phone}
                    </option>
                  ))}
                </select>
                {teachers.length === 0 && (
                  <p className="mt-2 text-sm text-red-600">
                    Chưa có giáo viên. Hãy thêm giáo viên trước.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Tháng lương</label>
                <input
                  type="month"
                  value={form.month}
                  onChange={(e) => setForm({ ...form, month: e.target.value })}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Hình thức tính lương</label>
                <select
                  value={form.workType}
                  onChange={(e) => setForm({ ...form, workType: e.target.value })}
                  className={inputClass}
                >
                  <option>Theo giờ</option>
                  <option>Theo tháng</option>
                </select>
              </div>

              {form.workType === "Theo giờ" ? (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-medium">Tổng số giờ dạy</label>
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={form.hours}
                      onChange={(e) => setForm({ ...form, hours: e.target.value })}
                      className={inputClass}
                      placeholder="Ví dụ: 30"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-medium">Đơn giá mỗi giờ (VNĐ)</label>
                    <input
                      type="number"
                      min="0"
                      value={form.hourlyRate}
                      onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                      className={inputClass}
                      placeholder="Ví dụ: 150000"
                    />
                  </div>
                  <div className="rounded-xl bg-blue-50 p-4">
                    <p className="text-sm text-slate-600">Tổng lương dự kiến</p>
                    <p className="mt-1 text-xl font-bold text-blue-700">
                      {money((Number(form.hours) || 0) * (Number(form.hourlyRate) || 0))}
                    </p>
                  </div>
                </>
              ) : (
                <div>
                  <label className="mb-2 block text-sm font-medium">Tổng lương tháng (VNĐ)</label>
                  <input
                    type="number"
                    min="1"
                    value={form.total}
                    onChange={(e) => setForm({ ...form, total: e.target.value })}
                    className={inputClass}
                    placeholder="Nhập mức lương tháng"
                  />
                </div>
              )}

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
                onClick={createRecord}
                className="rounded-xl bg-blue-600 px-5 py-3 text-white"
              >
                Lưu bảng lương
              </button>
            </div>
          </div>
        </div>
      )}

      {paymentRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex justify-between">
              <h2 className="text-xl font-bold">Ghi nhận trả lương</h2>
              <button onClick={() => setPaymentRecord(null)}>✕</button>
            </div>

            <p className="mb-2 text-sm text-slate-600">
              Giáo viên: <strong>{paymentRecord.teacherName}</strong>
            </p>
            <p className="mb-5 text-sm text-slate-600">
              Còn phải trả:{" "}
              <strong className="text-red-600">
                {money(getDebt(paymentRecord))}
              </strong>
            </p>

            <label className="mb-2 block text-sm font-medium">Số tiền thanh toán (VNĐ)</label>
            <input
              type="number"
              min="1"
              max={getDebt(paymentRecord)}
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
                onClick={() => setPaymentRecord(null)}
                className="rounded-xl border px-5 py-3"
              >
                Hủy
              </button>
              <button
                onClick={addPayment}
                className="rounded-xl bg-blue-600 px-5 py-3 text-white"
              >
                Xác nhận thanh toán
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
