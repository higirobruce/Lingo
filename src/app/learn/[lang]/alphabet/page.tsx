import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getLanguageConfig } from "@/languages/registry";
import AlphabetLesson from "@/components/lesson/AlphabetLesson";

interface Props {
  params: Promise<{ lang: string }>;
}

export default async function AlphabetPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  const { lang } = await params;
  const config = getLanguageConfig(lang);
  if (!config) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <a href="/dashboard" className="text-gray-400 hover:text-gray-600">← Back</a>
        <h1 className="font-bold text-lg">{config.name} — Alphabet</h1>
        <span className="text-sm text-gray-400 ml-auto">{config.accentSystem} accent system</span>
      </header>
      <AlphabetLesson config={config} />
    </div>
  );
}
