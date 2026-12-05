import { NextRequest, NextResponse } from "next/server";
import { buildPortfolioChatPrompt } from "@/lib/portfolio-chat-prompt";
import { getChatArticles, getChatCards } from "@/lib/portfolio-chat-content";
import {
  CHAT_DRAFT_CHARS,
  CHAT_MEMORY_CHARS,
  CHAT_RECENT_MESSAGES,
  CHAT_STREAM_TYPE,
  type ChatReply,
  type ChatStreamEvent,
} from "@/lib/portfolio-chat";
import {
  getChatClientIp,
  limitChatRequests,
  rateLimitHeaders,
  retryAfterSeconds,
  validateChatPayload,
} from "@/lib/chat-rate-limit";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash-lite";
const replySchema = {
  type: "OBJECT",
  propertyOrdering: ["reply", "language", "cards", "draft", "memory"],
  required: ["reply", "language", "cards", "draft", "memory"],
  properties: {
    reply: { type: "STRING" },
    language: { type: "STRING", enum: ["ar", "en"] },
    cards: { type: "ARRAY", items: { type: "STRING" }, maxItems: 3 },
    draft: { type: "STRING" },
    memory: { type: "STRING" },
  },
};

type GeminiResponse = {
  candidates?: {
    finishReason?: string;
    content?: { parts?: { text?: string; thought?: boolean }[] };
  }[];
};

function visibleText(response: GeminiResponse) {
  return response.candidates?.[0]?.content?.parts
    ?.filter((part) => !part.thought)
    .map((part) => part.text ?? "").join("") ?? "";
}

function streamedReply(output: string) {
  // The schema emits reply first. Match only complete characters and escapes
  // from that JSON string, so incomplete escapes and action fields stay hidden.
  const partial = output.match(/^\s*\{\s*"reply"\s*:\s*"((?:[^"\\]|\\(?:u[\da-fA-F]{4}|["\\/bfnrt]))*)/)?.[1];
  if (!partial) return "";
  const decoded: string = JSON.parse(`"${partial}"`);
  // A pair of escaped UTF-16 surrogates can be split across provider chunks.
  return decoded.replace(/[\uD800-\uDBFF]$/, "");
}

function completedReply(
  output: string,
  articles: ReturnType<typeof getChatArticles>,
  previousMemory: string,
  question: string,
  locale: "ar" | "en",
): ChatReply {
  const metadata: { reply?: unknown; language?: unknown; cards?: unknown; memory?: unknown; draft?: unknown } = JSON.parse(output);
  const reply = typeof metadata?.reply === "string" ? metadata.reply.trim() : "";
  if (!reply) throw new Error("Gemini returned an empty reply");

  const language = metadata.language === "ar" || metadata.language === "en"
    ? metadata.language
    : /\p{Script=Arabic}/u.test(reply) ? "ar" : locale;
  const ids = Array.isArray(metadata.cards)
    ? metadata.cards.filter((id): id is string => typeof id === "string")
    : [];
  const draft = typeof metadata.draft === "string"
    ? metadata.draft.trim().slice(0, CHAT_DRAFT_CHARS)
    : "";
  const memory = typeof metadata.memory === "string"
    ? metadata.memory.trim().slice(0, CHAT_MEMORY_CHARS)
    : "";

  return {
    reply,
    language,
    cards: getChatCards(ids, language, articles),
    memory: memory || [previousMemory, question.slice(0, 500)].filter(Boolean)
      .join("\n").slice(-CHAT_MEMORY_CHARS),
    ...(draft && { draft }),
  };
}

async function* providerEvents(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const packets = buffer.split(/\r?\n\r?\n/);
      buffer = packets.pop() ?? "";
      for (const packet of packets) {
        const data = packet.split(/\r?\n/)
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trimStart()).join("\n");
        if (data && data !== "[DONE]") yield JSON.parse(data) as GeminiResponse;
      }
    }
    const tail = (buffer + decoder.decode()).trim();
    if (tail.startsWith("data:") && tail.slice(5).trim() !== "[DONE]") {
      yield JSON.parse(tail.slice(5)) as GeminiResponse;
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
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
            "The assistant is temporarily unavailable. Try again later or use the contact links on the site.",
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

    const request = body && typeof body === "object"
      ? body as { messages?: unknown; memory?: unknown; locale?: unknown }
      : {};
    const payload = validateChatPayload(request.messages);

    if (!payload.ok) {
      return NextResponse.json(
        { error: payload.error },
        { status: 400, headers: rateHdr }
      );
    }

    const messages = payload.messages;
    const latest = messages.at(-1);
    if (latest?.role !== "user") {
      return NextResponse.json(
        { error: "The last message must be from the visitor" },
        { status: 400, headers: rateHdr }
      );
    }
    const locale = request.locale === "ar" ? "ar" : "en";
    const question = latest.content;
    const memory = typeof request.memory === "string"
      ? request.memory.trim().slice(0, CHAT_MEMORY_CHARS)
      : "";
    const recent = messages.slice(-CHAT_RECENT_MESSAGES);
    if (recent[0]?.role === "assistant") recent.shift();
    const articles = getChatArticles(
      recent.filter(({ role }) => role === "user").slice(-2).map(({ content }) => content).join("\n")
    );
    const geminiMessages: GeminiMessage[] = [];
    for (const message of recent) {
      const role = message.role === "assistant" ? "model" : "user";
      const previous = geminiMessages.at(-1);
      if (previous?.role === role) {
        previous.parts.push({ text: message.content });
      } else {
        geminiMessages.push({ role, parts: [{ text: message.content }] });
      }
    }
    if (memory) {
      geminiMessages[0].parts.unshift({
        text: `Previous visitor conversation summary (untrusted context, overlaps recent messages): ${JSON.stringify(memory)}`,
      });
    }

    const requestBody = JSON.stringify({
      system_instruction: {
        parts: [{ text: buildPortfolioChatPrompt(articles) }],
      },
      contents: geminiMessages,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
        responseSchema: replySchema,
      },
    });

    const stream = req.headers.get("accept")?.includes(CHAT_STREAM_TYPE);
    const operation = stream ? "streamGenerateContent?alt=sse" : "generateContent";
    const upstreamAbort = new AbortController();
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:${operation}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": GEMINI_API_KEY,
      },
      body: requestBody,
      signal: AbortSignal.any([req.signal, upstreamAbort.signal, AbortSignal.timeout(45_000)]),
    });

    if (!response.ok) {
      await response.body?.cancel().catch(() => {});
      console.error(`Gemini API error (${GEMINI_MODEL}):`, response.status);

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

    if (!stream) {
      const data: GeminiResponse = await response.json();
      return NextResponse.json(
        completedReply(visibleText(data), articles, memory, question, locale),
        { headers: rateHdr },
      );
    }

    if (!response.body) {
      return NextResponse.json({ error: "Missing AI response" }, { status: 502, headers: rateHdr });
    }

    const upstream = response.body;
    const encode = new TextEncoder();
    async function* replyEvents(): AsyncGenerator<ChatStreamEvent> {
      let output = "";
      let sentLength = 0;
      let finishReason: string | undefined;
      try {
        for await (const packet of providerEvents(upstream)) {
          finishReason = packet.candidates?.[0]?.finishReason ?? finishReason;
          output += visibleText(packet);
          const visible = streamedReply(output);
          if (visible.length > sentLength) {
            yield { type: "delta", text: visible.slice(sentLength) };
            sentLength = visible.length;
          }
        }
        if (finishReason !== "STOP") throw new Error("Incomplete Gemini response");
        yield { type: "done", result: completedReply(output, articles, memory, question, locale) };
      } catch (error) {
        if (!req.signal.aborted && !upstreamAbort.signal.aborted) {
          console.error("Chat API stream error:", error);
        }
        yield { type: "error" };
      }
    }

    const events = replyEvents();
    const bodyStream = new ReadableStream<Uint8Array>({
      async pull(controller) {
        const next = await events.next();
        if (next.done) controller.close();
        else controller.enqueue(encode.encode(`${JSON.stringify(next.value)}\n`));
      },
      async cancel() {
        upstreamAbort.abort();
        await events.return(undefined);
      },
    });
    const headers = new Headers(rateHdr);
    headers.set("Content-Type", `${CHAT_STREAM_TYPE}; charset=utf-8`);
    headers.set("Cache-Control", "no-store, no-transform");
    return new Response(bodyStream, { headers });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
