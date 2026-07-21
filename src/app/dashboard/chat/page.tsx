"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const { push } = useToast();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/v1/chat");
        const json = await res.json();
        const latest = json.conversations?.[0];
        if (latest) {
          setConversationId(latest.id);
          setMessages(latest.messages.map((m: Msg) => ({ id: m.id, role: m.role, content: m.content })));
        }
      } catch {
        push("Couldn't load chat history.", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, [push]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || sending) return;
    setSending(true);
    const userMsg: Msg = { id: `local-${Date.now()}`, role: "user", content: text };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    try {
      const res = await fetch("/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, message: text }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setConversationId(json.conversationId);
      setMessages((m) => [...m, { id: json.reply.id, role: "assistant", content: json.reply.content }]);

      // Voice output, if the browser supports it.
      if ("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(json.reply.content.slice(0, 500));
        window.speechSynthesis.speak(utter);
      }
    } catch {
      push("Message failed to send.", "error");
    } finally {
      setSending(false);
    }
  }

  function startVoice() {
    const SR = (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognition; SpeechRecognition?: new () => SpeechRecognition })
      .webkitSpeechRecognition ?? (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition;
    if (!SR) {
      push("Voice input isn't supported in this browser.", "error");
      return;
    }
    const recognition = new SR();
    recognition.lang = "en-US";
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const text = e.results[0][0].transcript;
      setInput(text);
    };
    recognition.start();
  }

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col lg:h-[calc(100vh-4rem)]">
      <PageHeader title="Chat" description="Say 'remember that …' to teach Jarvis something for future chats." />
      <div className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-line bg-panel p-5 dark:border-white/10 dark:bg-panel-dark">
        {loading && (
          <div className="space-y-3">
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="ml-auto h-10 w-1/2" />
          </div>
        )}
        {!loading && messages.length === 0 && (
          <p className="text-sm text-inkc-soft dark:text-white/50">No messages yet — say hello 👋</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-signal text-inkc"
                  : "bg-black/5 text-inkc dark:bg-white/10 dark:text-white"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="mt-4 flex gap-2"
      >
        <button
          type="button"
          onClick={startVoice}
          aria-label="Speak your message"
          aria-pressed={listening}
          className={`grid h-11 w-11 flex-none place-items-center rounded-lg border ${
            listening ? "border-signal bg-signal-tint text-signal-dark" : "border-line text-inkc-soft dark:border-white/15 dark:text-white/60"
          }`}
        >
          🎙️
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask Jarvis anything…"
          aria-label="Message"
          className="flex-1 rounded-lg border border-line bg-base px-4 py-2.5 text-sm outline-none focus:border-signal focus:ring-2 focus:ring-signal/30 dark:border-white/10 dark:bg-base-dark"
        />
        <Button type="submit" loading={sending}>Send</Button>
      </form>
    </div>
  );
}
