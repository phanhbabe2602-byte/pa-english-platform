
"use client";

import { useState } from "react";

export default function TeacherSecurityPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-4xl">
        <a
          href="/teacher"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Quay lại trang giáo viên
        </a>

        <div className="mt-5">
          <h1 className="text-2xl font-bold text-slate-800">
            Tài khoản & Bảo mật
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Quản lý thông tin đăng nhập và bảo vệ tài khoản giáo viên
          </p>
        </div>

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-2xl">
              👤
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Thông tin tài khoản</h2>
              <p className="text-sm text-slate-500">
                Thông tin sử dụng để đăng nhập hệ thống
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email đăng nhập
              </label>
              <input
                type="email"
                placeholder="Chưa thiết lập email đăng nhập"
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                placeholder="Chưa thiết lập tài khoản đăng nhập"
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-100 px-4 py-3 text-slate-500"
              />
            </div>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-2xl">
              🔑
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Đổi mật khẩu</h2>
              <p className="text-sm text-slate-500">
                Bảo vệ tài khoản bằng mật khẩu an toàn
              </p>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-semibold text-amber-800">
              Chức năng chưa được kích hoạt
            </p>
            <p className="mt-2 text-sm leading-6 text-amber-700">
              Hệ thống hiện đang trong giai đoạn thử nghiệm và chưa có cơ chế
              xác thực tài khoản thực tế. Chức năng đổi mật khẩu sẽ được kết nối
              sau khi hoàn thành hệ thống đăng nhập và cơ sở dữ liệu bảo mật.
            </p>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-100 text-2xl">
              🛡️
            </div>
            <div>
              <h2 className="font-bold text-slate-800">Trạng thái bảo mật</h2>
              <p className="text-sm text-slate-500">
                Thông tin về tình trạng bảo vệ tài khoản
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <p className="font-medium text-slate-700">Xác thực đăng nhập</p>
                <p className="text-sm text-slate-500">
                  Hệ thống tài khoản chưa được kết nối
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                Chưa thiết lập
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="font-medium text-slate-700">Bảo vệ mật khẩu</p>
                <p className="text-sm text-slate-500">
                  Chưa có mật khẩu thực tế được lưu
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                Chưa kích hoạt
              </span>
            </div>
          </div>
        </section>

        <a
          href="/teacher"
          className="mt-6 inline-flex rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Hoàn tất
        </a>
      </div>
    </main>
  );
}
