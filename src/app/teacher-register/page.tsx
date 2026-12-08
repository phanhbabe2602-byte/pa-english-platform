"use client";

import { useState } from "react";

export default function TeacherRegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    qualification: "",
    experience: "",
    specialty: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/teacher-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.full_name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          qualification: form.qualification,
          experience: form.experience,
          specialty: form.specialty,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Đăng ký không thành công.");
        return;
      }

      setSuccess(data.message || "Đăng ký thành công! Vui lòng chờ Admin phê duyệt.");
    } catch {
      setError("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8 text-center">
          <div className="mb-3 text-4xl">🎓</div>
          <h1 className="text-3xl font-bold text-blue-900">
            PA English Platform
          </h1>
          <p className="mt-2 text-gray-600">
            Đăng ký tài khoản giáo viên
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl bg-white p-6 shadow-xl sm:p-9"
        >
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Thông tin cá nhân
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Vui lòng cung cấp thông tin chính xác.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Họ và tên *
              </label>
              <input
                className={inputClass}
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="Nhập họ và tên"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email *
              </label>
              <input
                className={inputClass}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="example@email.com"
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Số điện thoại
              </label>
              <input
                className={inputClass}
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Nhập số điện thoại"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Mật khẩu *
              </label>
              <input
                className={inputClass}
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Tối thiểu 8 ký tự"
                minLength={8}
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Xác nhận mật khẩu *
              </label>
              <input
                className={inputClass}
                type="password"
                name="confirmPassword"
                value={form.confirmPassword}
                onChange={handleChange}
                placeholder="Nhập lại mật khẩu"
                required
              />
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6">
            <h2 className="text-xl font-bold text-gray-800">
              Thông tin chuyên môn
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Giúp hệ thống hiểu rõ năng lực giảng dạy của bạn.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Bằng cấp và chứng chỉ *
              </label>
              <textarea
                className={inputClass}
                rows={3}
                name="qualification"
                value={form.qualification}
                onChange={handleChange}
                placeholder="Ví dụ: Cử nhân Ngôn ngữ Anh, IELTS 7.5, TESOL..."
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Kinh nghiệm giảng dạy *
              </label>
              <textarea
                className={inputClass}
                rows={3}
                name="experience"
                value={form.experience}
                onChange={handleChange}
                placeholder="Ví dụ: 2 năm dạy tiếng Anh cho học sinh tiểu học..."
                required
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Chuyên môn giảng dạy *
              </label>
              <textarea
                className={inputClass}
                rows={3}
                name="specialty"
                value={form.specialty}
                onChange={handleChange}
                placeholder="Ví dụ: Tiếng Anh giao tiếp, ngữ pháp, IELTS, trẻ em..."
                required
              />
            </div>
          </div>

          {success && (
            <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <p className="font-semibold">Đăng ký thành công!</p>
              <p className="mt-1">{success}</p>
              <a href="/login" className="mt-3 inline-block font-semibold text-blue-700 hover:underline">
                Quay về trang đăng nhập
              </a>
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !!success}
            className="w-full rounded-xl bg-blue-700 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Đang tạo tài khoản..." : success ? "Đã gửi đăng ký" : "Đăng ký giáo viên"}
          </button>

          <p className="text-center text-sm text-gray-600">
            Đã có tài khoản?{" "}
            <a href="/login" className="font-semibold text-blue-700 hover:underline">
              Đăng nhập
            </a>
          </p>

          <p className="text-center text-xs text-gray-400">
            © PA English Platform
          </p>
        </form>
      </div>
    </main>
  );
}
