import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { calculateNextReview } from "@/lib/srs/algorithm";

// GET /api/vocab?lang=el-koine&due=true
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const langCode = searchParams.get("lang");
  const dueOnly = searchParams.get("due") === "true";

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const language = langCode
    ? await prisma.language.findUnique({ where: { code: langCode } })
    : null;

  if (dueOnly) {
    const due = await prisma.userVocabSRS.findMany({
      where: {
        profileId: profile.id,
        nextReview: { lte: new Date() },
        ...(language ? { vocab: { languageId: language.id } } : {}),
      },
      include: { vocab: true },
      take: 20,
    });
    return NextResponse.json(due);
  }

  const entries = await prisma.vocabEntry.findMany({
    where: language ? { languageId: language.id } : {},
    take: 50,
  });
  return NextResponse.json(entries);
}

// POST /api/vocab — record SRS review result
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { vocabId, quality } = await req.json() as { vocabId: string; quality: number };

  const profile = await prisma.userProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

  const existing = await prisma.userVocabSRS.findUnique({
    where: { profileId_vocabId: { profileId: profile.id, vocabId } },
  });

  const current = {
    interval: existing?.interval ?? 1,
    easeFactor: existing?.easeFactor ?? 2.5,
    repetitions: existing?.repetitions ?? 0,
  };

  const next = calculateNextReview(current, quality);

  const srs = await prisma.userVocabSRS.upsert({
    where: { profileId_vocabId: { profileId: profile.id, vocabId } },
    create: {
      profileId: profile.id,
      vocabId,
      ...next,
      lastScore: quality,
    },
    update: {
      ...next,
      lastScore: quality,
    },
  });

  return NextResponse.json(srs);
}
