export const CHAT_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/mipinata-chat";

export const OPEN_CHAT_EVENT = "mipinata-open-chat";
export const CALCULATOR_PRESET_EVENT = "mipinata-calculator-preset";

export function openChatWithPrompt(prompt?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(OPEN_CHAT_EVENT, { detail: { prompt } }));
}

export function scrollToCalculator(preset?: { presetId?: string; kids?: number; ageBracket?: string }) {
  if (typeof window === "undefined") return;
  if (preset) {
    window.dispatchEvent(new CustomEvent(CALCULATOR_PRESET_EVENT, { detail: preset }));
  }
  const el = document.getElementById("calculadora");
  if (el) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  } else {
    window.location.href = "/calculadora-fiesta/";
  }
}
