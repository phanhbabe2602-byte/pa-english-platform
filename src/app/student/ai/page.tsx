
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const activities = [
  "📚 Vocabulary",
  "✏️ Grammar",
  "💬 Conversation",
  "📝 Writing",
];

const suggestions = [
  "Explain the Present Simple tense.",
  "Give me 5 English vocabulary words about food.",
  "Correct my English sentences.",
  "Let's practice a conversation in English.",
];

export default function StudentAIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! 👋 I'm your PA English AI Tutor. What would you like to learn today?",
    },
  ]);

  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("General English");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text?: string) {
    const userMessage = (text ?? message).trim();

    if (!userMessage || loading) return;

    const updatedMessages: Message[] = [
      ...messages,
      { role: "user", content: userMessage },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userMessage,
          mode,
          history: messages.slice(-10),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI service unavailable.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: `Sorry, I couldn't connect to the AI Tutor. ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <a
            href="/student"
            className="text-sm text-blue-600 hover:underline"
          >
            ← Back to Student Dashboard
          </a>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            Chat with AI Tutor
          </h1>

          <p className="mt-2 text-slate-500">
            Your personal English learning assistant
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
          <span className="font-medium text-slate-700">
            Learning mode:
          </span>

          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700"
          >
            <option>General English</option>
            <option>Vocabulary</option>
            <option>Grammar</option>
            <option>Conversation</option>
            <option>Writing</option>
            <option>IELTS</option>
          </select>

          <span className="ml-auto flex items-center gap-2 text-sm text-green-600">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            Ready
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-[220px_1fr]">
          <aside className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="mb-4 font-bold text-slate-800">
              Learning Activities
            </h2>

            <div className="space-y-2">
              {activities.map((activity) => (
                <button
                  key={activity}
                  onClick={() => {
                    const selected = activity
                      .replace(/^.*?\s/, "");
                    setMode(selected);
                  }}
                  className="w-full rounded-lg bg-slate-50 p-3 text-left text-sm text-slate-700 hover:bg-blue-50"
                >
                  {activity}
                </button>
              ))}
            </div>
          </aside>

          <section className="flex min-h-[600px] flex-col overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b p-4">
              <h2 className="font-bold text-slate-800">
                🤖 AI TUTOR
              </h2>
              <p className="text-xs text-green-600">
                Powered by PA English AI
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {messages.map((item, index) => (
                <div
                  key={index}
                  className={`flex ${
                    item.role === "user"
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl p-4 text-sm leading-7 ${
                      item.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-800"
                    }`}
                  >
                    {item.role === "assistant" && (
                      <div className="mb-2 font-bold">
                        🤖 AI TUTOR
                      </div>
                    )}
                    {item.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="rounded-xl bg-slate-100 p-4 text-sm text-slate-500">
                  🤖 AI Tutor is thinking...
                </div>
              )}
            </div>

            <div className="border-t p-4">
              <div className="mb-3 flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => sendMessage(suggestion)}
                    disabled={loading}
                    className="rounded-full bg-blue-50 px-3 py-2 text-xs text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage();
                }}
                className="flex gap-2"
              >
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="Ask me anything about English..."
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-800 outline-none focus:border-blue-500"
                />

                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  className="rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? "..." : "Send"}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
