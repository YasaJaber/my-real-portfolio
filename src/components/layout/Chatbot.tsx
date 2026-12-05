"use client";

import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Briefcase, FileText, Layers3, Plus, RotateCcw, Send, User, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BotIcon } from "@/components/visuals/BotIcon";
import { useLanguage } from "@/i18n/LanguageContext";
import DOMPurify from "dompurify";
import { queueContactDraft } from "@/lib/contact-draft";
import {
  CHAT_MAX_MESSAGE_CHARS,
  CHAT_RECENT_MESSAGES,
  CHAT_STREAM_TYPE,
  type ChatReply,
  type ChatStreamEvent,
} from "@/lib/portfolio-chat";

const easeOut = [0.22, 1, 0.36, 1] as const;
const CHAT_HINT_KEY = "portfolio_chat_hint_dismissed";
const portfolioSectionIds = new Set([
  "home",
  "about",
  "skills",
  "services",
  "process",
  "projects",
  "contact",
]);

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  result?: ChatReply;
}

const cardIcons = { project: Layers3, service: Briefcase, article: FileText };

export function Chatbot() {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const triggerHints = t.chatbot.triggerHints[locale];
  const suggestedQuestions = t.chatbot.suggestedQuestions[locale];

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [streamedText, setStreamedText] = useState("");
  const [failure, setFailure] = useState(false);
  const [hintExpired, setHintExpired] = useState(() => {
    try {
      return window.sessionStorage.getItem(CHAT_HINT_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [activeHint, setActiveHint] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);
  const followMessages = useRef(true);
  const activeRequest = useRef<AbortController | null>(null);
  const memory = useRef("");

  useEffect(() => {
    if (!followMessages.current) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: isLoading || reduceMotion ? "instant" : "smooth",
      block: "nearest",
    });
  }, [failure, isLoading, isOpen, messages, reduceMotion, streamedText]);

  useEffect(() => () => activeRequest.current?.abort(), []);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen) {
      const timer = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 300);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (hintExpired) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    let timer: number | undefined;
    let rotation: number | undefined;
    const update = () => {
      window.clearTimeout(timer);
      window.clearInterval(rotation);
      if (!desktop.matches) return;
      rotation = window.setInterval(() => {
        setActiveHint((current) => (current + 1) % triggerHints.length);
      }, 2600);
      timer = window.setTimeout(() => {
        setHintExpired(true);
        try {
          window.sessionStorage.setItem(CHAT_HINT_KEY, "1");
        } catch {
          // The tooltip still expires when session storage is unavailable.
        }
      }, 6000);
    };
    update();
    desktop.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      window.clearTimeout(timer);
      window.clearInterval(rotation);
    };
  }, [hintExpired, triggerHints.length]);


  const requestReply = async (conversation: ChatMessage[]) => {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    followMessages.current = true;
    setFailure(false);
    setStreamedText("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        signal: controller.signal,
        headers: { "Content-Type": "application/json", Accept: CHAT_STREAM_TYPE },
        body: JSON.stringify({
          locale,
          memory: memory.current,
          messages: conversation.slice(-CHAT_RECENT_MESSAGES).map(({ role, content }) => ({
            role,
            content: content.slice(0, CHAT_MAX_MESSAGE_CHARS),
          })),
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        const detail = typeof body?.error === "string" ? `: ${body.error}` : "";
        throw new Error(`Chat request failed (HTTP ${res.status})${detail}`);
      }
      if (!res.body) throw new Error("Empty chat stream");
      let result: ChatReply | undefined;
      let buffer = "";
      let visible = "";
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (activeRequest.current !== controller) return;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line) continue;
            const event = JSON.parse(line) as ChatStreamEvent;
            if (event.type === "error") throw new Error("Chat reply interrupted");
            if (event.type === "done") result = event.result;
            if (event.type === "delta") visible += event.text;
          }
          setStreamedText(visible);
        }
      } finally {
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      }
      if (!result) throw new Error("Incomplete chat stream");
      if (activeRequest.current !== controller) return;
      memory.current = result.memory;
      const completed = result;
      setMessages((prev) => [...prev, {
        id: crypto.randomUUID(),
        role: "assistant",
        content: completed.reply,
        result: completed,
      }]);
    } catch (error) {
      if (activeRequest.current === controller && !controller.signal.aborted) {
        console.error("Portfolio assistant request failed:", error);
        setFailure(true);
      }
    } finally {
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setStreamedText("");
        setIsLoading(false);
      }
    }
  };

  const sendMessage = (text: string) => {
    if (!text.trim() || activeRequest.current) return;
    const conversation: ChatMessage[] = [...messages, {
      id: crypto.randomUUID(),
      role: "user",
      content: text.trim(),
    }];
    setMessages(conversation);
    setInput("");
    void requestReply(conversation);
  };

  const startNewChat = () => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    memory.current = "";
    setStreamedText("");
    setFailure(false);
    setMessages([]);
    setInput("");
    setIsLoading(false);
  };

  const openContactDraft = (draft: string) => {
    queueContactDraft(draft);
    setIsOpen(false);
    if (window.location.pathname === "/" && window.location.hash === "#contact") {
      document.getElementById("contact")?.scrollIntoView();
    } else {
      router.push("/#contact");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  // Format message content — handle markdown bold, links, line breaks
  const formatMessage = (text: string) => {
    // Turn known homepage section links into compact in-chat navigation buttons.
    let formatted = text.replace(
      /\[([^\]]+)\]\((?:https:\/\/yasajaber\.me)?\/?#([a-z-]+)\)/gi,
      (match, label: string, sectionId: string) =>
        portfolioSectionIds.has(sectionId.toLowerCase())
          ? `<a href="/#${sectionId.toLowerCase()}" class="chatbot-section-link">${label}</a>`
          : match
    );
    formatted = formatted.replace(
      /\[([^\]]+)\]\((\/blog)\)/gi,
      '<a href="/blog" class="chatbot-section-link">$1</a>'
    );

    // Convert markdown links [text](url) to anchor tags
    formatted = formatted.replace(
      /\[([^\]]+)\]\((https?:\/\/[^\)]+)\)/g,
      '<a href="$2" target="_blank" rel="noreferrer" class="chatbot-link">$1</a>'
    );
    // Convert bare URLs to anchor tags (skip if already inside an anchor tag)
    formatted = formatted.replace(
      /(?<!href=["'])(?<!=["'])(https?:\/\/[^\s<>"')\]]+)/g,
      '<a href="$1" target="_blank" rel="noreferrer" class="chatbot-link">$1</a>'
    );
    // Convert markdown bold **text** to strong
    formatted = formatted.replace(
      /\*\*([^*]+)\*\*/g,
      '<strong class="text-white/90 font-semibold">$1</strong>'
    );
    // Convert line breaks
    formatted = formatted.replace(/\n/g, "<br/>");
    // Sanitize the HTML to prevent XSS
    return DOMPurify.sanitize(formatted);
  };

  return (
    <>
      {/* Floating trigger button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            key="chat-trigger-wrap"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: easeOut }}
            className="chatbot-trigger-wrap"
          >
            <AnimatePresence mode="wait">
              {!hintExpired && (
                <motion.div
                  key={triggerHints[activeHint]}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.28, ease: easeOut }}
                  className="chatbot-trigger-hint"
                >
                  <span className="chatbot-trigger-hint-dot" aria-hidden />
                  <span>{triggerHints[activeHint]}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              onClick={() => setIsOpen(true)}
              className="chatbot-trigger"
              aria-label={t.chatbot.open[locale]}
              data-cursor-grow
              whileHover={{ y: -5, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="chatbot-trigger-core" aria-hidden>
                <BotIcon size={64} animated />
              </span>

              <span className="chatbot-trigger-status" aria-hidden>
                <span className="chatbot-trigger-status-dot" />
              </span>

              {!hintExpired && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="chatbot-trigger-badge"
                >
                  {t.chatbot.newBadge[locale]}
                </motion.span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="chat-window"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.35, ease: easeOut }}
            className="chatbot-window"
            role="region"
            aria-label={t.chatbot.assistantName[locale]}
          >
            {/* Header */}
            <div className="chatbot-header">
              <div className="flex items-center gap-3">
                <div className="chatbot-avatar">
                  <BotIcon size={20} className="text-purple-300" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {t.chatbot.assistantName[locale]}
                  </h3>
                  <div className="flex items-center gap-1.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-[10px] text-white/60">
                      {t.chatbot.onlineNow[locale]}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* New Chat Button */}
                {messages.length > 0 && (
                  <motion.button
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    onClick={startNewChat}
                    className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition-all duration-300 hover:border-emerald-400/30 hover:bg-emerald-500/10 hover:text-emerald-300"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label={t.chatbot.newChat[locale]}
                    title={t.chatbot.newChat[locale]}
                  >
                    <Plus size={16} />
                  </motion.button>
                )}

                <motion.button
                  onClick={() => setIsOpen(false)}
                  className="chatbot-close"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={t.chatbot.close[locale]}
                >
                  <X size={16} />
                </motion.button>
              </div>
            </div>

            {/* Messages area */}
            <div
              className="chatbot-messages"
              ref={messagesRef}
              onScroll={() => {
                const el = messagesRef.current;
                if (el) followMessages.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
              }}
              data-lenis-prevent
            >
              {/* Welcome message */}
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="flex flex-col items-center px-4 py-6 text-center"
                >
                  <div className="chatbot-welcome-icon">
                    <BotIcon size={32} className="text-purple-300" />
                  </div>
                  <h4 className="mt-4 text-sm font-semibold text-white">
                    {t.chatbot.welcomeTitle[locale]}
                  </h4>
                  <p className="mt-2 text-xs leading-relaxed text-white/50">
                    {t.chatbot.welcomeBody[locale]}
                  </p>

                  {/* Suggested questions */}
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {[t.chatbot.draftStart[locale], ...suggestedQuestions].map((q) => (
                      <motion.button
                        key={q}
                        whileHover={{ scale: 1.04, y: -1 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => sendMessage(q)}
                        className="chatbot-suggestion"
                      >
                        {q}
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Message bubbles */}
              {messages.map((msg, i) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 12, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.35,
                    ease: easeOut,
                    delay: i === messages.length - 1 ? 0.05 : 0,
                  }}
                  className={`chatbot-msg-row ${
                    msg.role === "user" ? "chatbot-msg-user" : "chatbot-msg-bot"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`chatbot-msg-avatar ${
                      msg.role === "user"
                        ? "chatbot-msg-avatar-user"
                        : "chatbot-msg-avatar-bot"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <User size={12} />
                    ) : (
                      <BotIcon size={12} />
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`chatbot-bubble ${
                      msg.role === "user"
                        ? "chatbot-bubble-user"
                        : "chatbot-bubble-bot"
                    }`}
                    dir="auto"
                  >
                    {msg.role === "user" ? (
                      <div className="whitespace-pre-wrap">{msg.content}</div>
                    ) : (
                      <div dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }} />
                    )}
                    {msg.result && (msg.result.cards.length > 0 || msg.result.draft) && (
                      <div className="chatbot-actions" dir={msg.result.language === "ar" ? "rtl" : "ltr"}>
                        {msg.result.cards.map((card) => {
                          const language = msg.result!.language;
                          const Icon = cardIcons[card.kind];
                          const external = card.href.startsWith("https://");
                          return (
                            <Link
                              key={card.id}
                              href={card.href}
                              target={external ? "_blank" : undefined}
                              rel={external ? "noreferrer" : undefined}
                              onNavigate={() => setIsOpen(false)}
                              className="chatbot-card"
                            >
                              <span className="chatbot-card-kind"><Icon size={13} aria-hidden />{t.chatbot.cardKind[card.kind][language]}</span>
                              <span className="chatbot-card-title" dir="auto">{card.title}</span>
                              <span className="chatbot-card-description" dir="auto">{card.description}</span>
                              {card.detail && <span className="chatbot-card-detail" dir="auto">{card.detail}</span>}
                              <span className="chatbot-card-link">
                                {card.kind === "project" && external ? t.chatbot.previewProject[language] : t.chatbot.openCard[card.kind][language]}
                                <ArrowUpRight size={13} aria-hidden />
                              </span>
                            </Link>
                          );
                        })}
                        {msg.result.draft && (
                          <button
                            type="button"
                            className="chatbot-action"
                            onClick={() => openContactDraft(msg.result!.draft!)}
                          >
                            <FileText size={15} aria-hidden />
                            {t.chatbot.reviewDraft[msg.result.language]}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="chatbot-msg-row chatbot-msg-bot"
                >
                  <div className="chatbot-msg-avatar chatbot-msg-avatar-bot">
                    <BotIcon size={12} />
                  </div>
                  <div className="chatbot-bubble chatbot-bubble-bot" dir="auto">
                    {streamedText ? (
                      <div dangerouslySetInnerHTML={{ __html: formatMessage(streamedText) }} />
                    ) : (
                      <div className="chatbot-typing" role="status" aria-label={t.chatbot.replying[locale]}>
                        <span />
                        <span />
                        <span />
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {failure && (
                <div className="chatbot-msg-row chatbot-msg-bot">
                  <div className="chatbot-msg-avatar chatbot-msg-avatar-bot"><BotIcon size={12} /></div>
                  <div className="chatbot-bubble chatbot-bubble-bot">
                    <p role="status">{t.chatbot.failure[locale]}</p>
                    <button type="button" className="chatbot-action mt-2" onClick={() => void requestReply(messages)}>
                      <RotateCcw size={14} aria-hidden />
                      {t.chatbot.retry[locale]}
                    </button>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <form onSubmit={handleSubmit} className="chatbot-input-area">
              <div className="chatbot-input-wrapper">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t.chatbot.inputPlaceholder[locale]}
                  aria-label={t.chatbot.inputPlaceholder[locale]}
                  maxLength={CHAT_MAX_MESSAGE_CHARS}
                  rows={1}
                  className="chatbot-input"
                  disabled={isLoading}
                />
                <motion.button
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="chatbot-send"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label={t.chatbot.send[locale]}
                >
                  <Send size={14} />
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
