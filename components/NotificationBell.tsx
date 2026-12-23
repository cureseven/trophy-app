"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { deleteNotificationAction } from "@/lib/actions/notification";
import { type NotificationSummary } from "@/lib/queries/notification";
import { NOTIFICATION_TYPE } from "@/lib/notification-types";

const MAX_BADGE = 9;

// Lucide's Bell with the SVG box cropped tightly around all of its ink
// (bell body through the clapper arc), so the whole icon centers like the
// neighbouring header icons.
function BellIcon() {
  return (
    <svg
      width="20"
      height="17.75"
      viewBox="0 1 24 21.3"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10.268 21a2 2 0 0 0 3.464 0" />
      <path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" />
    </svg>
  );
}

export function NotificationBell({ items, totalCount }: NotificationSummary) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const t = useTranslations("notification");

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function handlePointerDown(e: PointerEvent) {
      if (!containerRef.current?.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleSelect(notificationId: string, trophyId: string) {
    startTransition(async () => {
      await deleteNotificationAction(notificationId);
      setIsOpen(false);
      router.push(`/trophies/${trophyId}`);
      router.refresh();
    });
  }

  return (
    <div ref={containerRef} className="relative flex items-center">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t("aria")}
        aria-expanded={isOpen}
        className="relative flex p-1 -m-1 text-foreground-soft hover:text-foreground transition-colors"
      >
        <BellIcon />
        {totalCount > 0 && (
          <span className="absolute -top-1 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-accent-strong text-white text-[10px] font-bold flex items-center justify-center">
            {totalCount > MAX_BADGE ? `${MAX_BADGE}+` : totalCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-[-3.5rem] top-full mt-3 w-72 z-50">
          <div className="absolute right-[3.25rem] -top-1.5 w-3 h-3 rotate-45 bg-card border-l border-t border-border" />
          <div className="relative bg-card rounded-2xl border border-border shadow-lg overflow-hidden">
            {items.length === 0 ? (
              <p className="px-4 py-6 text-sm text-center text-foreground-soft">{t("empty")}</p>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleSelect(item.id, item.trophyId)}
                      className="w-full text-left px-4 py-3 text-sm text-foreground hover:bg-background transition-colors disabled:opacity-60 break-words"
                    >
                      {item.type === NOTIFICATION_TYPE.trophyReceived
                        ? t("received", { username: item.actorUsername, title: item.trophyTitle })
                        : t("published", { username: item.actorUsername, title: item.trophyTitle })}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
