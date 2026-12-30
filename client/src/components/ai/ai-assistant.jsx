"use client";

// KrishiHaat AI Assistant screen: grounded Gemini chat + live open batches sidebar.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Leaf,
  Loader2,
  RotateCcw,
  Send,
  ShoppingBasket,
  Sparkles,
  Sprout,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  clearAIChatHistory,
  getAIChatHistory,
  sendAIMessage,
} from "@/lib/actions/ai";
import { getPublicBatches } from "@/lib/actions/batch";

const CHAT_STORAGE_KEY = "krishi_ai_chat_id";

const MODES = [
  {
    id: "buyer",
    label: "Pre-order guide",
    icon: ShoppingBasket,
    starters: [
      "Which open harvest batches are cheapest per kg right now?",
      "I want to pre-order 20 kg of fruit. What do you recommend and what is the total with delivery?",
      "How do I place a pre-order and pay with Stripe?",
    ],
  },
  {
    id: "farmer",
    label: "Crop & harvest advice",
    icon: Sprout,
    starters: [
      "How can I reduce post-harvest loss for mangoes before delivery?",
      "Give practical pest prevention tips for winter tomato crops.",
      "How should a farm group set minimum order kg and delivery charge?",
    ],
  },
  {
    id: "kitchen",
    label: "Storage & recipes",
    icon: UtensilsCrossed,
    starters: [
      "How should I store fresh mangoes at home in Bangladesh?",
      "Give me a simple recipe using potatoes and spinach from open batches.",
      "How do I ripen green mangoes safely at home?",
    ],
  },
];

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "model",
  text: "Hello! I'm your **KrishiHaat AI Assistant**. I can recommend **live open harvest batches**, calculate pre-order costs with delivery, give farming and harvest tips, or suggest storage and recipes — in **English or Bangla**.",
};

// Turn **bold** markers into <strong> tags and strip stray heading symbols.
function renderMessageText(text) {
  const cleanText = String(text || "").replace(/^#{1,4}\s+/gm, "");
  const parts = cleanText.split(/(\*\*[^*]+\*\*)/g);

  return parts.map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-semibold text-[#1E4D2E]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={index}>{part}</span>
    ),
  );
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("buyer");
  const [chatId, setChatId] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const [batches, setBatches] = useState([]);
  const [isBatchesLoading, setIsBatchesLoading] = useState(true);

  const chatScrollRef = useRef(null);
  const messageIdRef = useRef(0);

  // Load saved chat history and live open batches on first render.
  useEffect(() => {
    let ignore = false;

    async function loadChatHistory() {
      const savedId =
        localStorage.getItem(CHAT_STORAGE_KEY) || crypto.randomUUID();
      localStorage.setItem(CHAT_STORAGE_KEY, savedId);

      try {
        const result = await getAIChatHistory(savedId);
        if (!ignore) {
          setChatId(savedId);
          if (result.messages?.length) {
            setMessages(result.messages);
          }
        }
      } catch {
        // Chat still works even if older history cannot be loaded.
        if (!ignore) setChatId(savedId);
      } finally {
        if (!ignore) setIsLoadingHistory(false);
      }
    }

    async function loadOpenBatches() {
      try {
        const result = await getPublicBatches({ limit: 4 });
        if (!ignore) setBatches(result.batches || []);
      } catch {
        if (!ignore) setBatches([]);
      } finally {
        if (!ignore) setIsBatchesLoading(false);
      }
    }

    loadChatHistory();
    loadOpenBatches();

    return () => {
      ignore = true;
    };
  }, []);

  // Keep the newest message scrolled into view.
  useEffect(() => {
    const box = chatScrollRef.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [messages, isSending]);

  const handleSend = async (rawText) => {
    const text = String(rawText || "").trim();
    if (!text || isSending) return;

    const history = messages.map((msg) => ({ role: msg.role, text: msg.text }));
    messageIdRef.current += 1;
    const turnId = messageIdRef.current;
    const userMessage = {
      id: `user-${turnId}`,
      role: "user",
      text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      const result = await sendAIMessage({
        chatId: chatId || undefined,
        message: text,
        mode,
        history: history.slice(-8),
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${turnId}`,
          role: "model",
          text: result.reply,
          batches: result.suggestedBatches || [],
        },
      ]);
    } catch (sendError) {
      // Remove the unsent bubble and put the question back in the input box.
      setMessages((prev) => prev.filter((msg) => msg.id !== userMessage.id));
      setInput(text);
      setError(sendError.message || "Could not get an AI response. Please try again.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSend(input);
  };

  const handleClearChat = async () => {
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError("");

    if (chatId) {
      try {
        await clearAIChatHistory(chatId);
        toast.success("Conversation cleared.");
      } catch {
        toast.info("Chat cleared on screen.");
      }
    }
  };

  const activeMode = MODES.find((item) => item.id === mode) || MODES[0];

  return (
    <div className="bg-[#F8F9F5] py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Page heading */}
        <div className="max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF4E8] px-3 py-1 text-xs font-semibold text-[#245B3A]">
            <Sparkles size={14} /> Powered by Gemini
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#26332B] sm:text-4xl lg:text-5xl">
            KrishiHaat AI Assistant
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#68736A] sm:text-base">
            Ask about live harvest prices, pre-order costs, farming and harvest care,
            or produce storage and recipes — in English or Bangla.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px] lg:items-start">
          {/* Main chat card */}
          <section className="overflow-hidden rounded-3xl border border-[#E2E8DF] bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E9EDE7] px-4 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#245B3A] text-white">
                  <Bot size={20} />
                </span>
                <div>
                  <h2 className="text-sm font-bold text-[#26332B] sm:text-base">
                    KrishiHaat AI Assistant
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-[#5C7A62]">
                    <span className="size-1.5 rounded-full bg-[#4D8B57]" />
                    Online · Reads live batch prices
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={handleClearChat}
                disabled={isSending}
                className="h-9 rounded-full border-[#DCE4D8] px-3.5 text-xs text-[#59675D]"
              >
                <RotateCcw size={13} /> Clear chat
              </Button>
            </div>

            {/* Assistant mode tabs */}
            <div className="flex flex-wrap gap-2 border-b border-[#E9EDE7] bg-[#FCFDFB] px-4 py-3 sm:px-6">
              {MODES.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === mode;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#245B3A] text-white"
                        : "border border-[#DCE4D8] bg-white text-[#5C6B60] hover:bg-[#EDF3E8]"
                    }`}
                  >
                    <Icon size={14} /> {item.label}
                  </button>
                );
              })}
            </div>

            {/* Messages */}
            <div
              ref={chatScrollRef}
              className="h-[430px] space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
            >
              {isLoadingHistory ? (
                <>
                  <Skeleton className="h-20 w-4/5 rounded-2xl" />
                  <Skeleton className="ml-auto h-12 w-2/3 rounded-2xl" />
                </>
              ) : (
                messages.map((msg) =>
                  msg.role === "user" ? (
                    <div key={msg.id} className="flex justify-end">
                      <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-[#245B3A] px-4 py-3 text-sm leading-6 text-white sm:max-w-[75%]">
                        {msg.text}
                      </div>
                    </div>
                  ) : (
                    <div key={msg.id} className="flex items-start gap-3">
                      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#EAF4E8] text-[#245B3A]">
                        <Sparkles size={15} />
                      </span>
                      <div className="max-w-[85%] sm:max-w-[82%]">
                        <div className="whitespace-pre-wrap rounded-2xl rounded-tl-md border border-[#E6EEE2] bg-[#F5F9F3] px-4 py-3 text-sm leading-6 text-[#354239]">
                          {renderMessageText(msg.text)}
                        </div>

                        {msg.batches?.length ? (
                          <div className="mt-2.5 grid gap-2">
                            {msg.batches.map((batch) => (
                              <Link
                                key={batch._id}
                                href={`/batches/${batch._id}`}
                                className="flex items-center justify-between gap-3 rounded-xl border border-[#DCE8D6] bg-white px-3.5 py-2.5 transition-colors hover:border-[#245B3A]/40 hover:bg-[#F4F9F1]"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-semibold text-[#26332B]">
                                    {batch.title}
                                  </p>
                                  <p className="mt-0.5 text-[11px] text-[#68736A]">
                                    {batch.district} · BDT {batch.pricePerKg}/kg ·{" "}
                                    {batch.availableKg} kg left · min {batch.minOrderKg} kg
                                  </p>
                                </div>
                                <ArrowUpRight
                                  size={15}
                                  className="shrink-0 text-[#245B3A]"
                                />
                              </Link>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  ),
                )
              )}

              {isSending ? (
                <div className="flex items-center gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#EAF4E8] text-[#245B3A]">
                    <Loader2 size={15} className="animate-spin" />
                  </span>
                  <div className="rounded-2xl rounded-tl-md border border-[#E6EEE2] bg-[#F5F9F3] px-4 py-3 text-xs text-[#68736A]">
                    Checking live batches and thinking...
                  </div>
                </div>
              ) : null}
            </div>

            {/* Error message banner */}
            {error ? (
              <div className="mx-4 mb-3 flex items-start justify-between gap-3 rounded-xl border border-[#F2C6C0] bg-[#FCEDEB] px-4 py-3 text-xs text-[#B84036] sm:mx-6">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                  className="cursor-pointer text-[#B84036] hover:text-[#8E2E25]"
                >
                  <X size={15} />
                </button>
              </div>
            ) : null}

            {/* Starter prompts */}
            <div className="border-t border-[#EEF1EC] px-4 pt-3 sm:px-6">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-[#879289]">
                Try asking
              </p>
              <div className="flex flex-wrap gap-2">
                {activeMode.starters.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={isSending}
                    onClick={() => handleSend(prompt)}
                    className="cursor-pointer rounded-full border border-[#DCE4D8] bg-white px-3 py-1.5 text-left text-xs text-[#4A5A4E] transition-colors hover:border-[#245B3A]/40 hover:bg-[#F2F7EE] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input box */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 px-4 py-4 sm:px-6"
            >
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1000}
                disabled={isSending}
                placeholder="Ask about a batch, crop care, or storage..."
                aria-label="Ask the AI assistant"
                className="min-w-0 flex-1 rounded-full border border-[#DCE4D8] bg-[#FAFBF9] px-4 py-3 text-sm text-[#26332B] placeholder:text-[#98A299] focus:border-[#245B3A] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <Button
                type="submit"
                disabled={isSending || !input.trim()}
                className="h-11 shrink-0 rounded-full bg-[#245B3A] px-5 text-sm font-semibold text-white hover:bg-[#19482d]"
              >
                <Send size={15} />
                <span className="hidden sm:inline">Send</span>
              </Button>
            </form>

            <p className="px-4 pb-4 text-center text-[11px] text-[#879289] sm:px-6">
              Batch prices and stock come from live KrishiHaat data. Farming advice is
              general guidance — consult a local agriculture officer for treatments.
            </p>
          </section>

          {/* Sidebar: live batches and tips */}
          <aside className="space-y-6">
            <section className="overflow-hidden rounded-3xl border border-[#E2E8DF] bg-white shadow-sm">
              <div className="flex items-center justify-between border-b border-[#EEF1EC] px-4 py-4">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#26332B]">
                  <Leaf size={16} className="text-[#4D8B57]" /> Live open harvests
                </h3>
                <Link
                  href="/batches"
                  className="text-xs font-semibold text-[#245B3A] hover:underline"
                >
                  View all
                </Link>
              </div>

              {isBatchesLoading ? (
                <div className="space-y-3 p-4">
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                  <Skeleton className="h-12 w-full rounded-xl" />
                </div>
              ) : batches.length === 0 ? (
                <p className="px-4 py-6 text-center text-xs text-[#879289]">
                  No open harvest batches right now.
                </p>
              ) : (
                <ul className="divide-y divide-[#EEF1EC]">
                  {batches.map((batch) => (
                    <li key={batch._id}>
                      <Link
                        href={`/batches/${batch._id}`}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#F7FAF5]"
                      >
                        <span
                          className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#E6EFE2] bg-cover bg-center text-xs font-bold text-[#245B3A]"
                          style={
                            batch.image
                              ? { backgroundImage: `url('${batch.image}')` }
                              : undefined
                          }
                        >
                          {batch.image
                            ? null
                            : (batch.cropName || batch.title || "KH")
                                .slice(0, 2)
                                .toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-[#26332B]">
                            {batch.title}
                          </p>
                          <p className="mt-1 text-[11px] text-[#68736A]">
                            BDT {batch.pricePerKg}/kg · {batch.availableKg} kg available
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-3xl border border-[#E2E8DF] bg-[#EEF5EA] p-5">
              <h3 className="text-sm font-bold text-[#245B3A]">Tips for better answers</h3>
              <ul className="mt-3 space-y-3 text-xs leading-5 text-[#3F5644]">
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#4D8B57]" />
                  Mention quantity (kg) and budget to get an exact total including delivery.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#4D8B57]" />
                  Use the tabs above to switch between buying, farming, and storage help.
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[#4D8B57]" />
                  বাংলায় প্রশ্ন করলে উত্তরও বাংলায় পাবেন।
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
