
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để sử dụng AI." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();

    const { message, mode, history } = body;
    const allowedModes: Record<string, string[]> = {
  admin: [
    "General English",
    "Teaching Assistant",
    "Lesson Plan",
    "Presentation Slides",
    "Exercises",
    "Explain Grammar",
    "Teaching Tips",
    "Homework",
    "Vocabulary",
    "Grammar",
    "Conversation",
    "Writing",
    "IELTS",
  ],
  teacher: [
    "Teaching Assistant",
    "Lesson Plan",
    "Presentation Slides",
    "Exercises",
    "Explain Grammar",
    "Teaching Tips",
    "Homework",
  ],
  student: [
    "General English",
    "Vocabulary",
    "Grammar",
    "Conversation",
    "Writing",
    "IELTS",
  ],
};

const selectedMode =
  typeof mode === "string" ? mode : "";

if (!allowedModes[user.role]?.includes(selectedMode)) {
  return NextResponse.json(
    { error: "Bạn không có quyền sử dụng chế độ AI này." },
    { status: 403 }
  );
}
const safeHistory = Array.isArray(history)
  ? history
      .filter(
        (item: any) =>
          item &&
          (item.role === "user" || item.role === "assistant") &&
          typeof item.content === "string"
      )
      .slice(-20)
      .map((item: any) => ({
        role: item.role,
        content: item.content.slice(0, 4000),
      }))
  : [];
  if (!message || typeof message !== "string" || !message.trim()) {
  return NextResponse.json(
    { error: "Please enter a message." },
    { status: 400 }
  );
}

if (message.length > 4000) {
  return NextResponse.json(
    { error: "Message must not exceed 4000 characters." },
    { status: 400 }
  );
}

    const apiKey = process.env.AI_API_KEY;
    const apiUrl = process.env.AI_API_URL;
    const model = process.env.AI_MODEL;

    if (!apiKey || !apiUrl || !model) {
      return NextResponse.json(
        {
          error:
            "AI has not been configured yet. Please contact the administrator.",
        },
        { status: 503 }
      );
    }

    const messages = [
      {
        role: "system",
        content:
          "You are PA English, a friendly and professional English teaching assistant. Help students learn English with clear explanations, examples, corrections and encouragement. Adapt your language to the student's level.",
      },
      ...safeHistory,
      {
        role: "user",
        content: `Learning mode: ${selectedMode}\n\n${message}`,
      },
    ];

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "The AI service is currently unavailable." },
        { status: 502 }
      );
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return NextResponse.json(
        { error: "The AI did not return a response." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      reply,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
