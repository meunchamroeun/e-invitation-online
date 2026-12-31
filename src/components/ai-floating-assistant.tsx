"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Bot, Check, Copy, Loader2, Send, Sparkles } from "lucide-react";
import { aiStatusAction, askGlobalAiAssistantAction } from "@/features/ai/actions";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type ChatMessage = {
  role: "user" | "assistant";
  text: string;
  km?: string;
  en?: string;
};

export function AiFloatingAssistant({ locale }: { locale: "km" | "en" }) {
  const pathname = usePathname();
  const L = (km: string, en: string) => (locale === "km" ? km : en);
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [err, setErr] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [pending, start] = useTransition();

  const isHiddenRoute =
    pathname.endsWith("/builder") ||
    pathname.startsWith("/i/") ||
    pathname.startsWith("/e/") ||
    pathname.startsWith("/preview/") ||
    pathname.startsWith("/t/");

  useEffect(() => {
    if (isHiddenRoute) return;
    aiStatusAction().then((s) => setEnabled(s.enabled)).catch(() => setEnabled(false));
  }, [isHiddenRoute]);

  // Builder already has its own Bot button with full document generation; guest invite pages stay distraction-free.
  if (enabled !== true || isHiddenRoute) {
    return null;
  }

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || pending) return;
    setErr("");
    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    start(async () => {
      const res = await askGlobalAiAssistantAction({ message: q, locale, pathname });
      if (!res.ok) {
        setErr(
          res.error === "rate"
            ? L("ប្រើប្រាស់ច្រើនពេក សូមរង់ចាំបន្តិច", "Rate limit reached. Please wait a moment.")
            : L("AI មិនឆ្លើយតបទេ សូមព្យាយាមម្តងទៀត", "AI could not reply right now."),
        );
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", text: res.reply, km: res.km, en: res.en }]);
    });
  };

  const copyPair = async (idx: number, km?: string, en?: string) => {
    const combined = [km, en].filter(Boolean).join("\n\n");
    if (!combined) return;
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx((prev) => (prev === idx ? null : prev)), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        aria-label={L("បើកជំនួយការ AI", "Open AI Assistant")}
        title={L("ជំនួយការ AI", "AI Assistant")}
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 grid size-12 place-items-center rounded-full border border-[#3d312a] bg-[#241c19] text-[#ead7b6] shadow-xl transition-colors hover:bg-[#332722] lg:right-5 lg:bottom-5"
      >
        <Bot className="h-5 w-5" aria-hidden="true" />
      </motion.button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        wide
        title={
          <span className="flex items-center gap-2">
            <span className="grid size-7 place-items-center rounded-full bg-[#241c19] text-[#ead7b6]">
              <Bot className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>{L("ជំនួយការ AI", "AI Assistant")}</span>
          </span>
        }
        description={L("សួរ AI ដើម្បីជួយសរសេរអត្ថបទធៀប ២ ភាសា ឬណែនាំការប្រើប្រាស់។", "Ask AI to draft bilingual invitation text or help with the platform.")}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {[
              L("សរសេរពាក្យអញ្ជើញមង្គលការខ្មែរផ្លូវការ", "Write a formal Khmer wedding invitation"),
              L("ណែនាំកាលវិភាគពិធីមង្គលការ", "Suggest wedding ceremony schedule"),
              L("បកប្រែអត្ថបទទៅជាខ្មែរ និងអង់គ្លេស", "Translate text to Khmer & English"),
            ].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setInput(preset)}
                className="rounded-full border border-line bg-[#faf8f3] px-3 py-1 text-xs text-ink-2 transition-colors hover:border-gold/50 hover:bg-gold-soft/40"
              >
                <Sparkles className="mr-1 inline h-3 w-3 text-gold-2" />
                {preset}
              </button>
            ))}
          </div>

          <div className="max-h-[45svh] space-y-2.5 overflow-y-auto rounded-2xl border border-line bg-[#fcfbf8] p-3">
            {messages.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted">
                {L("សួរសំណួរ ឬជ្រើសរើសប្រធានបទខាងលើដើម្បីចាប់ផ្តើម។", "Ask a question or pick a suggestion above to get started.")}
              </p>
            ) : null}
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={cn(
                  "rounded-2xl p-3 text-xs leading-relaxed",
                  m.role === "user"
                    ? "ml-8 bg-[#241c19] text-white"
                    : "mr-4 border border-line bg-white text-ink shadow-xs",
                )}
              >
                {m.text ? <p dir="auto" className="whitespace-pre-line">{m.text}</p> : null}
                {m.km || m.en ? (
                  <div className="mt-2.5 space-y-2 rounded-xl border border-line bg-[#faf8f3] p-3 text-[11px] leading-relaxed">
                    {m.km ? (
                      <div>
                        <span className="mb-1 inline-block rounded bg-[#f4eddf] px-1.5 py-0.5 text-[10px] font-semibold text-[#765124]">ខ្មែរ</span>
                        <p lang="km" className="whitespace-pre-line text-ink">{m.km}</p>
                      </div>
                    ) : null}
                    {m.en ? (
                      <div className={m.km ? "border-t border-line pt-2" : ""}>
                        <span className="mb-1 inline-block rounded bg-black/[.05] px-1.5 py-0.5 text-[10px] font-semibold text-muted">EN</span>
                        <p className="whitespace-pre-line text-ink-2">{m.en}</p>
                      </div>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => void copyPair(idx, m.km, m.en)}
                      className="mt-1 inline-flex items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1 text-[10px] font-medium text-gold-2 hover:bg-[#faf8f3]"
                    >
                      {copiedIdx === idx ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      {copiedIdx === idx ? L("បានចម្លង", "Copied") : L("ចម្លងអត្ថបទ", "Copy text")}
                    </button>
                  </div>
                ) : null}
              </div>
            ))}
            {pending ? (
              <div className="flex items-center gap-2 rounded-xl border border-line bg-white p-3 text-xs text-muted">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {L("AI កំពុងគិត…", "Thinking…")}
              </div>
            ) : null}
          </div>

          {err ? <p className="text-xs text-danger">{err}</p> : null}

          <form onSubmit={handleAsk} className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={500}
              placeholder={L("សួរ AI…", "Ask AI assistant…")}
              className="h-10 min-w-0 flex-1 rounded-xl border border-line-2 bg-white px-3.5 text-sm focus:border-gold focus:outline-none"
            />
            <button
              type="submit"
              disabled={pending || !input.trim()}
              aria-label="Send"
              className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#241c19] text-white disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </Dialog>
    </>
  );
}
