"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useI18n } from "@/lib/i18n";

interface IntroModalProps {
  name: string;
  note: string;
  onNote: (s: string) => void;
  onSend: () => void;
  onCancel: () => void;
  /** The tour types the note itself; the textarea is read-only then. */
  readOnly?: boolean;
}

export function IntroModal({ name, note, onNote, onSend, onCancel, readOnly }: IntroModalProps) {
  const { t } = useI18n();
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!readOnly) ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !readOnly && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, readOnly]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-3 sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={readOnly ? undefined : onCancel}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-title"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-line bg-surface p-5 shadow-2xl"
      >
        <h2 id="intro-title" className="text-xl font-semibold">{t("app.introTitle", { name })}</h2>
        <p className="mt-1 text-sm text-muted">{t("app.introHelp")}</p>
        <textarea
          ref={ref}
          value={note}
          readOnly={readOnly}
          onChange={(e) => onNote(e.target.value.slice(0, 500))}
          placeholder={t("app.introPlaceholder")}
          rows={5}
          data-tour="intro-note"
          className="mt-4 w-full resize-none rounded-xl border border-line bg-paper p-3 text-sm"
        />
        <div className="mt-1 flex justify-between text-xs text-muted">
          <span>{t("app.introLimit")}</span>
          <span>{note.length}/500</span>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded-full px-4 py-2 text-sm text-muted hover:text-ink">
            {t("app.introCancel")}
          </button>
          <button
            type="button"
            onClick={onSend}
            disabled={note.trim().length < 10}
            data-tour="intro-send"
            className="rounded-full bg-green px-4 py-2 text-sm font-medium text-paper disabled:opacity-40"
          >
            {t("app.introSend")}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
