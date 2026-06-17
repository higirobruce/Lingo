import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
    include: { activeLang: true },
  });

  const languages = await prisma.language.findMany({ where: { isActive: true } });

  const recentProgress = await prisma.userProgress.findMany({
    where: { profile: { userId: session.user.id } },
    include: { lesson: true },
    orderBy: { completedAt: "desc" },
    take: 5,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold text-brand-700">Lingo</Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{session.user.name ?? session.user.email}</span>
          <span className="bg-gold-100 text-gold-600 text-xs font-bold px-3 py-1 rounded-full">
            {profile?.xp ?? 0} XP
          </span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back{session.user.name ? `, ${session.user.name}` : ""}!
        </h1>
        <p className="text-gray-500 mb-10">Pick up where you left off.</p>

        {/* Language selection */}
        <section className="mb-10">
          <h2 className="text-lg font-semibold mb-4">Choose your language</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {languages.map((lang) => (
              <Link
                key={lang.id}
                href={`/learn/${lang.code}/alphabet`}
                className={`card-lesson flex items-center gap-4 ${
                  profile?.activeLangId === lang.id ? "ring-2 ring-brand-500" : ""
                }`}
              >
                <div className="greek-text-lg w-14 text-center text-brand-600">
                  {lang.code === "el-koine" ? "Κ" : "Μ"}
                </div>
                <div>
                  <div className="font-bold">{lang.name}</div>
                  <div className="text-sm text-gray-500">{lang.nativeName}</div>
                </div>
                {profile?.activeLangId === lang.id && (
                  <span className="ml-auto text-xs text-brand-600 font-semibold">Active</span>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* Recent activity */}
        {recentProgress.length > 0 && (
          <section className="mb-10">
            <h2 className="text-lg font-semibold mb-4">Recent lessons</h2>
            <div className="space-y-2">
              {recentProgress.map((p) => (
                <div key={p.id} className="bg-white rounded-xl border border-gray-100 px-5 py-3 flex justify-between items-center">
                  <span className="text-sm font-medium">{p.lesson.title}</span>
                  <span className="text-xs text-gray-400">{p.score}% · {new Date(p.completedAt).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quick actions */}
        <section className="grid sm:grid-cols-3 gap-4">
          <Link href="/learn/el-koine/alphabet" className="card-lesson text-center">
            <div className="text-3xl greek-text mb-2">Αα</div>
            <div className="font-semibold">Koine Alphabet</div>
            <div className="text-xs text-gray-400 mt-1">Start from the beginning</div>
          </Link>
          <Link href="/learn/el-modern/alphabet" className="card-lesson text-center">
            <div className="text-3xl greek-text mb-2">Αα</div>
            <div className="font-semibold">Modern Alphabet</div>
            <div className="text-xs text-gray-400 mt-1">Contemporary pronunciation</div>
          </Link>
          <Link href="/tutor" className="card-lesson text-center">
            <div className="text-3xl mb-2">💬</div>
            <div className="font-semibold">AI Tutor</div>
            <div className="text-xs text-gray-400 mt-1">Chat and practice</div>
          </Link>
        </section>
      </main>
    </div>
  );
}
