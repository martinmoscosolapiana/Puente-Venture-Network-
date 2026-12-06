"use client";

import { usePathname } from "next/navigation";
import { SITE_URL, WHATSAPP_CHANNEL_URL } from "@/lib/config";
import { track } from "@/lib/puente/track";
import { SPANISH_FIRST } from "@/lib/i18n";
import { useTx } from "./bits";

export function WhatsAppIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}

/**
 * Opens WhatsApp with a Spanish message and the link. If the visitor came through an embajador's
 * referral link, the code travels with the share.
 */
export function WhatsAppShare({ kind, id, text, path, className = "" }: { kind: "job" | "startup"; id: string; text: string; path: string; className?: string }) {
  const { tx } = useTx();
  const share = () => {
    const ref = document.cookie.match(/(?:^|; )puente_ref=([^;]+)/)?.[1];
    const url = `${SITE_URL}${path}${ref ? `?ref=${ref}` : ""}`;
    track("whatsapp_share", { kind, id });
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, "_blank", "noopener");
  };
  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-[#25D366] bg-paper px-5 py-3 font-semibold text-ink transition-colors hover:bg-[#25D366]/10 ${className}`}
    >
      <WhatsAppIcon className="h-5 w-5 text-[#1da851]" />
      {tx("Compartir por WhatsApp", "Share on WhatsApp")}
    </button>
  );
}

/** "Top 10 startup jobs every week on WhatsApp". Shows "Muy pronto" until the channel link is set in lib/config.ts. */
export function WhatsAppChannelCta() {
  const { tx } = useTx();
  const path = usePathname() ?? "";
  // Shown on the job-seeker pages and the home page; not on forms or legal pages.
  if (path !== "/" && !SPANISH_FIRST.some((p) => path.startsWith(p))) return null;
  const ready = Boolean(WHATSAPP_CHANNEL_URL);
  return (
    <section aria-label={tx("Canal de WhatsApp", "WhatsApp channel")} className="border-t border-line bg-crema">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
            <WhatsAppIcon />
          </span>
          <div>
            <p className="font-display text-lg font-semibold text-ink">{tx("Recibe el Top 10 de empleos startup cada semana en WhatsApp", "Get the Top 10 startup jobs every week on WhatsApp")}</p>
            <p className="text-sm text-muted">{tx("Gratis. Solo empleos verificados. Sales cuando quieras.", "Free. Verified jobs only. Leave whenever you want.")}</p>
          </div>
        </div>
        {ready ? (
          <a href={WHATSAPP_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1da851] px-5 py-3 font-semibold text-white hover:bg-[#178a43]">
            {tx("Unirme al canal", "Join the channel")}
          </a>
        ) : (
          <span className="inline-flex items-center justify-center rounded-full border border-line bg-paper px-5 py-3 text-sm font-semibold text-muted" aria-disabled="true">
            {tx("Muy pronto", "Coming soon")}
          </span>
        )}
      </div>
    </section>
  );
}
