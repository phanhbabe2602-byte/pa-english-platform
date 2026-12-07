"use client";

import { useEffect, useState } from "react";

type TeacherProfile = {
  name: string;
  phone: string;
  email: string;
  gender: string;
  birthday: string;
  address: string;
  qualification: string;
  specialization: string;
  experience: string;
  introduction: string;
};

const emptyProfile: TeacherProfile = {
  name: "",
  phone: "",
  email: "",
  gender: "",
  birthday: "",
  address: "",
  qualification: "",
  specialization: "",
  experience: "",
  introduction: "",
};

export default function TeacherProfilePage() {
  const [profile, setProfile] = useState<TeacherProfile>(emptyProfile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  const [avatar, setAvatar] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadProfile = async () => {
    try {
      const response = await fetch("/api/teacher/profile");
      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Không thể tải hồ sơ.");
        return;
      }

      const p = data.profile;

      setProfile({
        name: p.full_name || "",
        phone: p.phone || "",
        email: p.email || "",
        gender: p.gender || "",
        birthday: p.birthday
          ? String(p.birthday).slice(0, 10)
          : "",
        address: p.address || "",
        qualification: p.qualification || "",
        specialization: p.specialty || "",
        experience: p.experience || "",
        introduction: p.introduction || "",
      });

      setAvatar(p.avatar || "");
    } catch {
      setMessage("Không thể kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleChange = (
    field: keyof TeacherProfile,
    value: string
  ) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Vui lòng chọn tệp hình ảnh.");
      return;
    }

    if (file.size > 1024 * 1024) {
      setMessage("Ảnh không được vượt quá 1MB.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setAvatar(reader.result as string);
      setMessage("Đã chọn ảnh đại diện. Hãy nhấn Lưu hồ sơ để cập nhật.");
    };

    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!profile.name.trim()) {
      setMessage("Vui lòng nhập họ và tên.");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/teacher/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          avatar,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setMessage(data.message || "Không thể lưu hồ sơ.");
        return;
      }

      setEditing(false);
      setMessage("Đã lưu hồ sơ thành công!");
      await loadProfile();
    } catch {
      setMessage("Không thể kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const fields: {
    label: string;
    field: keyof TeacherProfile;
    type?: string;
    placeholder?: string;
  }[] = [
    { label: "Họ và tên", field: "name", placeholder: "Nhập họ và tên" },
    { label: "Số điện thoại", field: "phone", placeholder: "Nhập số điện thoại" },
    { label: "Email", field: "email", type: "email", placeholder: "Email tài khoản" },
    { label: "Ngày sinh", field: "birthday", type: "date" },
    { label: "Địa chỉ", field: "address", placeholder: "Nhập địa chỉ" },
    { label: "Trình độ học vấn", field: "qualification", placeholder: "Ví dụ: Cử nhân Ngôn ngữ Anh" },
    { label: "Chuyên môn", field: "specialization", placeholder: "Ví dụ: Tiếng Anh giao tiếp, IELTS..." },
    { label: "Kinh nghiệm giảng dạy", field: "experience", placeholder: "Ví dụ: 2 năm giảng dạy" },
  ];

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 p-8 text-center text-slate-600">
        Đang tải hồ sơ giáo viên...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <a
          href="/teacher"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Quay lại trang giáo viên
        </a>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              Hồ sơ cá nhân
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Quản lý thông tin và hồ sơ giảng dạy của bạn
            </p>
          </div>

          {!editing && (
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100">
                📷 Thay ảnh đại diện
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>

              <button
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                }}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                ✏️ Chỉnh sửa hồ sơ
              </button>
            </div>
          )}
        </div>

        {message && (
          <div className="mt-5 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
            {message}
          </div>
        )}

        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-4">
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-3xl">
              {avatar ? (
                <img
                  src={avatar}
                  alt="Ảnh đại diện giáo viên"
                  className="h-full w-full object-cover"
                />
              ) : (
                "👩‍🏫"
              )}
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {profile.name || "Giáo viên"}
              </h2>
              <p className="text-sm text-slate-500">
                {profile.specialization || "Chưa cập nhật chuyên môn"}
              </p>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {fields.map((item) => (
              <div key={item.field}>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  {item.label}
                </label>

                {editing && item.field !== "email" ? (
                  <input
                    type={item.type || "text"}
                    value={profile[item.field]}
                    onChange={(e) =>
                      handleChange(item.field, e.target.value)
                    }
                    placeholder={item.placeholder || ""}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  />
                ) : (
                  <div className="min-h-12 rounded-xl bg-slate-50 px-4 py-3 text-slate-700">
                    {profile[item.field] || "Chưa cập nhật"}
                  </div>
                )}
              </div>
            ))}

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Giới tính
              </label>

              {editing ? (
                <select
                  value={profile.gender}
                  onChange={(e) =>
                    handleChange("gender", e.target.value)
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option value="">Chọn giới tính</option>
                  <option value="Nữ">Nữ</option>
                  <option value="Nam">Nam</option>
                  <option value="Khác">Khác</option>
                </select>
              ) : (
                <div className="min-h-12 rounded-xl bg-slate-50 px-4 py-3 text-slate-700">
                  {profile.gender || "Chưa cập nhật"}
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Giới thiệu bản thân
              </label>

              {editing ? (
                <textarea
                  rows={4}
                  value={profile.introduction}
                  onChange={(e) =>
                    handleChange("introduction", e.target.value)
                  }
                  placeholder="Giới thiệu ngắn về bản thân và phương pháp giảng dạy..."
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                />
              ) : (
                <div className="min-h-24 whitespace-pre-wrap rounded-xl bg-slate-50 px-4 py-3 text-slate-700">
                  {profile.introduction || "Chưa cập nhật"}
                </div>
              )}
            </div>
          </div>

          {editing && (
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? "Đang lưu..." : "💾 Lưu hồ sơ"}
              </button>

              <button
                onClick={() => {
                  setEditing(false);
                  setMessage("");
                  loadProfile();
                }}
                disabled={saving}
                className="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
            </div>
          )}
        </section>

        <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
          Thông tin hồ sơ được lưu trong cơ sở dữ liệu và gắn với tài khoản giáo viên.
          Bạn có thể đăng nhập trên thiết bị khác để xem thông tin đã lưu.
        </div>
      </div>
    </main>
  );
}