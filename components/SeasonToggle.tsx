"use client";

import { seasonStorageKey, seasonTheme } from "@/lib/season";

const copy = {
  en: { off: "Turn off holiday decorations", on: "Turn on holiday decorations" },
  zh: { off: "关闭节日装扮", on: "开启节日装扮" },
} as const;

/**
 * Footer switch. Visibility is pure CSS (html[data-season-ui], set by the head script before
 * first paint), and both labels are always rendered, so JS only binds the click and nothing shifts.
 */
export function SeasonToggle({ locale }: { locale: "en" | "zh" }) {
  if (!seasonTheme) return null;
  const t = copy[locale];
  const toggle = () => {
    const root = document.documentElement;
    const turnOn = root.getAttribute("data-season") !== "xmas";
    if (turnOn) root.setAttribute("data-season", "xmas");
    else root.removeAttribute("data-season");
    try {
      if (turnOn) localStorage.removeItem(seasonStorageKey);
      else localStorage.setItem(seasonStorageKey, "off");
    } catch {
      // storage unavailable: the choice only lasts for this page view
    }
  };
  return (
    <button type="button" id="season-toggle" className="season-only" onClick={toggle}>
      <span className="season-off">{t.off}</span>
      <span className="season-on">{t.on}</span>
    </button>
  );
}
