
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Profile = {
  fullName: string;
  email: string;
  phone: string;
  birthday: string;
  gender: string;
  address: string;
  parentName: string;
  parentPhone: string;
};

const initialProfile: Profile = {
  fullName: "",
  email: "",
  phone: "",
  birthday: "",
  gender: "",
  address: "",
  parentName: "",
  parentPhone: "",
};

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("pa_student_profile");

    if (saved) {
      try {
        setProfile({ ...initialProfile, ...JSON.parse(saved) });
      } catch {
        setProfile(initialProfile);
      }
    }
  }, []);

  const updateField = (field: keyof Profile, value: string) => {
    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const saveProfile = () => {
    localStorage.setItem("pa_student_profile", JSON.stringify(profile));
    localStorage.setItem("pa_student_name", profile.fullName || "Student");
    setEditing(false);
    setMessage("Your profile has been saved successfully!");
  };

  const inputClass =
    "w-full border border-slate-200 rounded-xl px-4 py-3 mt-2 outline-none focus:ring-2 focus:ring-blue-400";

  const renderField = (
    label: string,
    field: keyof Profile,
    type = "text"
  ) => (
    <div>
      <label className="text-sm font-medium text-slate-600">
        {label}
      </label>
      {editing ? (
        <input
          type={type}
          value={profile[field]}
          onChange={(e) => updateField(field, e.target.value)}
          className={inputClass}
        />
      ) : (
        <p className="mt-2 p-3 bg-slate-50 rounded-xl min-h-12">
          {profile[field] || "Not provided"}
        </p>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-blue-700 text-white px-6 py-7">
        <div className="max-w-5xl mx-auto">
          <Link href="/student" className="text-sm text-blue-100 hover:underline">
            ← Back to Student Home
          </Link>
          <h1 className="text-3xl font-bold mt-4">My Profile 👤</h1>
          <p className="text-blue-100 mt-2">
            Manage your personal information.
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto p-6">
        <div className="bg-white rounded-2xl shadow-sm p-6 md:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl font-bold">Personal Information</h2>
              <p className="text-sm text-slate-500 mt-1">
                Keep your information up to date.
              </p>
            </div>

            {!editing && (
              <button
                onClick={() => {
                  setMessage("");
                  setEditing(true);
                }}
                className="bg-blue-600 text-white px-5 py-2.5 rounded-xl hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderField("Full Name", "fullName")}
            {renderField("Email Address", "email", "email")}
            {renderField("Phone Number", "phone", "tel")}
            {renderField("Date of Birth", "birthday", "date")}

            <div>
              <label className="text-sm font-medium text-slate-600">
                Gender
              </label>
              {editing ? (
                <select
                  value={profile.gender}
                  onChange={(e) => updateField("gender", e.target.value)}
                  className={inputClass}
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              ) : (
                <p className="mt-2 p-3 bg-slate-50 rounded-xl min-h-12">
                  {profile.gender || "Not provided"}
                </p>
              )}
            </div>

            <div>
              <label className="text-sm font-medium text-slate-600">
                Address
              </label>
              {editing ? (
                <input
                  value={profile.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className={inputClass}
                />
              ) : (
                <p className="mt-2 p-3 bg-slate-50 rounded-xl min-h-12">
                  {profile.address || "Not provided"}
                </p>
              )}
            </div>
          </div>

          <div className="border-t my-8" />

          <h2 className="text-xl font-bold mb-6">Parent / Guardian</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderField("Parent / Guardian Name", "parentName")}
            {renderField("Parent / Guardian Phone", "parentPhone", "tel")}
          </div>

          {message && (
            <p className="text-green-600 text-sm mt-6">{message}</p>
          )}

          {editing && (
            <div className="flex gap-3 mt-8">
              <button
                onClick={saveProfile}
                className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
              >
                Save Changes
              </button>

              <button
                onClick={() => {
                  const saved = localStorage.getItem("pa_student_profile");
                  setProfile(saved ? JSON.parse(saved) : initialProfile);
                  setEditing(false);
                }}
                className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl hover:bg-slate-200"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        <footer className="text-center text-sm text-slate-400 py-8">
          PA English Platform • Student Profile
        </footer>
      </div>
    </main>
  );
}
