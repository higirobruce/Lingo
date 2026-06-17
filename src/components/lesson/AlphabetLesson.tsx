"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { LanguageConfig } from "@/languages/config/types";

interface Props {
  config: LanguageConfig;
}

export default function AlphabetLesson({ config }: Props) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [showTranslit, setShowTranslit] = useState(true);
  const [quizMode, setQuizMode] = useState(false);
  const [quizAnswer, setQuizAnswer] = useState("");
  const [quizResult, setQuizResult] = useState<"correct" | "wrong" | null>(null);

  const current = config.alphabet[activeIndex];
  const isLast = activeIndex === config.alphabet.length - 1;

  function checkAnswer() {
    const correct =
      quizAnswer.trim().toLowerCase() === current.transliteration.toLowerCase() ||
      quizAnswer.trim().toLowerCase() === current.name.toLowerCase();
    setQuizResult(correct ? "correct" : "wrong");
  }

  function next() {
    setQuizAnswer("");
    setQuizResult(null);
    if (!isLast) setActiveIndex((i) => i + 1);
  }

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      {/* Progress bar */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 bg-gray-200 rounded-full h-2">
          <div
            className="bg-brand-500 h-2 rounded-full transition-all"
            style={{ width: `${((activeIndex + 1) / config.alphabet.length) * 100}%` }}
          />
        </div>
        <span className="text-sm text-gray-400">{activeIndex + 1}/{config.alphabet.length}</span>
      </div>

      {/* Controls */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setQuizMode(false)}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium ${!quizMode ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-600"}`}
        >
          Study
        </button>
        <button
          onClick={() => setQuizMode(true)}
          className={`px-4 py-1.5 rounded-lg text-sm font-medium ${quizMode ? "bg-brand-600 text-white" : "bg-gray-100 text-gray-600"}`}
        >
          Quiz
        </button>
        {!quizMode && (
          <button
            onClick={() => setShowTranslit((v) => !v)}
            className="px-4 py-1.5 rounded-lg text-sm bg-gray-100 text-gray-600 ml-auto"
          >
            {showTranslit ? "Hide" : "Show"} transliteration
          </button>
        )}
      </div>

      {/* Letter card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeIndex}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center mb-6"
        >
          <div
            className="text-8xl mb-4 leading-none"
            style={{ fontFamily: config.fontFamily }}
          >
            {current.letter}
          </div>
          <div className="text-2xl font-bold mb-2">{current.name}</div>
          {showTranslit && !quizMode && (
            <>
              <div className="text-lg text-brand-600 font-mono mb-1">{current.transliteration}</div>
              <div className="text-gray-500">{current.sound}</div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Quiz input */}
      {quizMode && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-6">
          <p className="text-sm text-gray-600 mb-3">Type the transliteration or name of this letter:</p>
          <div className="flex gap-3">
            <input
              value={quizAnswer}
              onChange={(e) => { setQuizAnswer(e.target.value); setQuizResult(null); }}
              onKeyDown={(e) => e.key === "Enter" && !quizResult && checkAnswer()}
              className="flex-1 border border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              placeholder="Your answer…"
              disabled={!!quizResult}
            />
            {!quizResult ? (
              <button onClick={checkAnswer} className="btn-primary">Check</button>
            ) : (
              <button onClick={next} className="btn-primary">
                {isLast ? "Finish" : "Next"}
              </button>
            )}
          </div>
          {quizResult === "correct" && (
            <p className="text-green-600 font-semibold mt-3">Correct! {current.sound}</p>
          )}
          {quizResult === "wrong" && (
            <p className="text-red-500 mt-3">
              Not quite. The answer is <strong>{current.transliteration}</strong> ({current.sound})
            </p>
          )}
        </div>
      )}

      {/* Navigation */}
      {!quizMode && (
        <div className="flex justify-between">
          <button
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
            disabled={activeIndex === 0}
            className="btn-secondary disabled:opacity-30"
          >
            Previous
          </button>
          <button
            onClick={() => setActiveIndex((i) => Math.min(config.alphabet.length - 1, i + 1))}
            disabled={isLast}
            className="btn-primary"
          >
            {isLast ? "Complete!" : "Next"}
          </button>
        </div>
      )}

      {/* Alphabet grid */}
      <div className="mt-10">
        <p className="text-xs text-gray-400 mb-3 uppercase tracking-wide">All letters</p>
        <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
          {config.alphabet.map((entry, i) => (
            <button
              key={i}
              onClick={() => { setActiveIndex(i); setQuizAnswer(""); setQuizResult(null); }}
              className={`rounded-lg p-2 text-center transition-colors ${
                i === activeIndex
                  ? "bg-brand-600 text-white"
                  : "bg-gray-100 hover:bg-gray-200 text-gray-700"
              }`}
              style={{ fontFamily: config.fontFamily }}
            >
              <div className="text-lg leading-none">{entry.letter.split(" ")[0]}</div>
              <div className="text-xs mt-0.5 opacity-70">{entry.transliteration}</div>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
