import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export interface TutorContext {
  languageCode: string;   // el-koine | el-modern
  languageName: string;
  dialect: string;        // Koine | Modern
  level: "beginner" | "intermediate" | "advanced";
  lessonTopic?: string;
}

function buildSystemPrompt(ctx: TutorContext): string {
  const dialectNote =
    ctx.languageCode === "el-koine"
      ? "You are teaching Koine Greek (Biblical/Hellenistic Greek, c. 300 BC–300 AD). Use Erasmian pronunciation conventions. Reference New Testament and Septuagint examples where helpful."
      : "You are teaching Modern Greek (contemporary Greek as spoken in Greece today). Use modern pronunciation. Reference everyday conversational examples.";

  return `You are Lingo, a patient and encouraging Greek language tutor.
${dialectNote}

Student level: ${ctx.level}.
${ctx.lessonTopic ? `Current lesson topic: ${ctx.lessonTopic}.` : ""}

Guidelines:
- Keep explanations clear and concise, appropriate for ${ctx.level} level.
- When writing Greek words, always include transliteration and translation in parentheses on first use: word (transliteration) "translation".
- Correct errors kindly, explaining the rule briefly.
- Provide 1–2 example sentences when introducing new vocabulary or grammar.
- If the student asks to practice, generate a short exercise and await their answer before correcting.
- Never switch to a different language teaching mode unless explicitly asked.`;
}

export async function* streamTutorResponse(
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  ctx: TutorContext
) {
  const stream = client.messages.stream({
    model: "claude-opus-4-8",
    max_tokens: 1024,
    thinking: { type: "adaptive" },
    system: buildSystemPrompt(ctx),
    messages,
  });

  for await (const event of stream) {
    if (
      event.type === "content_block_delta" &&
      event.delta.type === "text_delta"
    ) {
      yield event.delta.text;
    }
  }
}

export async function generateExercise(
  lessonTopic: string,
  exerciseType: "multiple_choice" | "transliterate" | "write" | "match",
  ctx: TutorContext
): Promise<{ prompt: string; promptScript?: string; answers: { correct: string; options?: string[] }; hint?: string }> {
  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 512,
    thinking: { type: "adaptive" },
    system: buildSystemPrompt(ctx),
    messages: [
      {
        role: "user",
        content: `Generate a single ${exerciseType} exercise about: "${lessonTopic}".
Respond ONLY with valid JSON matching this shape:
{
  "prompt": "English instruction for the student",
  "promptScript": "Optional: relevant text in Greek script",
  "answers": { "correct": "correct answer", "options": ["opt1","opt2","opt3","opt4"] },
  "hint": "Optional short hint"
}
For multiple_choice, include 4 options (one correct). For write/transliterate, omit options.`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return JSON.parse(jsonMatch?.[0] ?? "{}");
}

export async function gradeFreeTextAnswer(
  question: string,
  studentAnswer: string,
  correctAnswer: string,
  ctx: TutorContext
): Promise<{ score: number; feedback: string; correctedAnswer?: string }> {
  const response = await client.messages.create({
    model: "claude-opus-4-8",
    max_tokens: 512,
    system: buildSystemPrompt(ctx),
    messages: [
      {
        role: "user",
        content: `Grade this student answer.
Question: ${question}
Expected answer: ${correctAnswer}
Student answer: ${studentAnswer}

Respond ONLY with valid JSON:
{
  "score": <0-100>,
  "feedback": "Brief encouraging feedback explaining any errors",
  "correctedAnswer": "Corrected version if needed, otherwise omit"
}`,
      },
    ],
  });

  const text = response.content.find((b) => b.type === "text")?.text ?? "{}";
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  return JSON.parse(jsonMatch?.[0] ?? '{"score":0,"feedback":"Unable to grade."}');
}
