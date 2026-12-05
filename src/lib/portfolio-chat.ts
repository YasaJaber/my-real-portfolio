export const CHAT_MAX_MESSAGE_CHARS = 6_000;
export const CHAT_RECENT_MESSAGES = 9;
export const CHAT_MEMORY_CHARS = 2_400;
export const CHAT_DRAFT_CHARS = 1_800;
export const CHAT_STREAM_TYPE = "application/x-ndjson";

export type ChatCard = {
  id: string;
  kind: "project" | "service" | "article";
  title: string;
  description: string;
  detail?: string;
  href: string;
};

export type ChatReply = {
  reply: string;
  language: "ar" | "en";
  cards: ChatCard[];
  memory: string;
  draft?: string;
};

export type ChatStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done"; result: ChatReply }
  | { type: "error" };
