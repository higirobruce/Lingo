"use client";

import { useState, useRef, useEffect } from "react";
import type { TutorContext } from "@/lib/ai/tutor";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const DIALECT_OPTIONS = [
  { code: "el-koine", name: "Koine Greek", dialect: "Koine" },
  { code: "el-modern", name: "Modern Greek", dialect: "Modern" },
];

const LEVEL_OPTIONS: Array<TutorContext["level"]> = ["beginner", "intermediate", "advanced"];

export default function TutorChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [langCode, setLangCode] = useState("el-koine");
  const [level, setLevel] = useState<TutorContext["level"]>("beginner");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userMessage: Message = { role: "user", content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    const selectedLang = DIALECT_OPTIONS.find((d) => d.code === langCode)!;
    const context: TutorContext = {
      languageCode: langCode,
      languageName: selectedLang.name,
      dialect: selectedLang.dialect,
      level,
    };

    const assistantMessage: Message = { role: "assistant", content: "" };
    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages, context }),
      });

      if (!res.ok || !res.body) throw new Error("Stream failed");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const raw = decoder.decode(value);
        const lines = raw.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") break;
          try {
            const { text } = JSON.parse(data);
            setMessages((prev) => {
              const updated = [...prev];
              updated[updated.length - 1] = {
                role: "assistant",
                content: updated[updated.length - 1].content + text,
              };
              return updated;
            });
          } catch {}
        }
      }
    } catch {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        };
        return updated;
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 max-w-3xl mx-auto w-full px-4 py-6 gap-4">
      {/* Settings bar */}
      <div className="flex flex-wrap gap-3 bg-white rounded-xl border border-gray-100 p-4">
        <div>
          <label className="text-xs text-gray-500 block mb-1">Dialect</label>
          <select
            value={langCode}
            onChange={(e) => setLangCode(e.target.value)}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5"
          >
            {DIALECT_OPTIONS.map((d) => (
              <option key={d.code} value={d.code}>{d.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 block mb-1">Level</label>
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value as TutorContext["level"])}
            className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 capitalize"
          >
            {LEVEL_OPTIONS.map((l) => (
              <option key={l} value={l} className="capitalize">{l}</option>
            ))}
          </select>
        </div>
        <div className="ml-auto flex items-end">
          <button
            onClick={() => setMessages([])}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Clear chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 min-h-[300px]">
        {messages.length === 0 && (
          <div className="text-center text-gray-400 mt-16">
            <div className="greek-text text-4xl mb-3">Χαῖρε!</div>
            <p className="text-sm">Ask me anything about Greek — grammar, vocabulary, or request an exercise.</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-brand-600 text-white rounded-br-sm"
                  : "bg-white border border-gray-100 text-gray-800 rounded-bl-sm"
              }`}
            >
              {msg.content}
              {msg.role === "assistant" && loading && i === messages.length - 1 && !msg.content && (
                <span className="animate-pulse">▊</span>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-3 bg-white rounded-xl border border-gray-200 p-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
          placeholder="Ask about Greek, request an exercise, or just say hello…"
          className="flex-1 focus:outline-none text-sm"
          disabled={loading}
        />
        <button
          onClick={sendMessage}
          disabled={loading || !input.trim()}
          className="btn-primary text-sm px-4 py-2"
        >
          {loading ? "…" : "Send"}
        </button>
      </div>
    </div>
  );
}
