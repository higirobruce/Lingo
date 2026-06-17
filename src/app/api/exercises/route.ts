import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { generateExercise, gradeFreeTextAnswer, type TutorContext } from "@/lib/ai/tutor";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { action, ...payload } = await req.json();

  if (action === "generate") {
    const { lessonTopic, exerciseType, context } = payload as {
      lessonTopic: string;
      exerciseType: "multiple_choice" | "transliterate" | "write" | "match";
      context: TutorContext;
    };
    const exercise = await generateExercise(lessonTopic, exerciseType, context);
    return NextResponse.json(exercise);
  }

  if (action === "grade") {
    const { question, studentAnswer, correctAnswer, context } = payload as {
      question: string;
      studentAnswer: string;
      correctAnswer: string;
      context: TutorContext;
    };
    const result = await gradeFreeTextAnswer(question, studentAnswer, correctAnswer, context);
    return NextResponse.json(result);
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}
