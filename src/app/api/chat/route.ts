import { NextRequest, NextResponse } from "next/server";
import { portfolioChatSystemPrompt } from "@/lib/portfolio-chat-prompt";
import {
  getChatClientIp,
  limitChatRequests,
  rateLimitHeaders,
  retryAfterSeconds,
  validateChatPayload,
} from "@/lib/chat-rate-limit";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash-lite";

function getGeminiUrl() {
  return `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
}

interface GeminiMessage {
  role: "user" | "model";
  parts: { text: string }[];
}

export async function POST(req: NextRequest) {
  try {
    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Missing Gemini API key" },
        { status: 500 }
      );
    }

    const ip = getChatClientIp(req) || "anonymous";
    const limited = await limitChatRequests(ip);

    if (!limited.ok) {
      return NextResponse.json(
        {
          error:
            "The assistant is not configured on this deployment. Try again later or use the contact links on the site.",
        },
        { status: 503 }
      );
    }

    const rate = limited.outcome;
    const rateHdr = rateLimitHeaders(rate);

    if (!rate.success) {
      return NextResponse.json(
        {
          error:
            "Too many messages in a short time. Please wait a few seconds and try again.",
        },
        {
          status: 429,
          headers: {
            ...rateHdr,
            "Retry-After": String(retryAfterSeconds(rate)),
          },
        }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400, headers: rateHdr }
      );
    }

    const payload = validateChatPayload(
      (body as { messages?: unknown }).messages
    );

    if (!payload.ok) {
      return NextResponse.json(
        { error: payload.error },
        { status: 400, headers: rateHdr }
      );
    }

    const { messages } = payload;

    // Convert to Gemini format
    const geminiMessages: GeminiMessage[] = messages.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }));

    const requestBody = JSON.stringify({
      system_instruction: {
        parts: [{ text: portfolioChatSystemPrompt }],
      },
      contents: geminiMessages,
      generationConfig: {
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 2048,
        stopSequences: [],
      },
    });

    const response = await fetch(getGeminiUrl(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": GEMINI_API_KEY,
      },
      body: requestBody,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Gemini API error (${GEMINI_MODEL}):`, errorText);

      if (response.status === 429) {
        return NextResponse.json(
          {
            error:
              "The AI assistant is temporarily busy. Please try again in a moment.",
          },
          { status: 429, headers: rateHdr }
        );
      }

      return NextResponse.json(
        { error: "Failed to get AI response" },
        { status: 500, headers: rateHdr }
      );
    }

    const data = await response.json();
    
    // Check if response was blocked or incomplete
    if (data?.candidates?.[0]?.finishReason === "MAX_TOKENS") {
      console.warn("Response was truncated due to max tokens limit");
    }
    
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ??
      "Sorry, I couldn't generate a response right now.";

    return NextResponse.json({ reply }, { headers: rateHdr });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
