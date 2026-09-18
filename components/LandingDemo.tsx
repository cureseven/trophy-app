"use client";

import { useState, type KeyboardEvent } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { JarVisual, type JarTrophyData } from "@/components/JarVisual";
import { MASCOT_COLORS, DEFAULT_MASCOT_EXPRESSION, type MascotColorKey } from "@/lib/mascot-presets";
import { DEFAULT_JAR_SHAPE } from "@/lib/jar-shapes";
import { submitOnEnter } from "@/lib/submit-on-enter";

const MASCOT_COLOR_ORDER = Object.keys(MASCOT_COLORS) as MascotColorKey[];

export function LandingDemo() {
  const t = useTranslations("landingDemo");
  const [title, setTitle] = useState("");
  const [trophies, setTrophies] = useState<JarTrophyData[]>([]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!title.trim()) {
      return;
    }
    const mascotColor = MASCOT_COLOR_ORDER[trophies.length % MASCOT_COLOR_ORDER.length];
    setTrophies((prev) => [...prev, { mascotColor, mascotExpression: DEFAULT_MASCOT_EXPRESSION }]);
    setTitle("");
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    submitOnEnter(e);
  }

  return (
    <div className="flex flex-col items-center w-full max-w-2xl mx-auto px-4 pb-24 pt-8 gap-8">
      <div className="w-full text-center">
        <h1 className="text-xl font-extrabold text-foreground">{t("title")}</h1>
        <p className="text-sm text-foreground-soft mt-1">{t("subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="w-full flex flex-col gap-3 bg-card rounded-3xl p-6 shadow-sm border border-border">
        <input
          type="text"
          maxLength={40}
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("inputPlaceholder")}
          className="w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <button
          type="submit"
          className="w-full rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold py-3 shadow-md"
        >
          {t("submitButton")}
        </button>
      </form>

      <div className="flex flex-col items-center gap-3">
        <JarVisual trophies={trophies} shape={DEFAULT_JAR_SHAPE} size="large" />
        <p className="text-3xl font-extrabold text-foreground">{t("count", { count: trophies.length })}</p>
        <p className="text-xs text-foreground-soft">{t("resetNote")}</p>
      </div>

      <div className="w-full text-center bg-accent-soft/30 rounded-2xl p-5 flex flex-col items-center gap-3">
        <p className="text-sm text-foreground">{t("ctaText")}</p>
        <div className="flex gap-3">
          <Link
            href="/signup"
            className="rounded-full bg-accent hover:bg-accent-strong transition-colors text-white font-bold px-6 py-2 text-sm"
          >
            {t("signupLink")}
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-border hover:bg-background transition-colors text-foreground font-bold px-6 py-2 text-sm"
          >
            {t("loginLink")}
          </Link>
        </div>
      </div>
    </div>
  );
}
