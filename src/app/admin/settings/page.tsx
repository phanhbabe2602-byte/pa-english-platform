
"use client";

import { useEffect, useState } from "react";

type Settings = {
  centerName: string;
  slogan: string;
  phone: string;
  email: string;
  address: string;
  academicYear: string;
  semester: string;
  defaultFee: string;
  hourlySalary: string;
  monthlySalary: string;
  aiEnabled: boolean;
  aiModel: string;
  announcement: string;
};

const defaultSettings: Settings = {
  centerName: "PA English",
  slogan: "Learn English with confidence",
  phone: "",
  email: "",
  address: "",
  academicYear: "2026-2027",
  semester: "Học kỳ 1",
  defaultFee: "1500000",
  hourlySalary: "100000",
  monthlySalary: "8000000",
  aiEnabled: true,
  aiModel: "qwen2.5:1.5b",
  announcement: "",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("pa_settings");
      if (stored) {
        setSettings({ ...defaultSettings, ...JSON.parse(stored) });
      }
    } catch {
      console.error("Không thể đọc cài đặt.");
    }
  }, []);

  function update<K extends keyof Settings>(key: K, value: Settings[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function handleSave() {
    try {
      localStorage.setItem("pa_settings", JSON.stringify(settings));
      setSaved(true);
      alert("Đã lưu cài đặt PA English!");
    } catch {
      alert("Không thể lưu cài đặt. Vui lòng thử lại.");
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Cài đặt hệ thống</h1>
          <p className="mt-1 text-sm text-gray-500">
            Quản lý thông tin và cấu hình trung tâm PA English
          </p>
        </div>

        <div className="space-y-6">
          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              🏫 Thông tin trung tâm
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Tên trung tâm</label>
                <input className={inputClass} value={settings.centerName}
                  onChange={(e) => update("centerName", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Slogan</label>
                <input className={inputClass} value={settings.slogan}
                  onChange={(e) => update("slogan", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Số điện thoại</label>
                <input className={inputClass} value={settings.phone}
                  onChange={(e) => update("phone", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input type="email" className={inputClass} value={settings.email}
                  onChange={(e) => update("email", e.target.value)} />
              </div>
              <div className="md:col-span-2">
                <label className={labelClass}>Địa chỉ</label>
                <input className={inputClass} value={settings.address}
                  onChange={(e) => update("address", e.target.value)} />
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              📅 Năm học và học kỳ
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Năm học</label>
                <input className={inputClass} value={settings.academicYear}
                  onChange={(e) => update("academicYear", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Học kỳ hiện tại</label>
                <select className={inputClass} value={settings.semester}
                  onChange={(e) => update("semester", e.target.value)}>
                  <option>Học kỳ 1</option>
                  <option>Học kỳ 2</option>
                  <option>Học kỳ hè</option>
                </select>
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              💰 Quy định học phí và lương
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className={labelClass}>Học phí mặc định (VNĐ)</label>
                <input type="number" min="0" className={inputClass}
                  value={settings.defaultFee}
                  onChange={(e) => update("defaultFee", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Lương theo giờ (VNĐ)</label>
                <input type="number" min="0" className={inputClass}
                  value={settings.hourlySalary}
                  onChange={(e) => update("hourlySalary", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>Lương tháng (VNĐ)</label>
                <input type="number" min="0" className={inputClass}
                  value={settings.monthlySalary}
                  onChange={(e) => update("monthlySalary", e.target.value)} />
              </div>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Đây là mức mặc định tham khảo, không tự động thay đổi các khoản thu
              hoặc lương đã tạo trước đó.
            </p>
          </section>

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              🤖 Cấu hình AI
            </h2>
            <label className="flex cursor-pointer items-center gap-3">
              <input type="checkbox" className="h-4 w-4"
                checked={settings.aiEnabled}
                onChange={(e) => update("aiEnabled", e.target.checked)} />
              <span className="text-sm font-medium text-gray-700">
                Bật tính năng AI trong hệ thống
              </span>
            </label>
            <div className="mt-4">
              <label className={labelClass}>Tên mô hình AI hiện tại</label>
              <input className={inputClass} value={settings.aiModel}
                onChange={(e) => update("aiModel", e.target.value)} />
              <p className="mt-2 text-xs text-gray-500">
                Thay đổi tên ở đây chỉ lưu thông tin cài đặt, chưa tự đổi mô hình
                đang chạy trên Ollama.
              </p>
            </div>
          </section>

          <section className="rounded-xl border bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">
              📢 Thông báo chung
            </h2>
            <label className={labelClass}>Nội dung thông báo</label>
            <textarea
              rows={4}
              className={inputClass}
              placeholder="Nhập thông báo dành cho giáo viên và học viên..."
              value={settings.announcement}
              onChange={(e) => update("announcement", e.target.value)}
            />
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-gray-500">
              {saved ? "Cài đặt đã được lưu trên trình duyệt này." : "Bạn hãy lưu sau khi chỉnh sửa."}
            </p>
            <button onClick={handleSave}
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700">
              Lưu cài đặt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
