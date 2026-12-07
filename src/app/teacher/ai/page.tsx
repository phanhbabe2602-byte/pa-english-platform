
"use client";

import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

const tools = [
  "Lesson Plan",
  "Presentation Slides",
  "Exercises",
  "Explain Grammar",
  "Teaching Tips",
  "Homework",
];

export default function TeacherAIPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello, Teacher! 👋 I'm your PA English AI Assistant. I can help you prepare lessons, create exercises, explain grammar and support your teaching. What would you like to do today?",
    },
  ]);

  const [message, setMessage] = useState("");
  const [mode, setMode] = useState("Teaching Assistant");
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
          content: `Sorry, I couldn't connect to the AI Assistant. ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <a
          href="/teacher"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Back to Teacher Dashboard
        </a>

        <div className="mb-6 mt-4">
          <h1 className="text-3xl font-bold text-slate-900">
            AI Teaching Assistant
          </h1>
          <p className="mt-2 text-slate-500">
            Your intelligent assistant for English teaching
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
          <span className="font-medium text-slate-700">
            Working mode:
          </span>

          <select
            value={mode}
            onChange={(event) => setMode(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-slate-700"
          >
            <option>Teaching Assistant</option>
            <option>Lesson Plan</option>
            <option>Presentation Slides</option>
            <option>Exercises</option>
            <option>Explain Grammar</option>
            <option>Teaching Tips</option>
            <option>Homework</option>
          </select>

          <span className="ml-auto text-sm text-green-600">
            ● Ready
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-[240px_1fr]">
          <aside className="rounded-xl bg-white p-4 shadow-sm">
            <h2 className="mb-4 font-bold text-slate-800">
              Teaching Tools
            </h2>

            <div className="space-y-2">
              {tools.map((tool) => (
                <button
                  key={tool}
                  onClick={() => setMode(tool)}
                  className={`w-full rounded-lg p-3 text-left text-sm hover:bg-blue-50 ${
                    mode === tool
                      ? "bg-blue-50 font-semibold text-blue-700"
                      : "bg-slate-50 text-slate-700"
                  }`}
                >
                  {tool}
                </button>
              ))}
            </div>
          </aside>

          <section className="flex min-h-[650px] flex-col overflow-hidden rounded-xl bg-white shadow-sm">
            <div className="border-b p-4">
              <h2 className="font-bold text-slate-800">
                🤖 PA ENGLISH AI ASSISTANT
              </h2>
              <p className="text-xs text-green-600">
                Powered by local Qwen AI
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
                        🤖 AI ASSISTANT
                      </div>
                    )}
                    {item.content}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="rounded-xl bg-slate-100 p-4 text-sm text-slate-500">
                  🤖 AI is preparing your response...
                </div>
              )}
            </div>

            <div className="border-t p-4">
              <div className="mb-3 flex flex-wrap gap-2">
                {[
                  "Create a 45-minute English lesson plan for Grade 6.",
                  "Create 10 grammar exercises about Present Simple.",
                  "Explain the difference between Present Simple and Present Continuous.",
                  "Give me teaching tips for weak English learners.",
                ].map((suggestion) => (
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
                  placeholder="Ask your AI teaching assistant..."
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
