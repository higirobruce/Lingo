import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  // Seed languages
  const elKoine = await prisma.language.upsert({
    where: { code: "el-koine" },
    update: {},
    create: {
      code: "el-koine",
      name: "Koine Greek",
      nativeName: "Ἑλληνική",
      script: "Greek",
      direction: "ltr",
      isActive: true,
    },
  });

  const elModern = await prisma.language.upsert({
    where: { code: "el-modern" },
    update: {},
    create: {
      code: "el-modern",
      name: "Modern Greek",
      nativeName: "Νέα Ελληνικά",
      script: "Greek",
      direction: "ltr",
      isActive: true,
    },
  });

  // Seed Koine vocabulary (Biblical/Hellenistic)
  const koineVocab = [
    { word: "λόγος", transliteration: "logos", translation: "word, reason, message", partOfSpeech: "noun", tags: ["biblical", "theology"] },
    { word: "θεός", transliteration: "theos", translation: "God, god", partOfSpeech: "noun", tags: ["biblical", "theology"] },
    { word: "ἀγάπη", transliteration: "agapē", translation: "love (unconditional)", partOfSpeech: "noun", tags: ["biblical", "virtue"] },
    { word: "πίστις", transliteration: "pistis", translation: "faith, trust, belief", partOfSpeech: "noun", tags: ["biblical", "virtue"] },
    { word: "χάρις", transliteration: "charis", translation: "grace, favor", partOfSpeech: "noun", tags: ["biblical", "theology"] },
    { word: "ἄνθρωπος", transliteration: "anthrōpos", translation: "human being, person, man", partOfSpeech: "noun", tags: ["common"] },
    { word: "κόσμος", transliteration: "kosmos", translation: "world, order, universe", partOfSpeech: "noun", tags: ["common", "biblical"] },
    { word: "ζωή", transliteration: "zōē", translation: "life", partOfSpeech: "noun", tags: ["common", "biblical"] },
    { word: "ἀλήθεια", transliteration: "alētheia", translation: "truth", partOfSpeech: "noun", tags: ["biblical", "philosophy"] },
    { word: "εἰρήνη", transliteration: "eirēnē", translation: "peace", partOfSpeech: "noun", tags: ["biblical", "virtue"] },
    { word: "βασιλεία", transliteration: "basileia", translation: "kingdom, reign", partOfSpeech: "noun", tags: ["biblical"] },
    { word: "ψυχή", transliteration: "psychē", translation: "soul, life, self", partOfSpeech: "noun", tags: ["biblical", "philosophy"] },
    { word: "καρδία", transliteration: "kardia", translation: "heart", partOfSpeech: "noun", tags: ["common", "biblical"] },
    { word: "νόμος", transliteration: "nomos", translation: "law, custom", partOfSpeech: "noun", tags: ["biblical", "law"] },
    { word: "ἁμαρτία", transliteration: "hamartia", translation: "sin, missing the mark", partOfSpeech: "noun", tags: ["biblical", "theology"] },
  ];

  for (const vocab of koineVocab) {
    await prisma.vocabEntry.upsert({
      where: { id: `koine-${vocab.word}` },
      update: {},
      create: { id: `koine-${vocab.word}`, languageId: elKoine.id, ...vocab },
    });
  }

  // Seed Modern Greek vocabulary
  const modernVocab = [
    { word: "γεια", transliteration: "geia", translation: "hello / goodbye (informal)", partOfSpeech: "interjection", tags: ["greetings", "daily"] },
    { word: "ευχαριστώ", transliteration: "efharistó", translation: "thank you", partOfSpeech: "verb", tags: ["greetings", "daily"] },
    { word: "παρακαλώ", transliteration: "parakaló", translation: "please / you're welcome", partOfSpeech: "verb", tags: ["greetings", "daily"] },
    { word: "ναι", transliteration: "ne", translation: "yes", partOfSpeech: "particle", tags: ["basic", "daily"] },
    { word: "όχι", transliteration: "óhi", translation: "no", partOfSpeech: "particle", tags: ["basic", "daily"] },
    { word: "σπίτι", transliteration: "spíti", translation: "house, home", partOfSpeech: "noun", tags: ["daily", "places"] },
    { word: "νερό", transliteration: "neró", translation: "water", partOfSpeech: "noun", tags: ["daily", "food"] },
    { word: "φαγητό", transliteration: "fayitó", translation: "food, meal", partOfSpeech: "noun", tags: ["daily", "food"] },
    { word: "φίλος", transliteration: "fílos", translation: "friend", partOfSpeech: "noun", tags: ["daily", "people"] },
    { word: "αγάπη", transliteration: "agápi", translation: "love", partOfSpeech: "noun", tags: ["emotions", "daily"] },
    { word: "δουλειά", transliteration: "douliá", translation: "work, job", partOfSpeech: "noun", tags: ["daily", "work"] },
    { word: "χρόνος", transliteration: "hhrónos", translation: "time, year", partOfSpeech: "noun", tags: ["time", "daily"] },
    { word: "καλός", transliteration: "kalós", translation: "good, nice, fine", partOfSpeech: "adjective", tags: ["basic", "daily"] },
    { word: "μεγάλος", transliteration: "megálos", translation: "big, large, great", partOfSpeech: "adjective", tags: ["basic"] },
    { word: "μικρός", transliteration: "mikrós", translation: "small, little, young", partOfSpeech: "adjective", tags: ["basic"] },
  ];

  for (const vocab of modernVocab) {
    await prisma.vocabEntry.upsert({
      where: { id: `modern-${vocab.word}` },
      update: {},
      create: { id: `modern-${vocab.word}`, languageId: elModern.id, ...vocab },
    });
  }

  // Seed alphabet lessons
  await prisma.lesson.upsert({
    where: { id: "lesson-koine-alphabet-1" },
    update: {},
    create: {
      id: "lesson-koine-alphabet-1",
      languageId: elKoine.id,
      moduleType: "alphabet",
      level: 1,
      order: 1,
      title: "The Greek Alphabet (Koine)",
      description: "Learn all 24 letters of the Koine Greek alphabet with Erasmian pronunciation.",
      content: { type: "alphabet" },
      isPublished: true,
    },
  });

  await prisma.lesson.upsert({
    where: { id: "lesson-modern-alphabet-1" },
    update: {},
    create: {
      id: "lesson-modern-alphabet-1",
      languageId: elModern.id,
      moduleType: "alphabet",
      level: 1,
      order: 1,
      title: "The Greek Alphabet (Modern)",
      description: "Learn all 24 letters with modern Greek monotonic pronunciation.",
      content: { type: "alphabet" },
      isPublished: true,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
