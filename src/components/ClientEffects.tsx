"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { CHAT_ENDPOINT } from "@/lib/chat-constants";

function getOrCreateVisitorId(): string {
  try {
    let vid = window.localStorage.getItem("mipinata_visitor_id");
    if (!vid) {
      vid = `mpn-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem("mipinata_visitor_id", vid);
    }
    return vid;
  } catch {
    return "mipinata-visitor";
  }
}

function isAmazonAffiliateHost(href: string): boolean {
  try {
    const u = new URL(href);
    const host = u.hostname.toLowerCase();
    return (
      host === "amazon.es" ||
      host.endsWith(".amazon.es") ||
      host === "amazon.com" ||
      host.endsWith(".amazon.com") ||
      host === "amzn.to"
    );
  } catch {
    return false;
  }
}

export default function ClientEffects() {
  const pathname = usePathname();

  // 1. GPU scroll reveal animations
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (els.length === 0) return;

    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  // 2. Global 0ms non-blocking Amazon click detector -> mipinata_chat_clicks
  useEffect(() => {
    const onGlobalClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || !anchor.href) return;
      if (anchor.dataset.chatTracked === "1") return;
      if (!isAmazonAffiliateHost(anchor.href)) return;

      const cleanSlug =
        window.location.pathname.replace(/^\/+|\/+$/g, "") || "home";
      const payload = JSON.stringify({
        action: "track_click",
        category: "amazon",
        target_url: anchor.href,
        page_url: window.location.href,
        article_slug: cleanSlug,
        article_title: document.title || cleanSlug,
        visitor_id: getOrCreateVisitorId(),
      });

      try {
        if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
          const blob = new Blob([payload], { type: "application/json" });
          const queued = navigator.sendBeacon(CHAT_ENDPOINT, blob);
          if (queued) return;
        }
      } catch {
        // fall back to keepalive fetch
      }

      fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    };

    document.addEventListener("click", onGlobalClick, true);
    return () => document.removeEventListener("click", onGlobalClick, true);
  }, []);

  return null;
}
