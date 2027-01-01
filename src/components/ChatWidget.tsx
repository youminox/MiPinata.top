"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  detectUserAmazonRegion,
  REGION_EVENT,
  type AmazonRegion,
} from "@/lib/amazon";
import { CHAT_ENDPOINT, OPEN_CHAT_EVENT } from "@/lib/chat-constants";

interface ChatRecommendedProduct {
  asin?: string | null;
  title: string;
  badge?: string | null;
  reason?: string | null;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean | null;
  live?: boolean;
  region?: AmazonRegion;
  fetched_at?: string | null;
  article_slug?: string | null;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  recommended_products?: ChatRecommendedProduct[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asesor de fiestas de MiPinata.top. Dime cuántos niños vienen, sus edades, la temática o presupuesto y te calculo cuántos dulces y juguetes meter en la piñata y qué kits reales de Amazon convienen.";

const INITIAL_SUGGESTIONS = [
  "¿Cuántos gramos de dulces y juguetes necesito para una piñata de 20 niños de 5 años?",
  "¿Qué piñata pull-string de cintas recomiendas para un niño de 3 años?",
  "¿Qué relleno de piñata sin azúcar es seguro para llevar al colegio?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: DEFAULT_WELCOME },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(INITIAL_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("mipinata-visitor");
  const [region, setRegion] = useState<AmazonRegion>("ES");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());

    try {
      let vid = localStorage.getItem("mipinata_visitor_id");
      if (!vid) {
        vid = `mpn-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("mipinata_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore
    }

    fetch(CHAT_ENDPOINT)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ok && d?.config?.welcome_message) {
          setMessages([{ role: "assistant", content: d.config.welcome_message }]);
        }
      })
      .catch(() => {});

    const onOpenEvent = (ev: Event) => {
      const custom = ev as CustomEvent<{ prompt?: string }>;
      setOpen(true);
      if (custom?.detail?.prompt) setInput(custom.detail.prompt);
    };
    const onRegion = (ev: Event) => {
      const custom = ev as CustomEvent<AmazonRegion>;
      if (custom.detail === "ES" || custom.detail === "US") setRegion(custom.detail);
    };
    window.addEventListener(OPEN_CHAT_EVENT, onOpenEvent);
    window.addEventListener(REGION_EVENT, onRegion);
    return () => {
      window.removeEventListener(OPEN_CHAT_EVENT, onOpenEvent);
      window.removeEventListener(REGION_EVENT, onRegion);
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function trackChatProductClick(prod: ChatRecommendedProduct) {
    const payload = JSON.stringify({
      action: "track_click",
      session_id: sessionId,
      visitor_id: visitorId,
      article_slug: prod.article_slug || "chat-widget",
      article_title: prod.title,
      category: "chat_amazon",
      target_url: prod.url,
      page_url: typeof window !== "undefined" ? window.location.href : "https://mipinata.top",
    });

    try {
      if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
        const queued = navigator.sendBeacon(
          CHAT_ENDPOINT,
          new Blob([payload], { type: "application/json" })
        );
        if (queued) return;
      }
    } catch {
      // fallback below
    }

    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setInput("");
    setLoading(true);

    try {
      const activeRegion = detectUserAmazonRegion();
      setRegion(activeRegion);

      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          visitor_id: visitorId,
          session_id: sessionId,
          page_url: window.location.href,
          region: activeRegion,
          message: clean,
        }),
      });
      const data = await res.json();
      if (data?.ok) {
        if (data.session_id) setSessionId(data.session_id);
        const recProducts = Array.isArray(data.recommended_products)
          ? (data.recommended_products as ChatRecommendedProduct[])
          : [];
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.reply,
            recommended_products: recProducts,
          },
        ]);
        if (Array.isArray(data.suggested_options) && data.suggested_options.length > 0) {
          setSuggestions(data.suggested_options);
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "No pude responder en este instante. Prueba de nuevo en unos segundos o usa nuestra Calculadora de Fiestas en MiPinata.top/calculadora-fiesta/.",
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Error temporal de conexión. Mientras tanto, calcula dulces, juguetes y materiales en MiPinata.top/calculadora-fiesta/.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-14 items-center gap-2.5 rounded-full bg-[#100d0c] px-5 text-sm font-black text-[#ece0d8] shadow-2xl ring-2 ring-[#c8101a] transition-transform duration-300 hover:scale-105 hover:bg-[#c8101a] hover:text-white"
          aria-label="Abrir asesor de fiestas infantiles en línea"
        >
          <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-[#c8101a]" />
          <span>Asesor MiPiñata IA</span>
        </button>
      ) : (
        <div className="flex h-[560px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-[1.75rem] border border-[#100d0c]/20 bg-[#ece0d8] shadow-2xl">
          <div className="flex items-center justify-between bg-[#100d0c] px-5 py-4 text-[#ece0d8]">
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Asesor de Fiestas · MiPinata.top
              </p>
              <p className="text-[11px] text-[#ece0d8]/70">
                Piñatas, cantidades de dulces y kits en Amazon ({region})
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-[#c8101a]"
              aria-label="Cerrar chat"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className="space-y-2">
                <div
                  className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "ml-auto bg-[#c8101a] font-semibold text-white"
                      : "bg-white text-[#100d0c] shadow-sm"
                  }`}
                >
                  {m.content}
                </div>

                {m.role === "assistant" &&
                  m.recommended_products &&
                  m.recommended_products.length > 0 && (
                    <div className="space-y-2 pr-2">
                      <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#100d0c]/60">
                        Productos recomendados en Amazon ({region === "ES" ? "España" : "USA / Latam"})
                      </p>
                      {m.recommended_products.map((prod, pIdx) => {
                        const showLiveESPrice =
                          region === "ES" &&
                          prod.region !== "US" &&
                          prod.live === true &&
                          Boolean(prod.price_display);

                        return (
                          <div
                            key={`${prod.asin || prod.title}-${pIdx}`}
                            className="flex items-start gap-2.5 rounded-2xl border border-[#100d0c]/12 bg-white p-2.5 shadow-xs"
                          >
                            {prod.image_url && (
                              <a
                                href={prod.url}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                data-chat-tracked="1"
                                onClick={() => trackChatProductClick(prod)}
                                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-[#100d0c]/10 bg-white p-1.5"
                              >
                                <img
                                  src={prod.image_url}
                                  alt={prod.title}
                                  loading="lazy"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </a>
                            )}

                            <div className="min-w-0 flex-1 space-y-1">
                              {prod.badge && (
                                <span className="inline-block rounded-full bg-[#c8101a]/12 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#c8101a]">
                                  {prod.badge}
                                </span>
                              )}
                              <p className="line-clamp-2 text-xs font-black leading-snug text-[#100d0c]">
                                {prod.title}
                              </p>
                              {prod.reason && (
                                <p className="line-clamp-2 text-[11px] leading-snug text-[#100d0c]/70">
                                  {prod.reason}
                                </p>
                              )}

                              {showLiveESPrice && (
                                <div className="flex flex-wrap items-baseline gap-1.5 pt-0.5">
                                  <span className="font-mono text-sm font-black text-[#100d0c]">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="text-[11px] text-[#100d0c]/45 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  {typeof prod.savings_percentage === "number" &&
                                    prod.savings_percentage > 0 && (
                                      <span className="rounded-full bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-black text-white">
                                        -{prod.savings_percentage}%
                                      </span>
                                    )}
                                  {prod.in_stock && (
                                    <span className="font-mono text-[10px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  )}
                                </div>
                              )}

                              <div className="pt-1">
                                <a
                                  href={prod.url}
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  data-chat-tracked="1"
                                  onClick={() => trackChatProductClick(prod)}
                                  className="inline-flex items-center gap-1 rounded-full bg-[#c8101a] px-3 py-1 text-[11px] font-black text-white transition-colors hover:bg-[#a90c15]"
                                >
                                  <span>
                                    {showLiveESPrice ? "Ver oferta en Amazon.es" : "Ver en Amazon"}
                                  </span>
                                  <span aria-hidden="true">↗</span>
                                </a>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
              </div>
            ))}
            {loading && (
              <div className="max-w-[75%] rounded-2xl bg-white px-3.5 py-2.5 text-xs text-[#100d0c]/60">
                Calculando recomendación...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && messages.length <= 2 && (
            <div className="flex flex-wrap gap-1.5 border-t border-[#100d0c]/10 bg-[#f6eee9] px-3 py-2">
              {suggestions.slice(0, 2).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="rounded-full border border-[#100d0c]/15 bg-white px-2.5 py-1 text-left text-[11px] font-bold text-[#100d0c] hover:border-[#c8101a] hover:text-[#c8101a]"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#100d0c]/12 bg-white p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta sobre piñatas, dulces o kits..."
              className="flex-1 rounded-full border border-[#100d0c]/15 bg-[#f6eee9] px-4 py-2 text-sm text-[#100d0c] placeholder:text-[#100d0c]/45 focus:border-[#c8101a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-full bg-[#c8101a] px-4 py-2 text-xs font-black text-white transition-colors hover:bg-[#a90c15] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
