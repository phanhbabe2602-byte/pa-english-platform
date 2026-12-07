
const roles = [
  {
    title: "ADMINISTRATOR",
    subtitle: "Quản trị hệ thống",
    description:
      "Quản lý học viên, giáo viên, lớp học, lịch học, học phí và báo cáo.",
    icon: "⚙️",
    href: "/admin",
  },
  {
    title: "TEACHER",
    subtitle: "Không gian giáo viên",
    description:
      "Quản lý lịch dạy, giáo án, bài giảng, đáp án và theo dõi học viên.",
    icon: "👩‍🏫",
    href: "/teacher",
  },
  {
    title: "STUDENT",
    subtitle: "Không gian học viên",
    description:
      "Tham gia lớp học, xem bài giảng, làm bài tập và luyện tập với AI.",
    icon: "📚",
    href: "/student",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <header className="border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold text-blue-900">
              PA English Platform
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Learn • Teach • Grow
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-800">
            ENGLISH LEARNING SYSTEM
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="mb-4 text-sm font-bold uppercase tracking-widest text-blue-700">
          Welcome to PA English
        </p>

        <h2 className="mx-auto max-w-3xl text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
          Learn English. Build Your Future.
        </h2>

        <p className="mx-auto mt-6 max-w-2xl leading-7 text-slate-600">
          A modern learning platform connecting administrators,
          teachers and students in one learning environment.
        </p>

        <div className="mt-14 grid gap-7 text-left md:grid-cols-3">
          {roles.map((role) => (
            <a
              key={role.href}
              href={role.href}
              className="group rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-4xl">
                {role.icon}
              </div>

              <h3 className="text-xl font-bold text-slate-900">
                {role.title}
              </h3>

              <p className="mt-2 font-semibold text-blue-700">
                {role.subtitle}
              </p>

              <p className="mt-5 min-h-20 text-sm leading-7 text-slate-600">
                {role.description}
              </p>

              <div className="mt-7 font-semibold text-blue-700">
                Enter workspace →
              </div>
            </a>
          ))}
        </div>
      </section>

      <footer className="border-t bg-white px-6 py-7 text-center text-sm text-slate-500">
        © 2026 PA English Platform. All rights reserved.
      </footer>
    </main>
  );
}