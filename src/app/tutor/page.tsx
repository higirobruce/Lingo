import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import TutorChat from "@/components/tutor/TutorChat";

export default async function TutorPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/login");

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <a href="/dashboard" className="text-gray-400 hover:text-gray-600">← Dashboard</a>
        <h1 className="font-bold text-lg">AI Tutor</h1>
      </header>
      <TutorChat />
    </div>
  );
}
