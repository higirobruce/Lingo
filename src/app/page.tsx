import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-brand-900 to-brand-700 text-white">
      {/* Nav */}
      <nav className="max-w-6xl mx-auto px-6 py-5 flex justify-between items-center">
        <span className="text-2xl font-bold tracking-tight">
          Lingo <span className="greek-text text-brand-200">Λόγος</span>
        </span>
        <div className="flex gap-3">
          <Link href="/auth/login" className="px-4 py-2 rounded-lg text-brand-100 hover:text-white transition-colors">
            Sign in
          </Link>
          <Link href="/auth/register" className="btn-primary bg-white text-brand-700 hover:bg-brand-50">
            Get started free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="greek-text-lg text-brand-200 mb-4">
          Ἀρχὴ σοφίας ἐπιθυμία παιδείας
        </div>
        <p className="text-sm transliteration text-brand-300 mb-10">
          "The beginning of wisdom is the desire for learning"
        </p>
        <h1 className="text-5xl font-bold leading-tight mb-6">
          Learn Greek the right way
        </h1>
        <p className="text-xl text-brand-200 max-w-2xl mx-auto mb-10">
          Master both <strong>Koine Greek</strong> — the language of the New Testament and ancient texts —
          and <strong>Modern Greek</strong>. Reading, writing, vocabulary, and grammar — all in one place.
        </p>
        <Link href="/auth/register" className="inline-block bg-white text-brand-700 font-bold text-lg px-8 py-4 rounded-xl hover:bg-brand-50 transition-colors shadow-lg">
          Start learning for free
        </Link>
      </section>

      {/* Feature cards */}
      <section className="max-w-5xl mx-auto px-6 pb-20 grid md:grid-cols-3 gap-6">
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl greek-text mb-3">Αα</div>
          <h3 className="font-bold text-lg mb-2">Alphabet & Script</h3>
          <p className="text-brand-200 text-sm">Learn every letter with stroke guides, pronunciation, and sound examples.</p>
        </div>
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">📖</div>
          <h3 className="font-bold text-lg mb-2">Reading & Grammar</h3>
          <p className="text-brand-200 text-sm">Work through real Koine texts (NT, LXX) or Modern Greek passages with full support.</p>
        </div>
        <div className="bg-white/10 backdrop-blur rounded-2xl p-6 text-center">
          <div className="text-4xl mb-3">💬</div>
          <h3 className="font-bold text-lg mb-2">AI Tutor</h3>
          <p className="text-brand-200 text-sm">Chat with an AI tutor that explains grammar, corrects your answers, and generates exercises.</p>
        </div>
      </section>
    </main>
  );
}
