"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, LockKeyhole, MailOpen, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { playSfx } from "@/lib/sound";

type OpenWhenLetter = {
  title: string;
  subtitle: string;
  message: string;
  unlockAt?: string;
};

type Props = {
  slug: string;
  sender: string;
  letters: OpenWhenLetter[];
  now: number;
  reducedMotion: boolean;
  soundEnabled: boolean;
};

export default function OpenWhenSection({ slug, sender, letters, now, reducedMotion, soundEnabled }: Props) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [stage, setStage] = useState<"opening" | "reading">("opening");
  const [readIndices, setReadIndices] = useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = window.localStorage.getItem(`apple-open-when-read:${slug}`);
      return saved ? (JSON.parse(saved) as number[]) : [];
    } catch {
      return [];
    }
  });

  const openEnvelope = useCallback(
    (index: number) => {
      setActiveIndex(index);
      setStage(reducedMotion ? "reading" : "opening");
      playSfx("seal", soundEnabled);
      setReadIndices((prev) => {
        const next = prev.includes(index) ? prev : [...prev, index];
        try {
          window.localStorage.setItem(`apple-open-when-read:${slug}`, JSON.stringify(next));
        } catch {
          // optional
        }
        return next;
      });
    },
    [reducedMotion, slug, soundEnabled],
  );

  useEffect(() => {
    if (activeIndex === null || stage !== "opening") return;
    const timer = window.setTimeout(() => setStage("reading"), 680);
    return () => window.clearTimeout(timer);
  }, [activeIndex, stage]);

  const closeModal = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const isLocked = useCallback(
    (letter: OpenWhenLetter) => Boolean(letter.unlockAt && new Date(letter.unlockAt).getTime() > now),
    [now],
  );

  const stepLetter = useCallback(
    (delta: number) => {
      if (activeIndex === null) return;
      const list = letters.slice(0, 6);
      for (let offset = 1; offset <= list.length; offset += 1) {
        const candidate = (activeIndex + delta * offset + list.length) % list.length;
        if (!isLocked(list[candidate])) {
          openEnvelope(candidate);
          return;
        }
      }
    },
    [activeIndex, isLocked, letters, openEnvelope],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeModal();
      else if (event.key === "ArrowRight") stepLetter(1);
      else if (event.key === "ArrowLeft") stepLetter(-1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, closeModal, stepLetter]);

  const visibleLetters = letters.slice(0, 6);
  const currentLetter = activeIndex !== null ? visibleLetters[activeIndex] : null;

  return (
    <section id="letters" className="section-space page-width">
      <div className="section-heading text-center">
        <span className="section-emoji section-emoji-float" aria-hidden="true">📨</span>
        <span className="eyebrow">For a day that needs a little extra</span>
        <h2 className="section-title">Open when…</h2>
        <p className="section-copy">
          Break the seal whenever the moment arrives.{" "}
          {readIndices.length > 0 && (
            <span className="open-when-count">({readIndices.length}/{visibleLetters.length} opened)</span>
          )}
        </p>
      </div>

      <div className="envelope-grid">
        {visibleLetters.map((letter, index) => {
          const locked = isLocked(letter);
          const wasRead = readIndices.includes(index);
          return (
            <button
              key={index}
              type="button"
              className={`envelope-card ${wasRead ? "is-read" : ""}`}
              onClick={() => openEnvelope(index)}
              disabled={locked}
              data-cursor={locked ? undefined : "letter"}
              aria-label={locked ? `${letter.title}, opens ${new Date(letter.unlockAt!).toLocaleString()}` : letter.title}
            >
              <span className="envelope-flap-decor" aria-hidden="true" />
              <div className="envelope-card-top">
                <span className="envelope-seal-badge" aria-hidden="true">
                  {locked ? <LockKeyhole size={14} /> : wasRead ? <MailOpen size={15} /> : "♡"}
                </span>
                {wasRead && !locked && (
                  <span className="envelope-read-tag"><Check size={11} /> Opened</span>
                )}
              </div>
              <strong>{letter.title}</strong>
              <span>{letter.subtitle}</span>
              <small>
                {locked ? `OPENS ${new Date(letter.unlockAt!).toLocaleString()}` : wasRead ? "READ AGAIN" : "BREAK SEAL TO OPEN"}
              </small>
            </button>
          );
        })}
      </div>

      <AnimatePresence>
        {currentLetter && activeIndex !== null && (
          <div
            className="modal-backdrop"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeModal();
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={currentLetter.title}
              initial={reducedMotion ? false : { opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.28 }}
              className="modal-card envelope-modal-card soft-card rounded-3xl"
            >
              <button type="button" onClick={closeModal} className="icon-button absolute right-4 top-4" aria-label="Close">
                <X size={18} />
              </button>

              <AnimatePresence mode="wait">
                {stage === "opening" ? (
                  <motion.div
                    key="unfolding"
                    className="envelope-unfold-stage"
                    initial={{ opacity: 0.4, scale: 0.92 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, y: -16, scale: 1.03 }}
                    transition={{ duration: 0.35 }}
                  >
                    <div className="unfolding-envelope">
                      <motion.div
                        className="unfolding-flap"
                        initial={{ rotateX: 0 }}
                        animate={{ rotateX: -165 }}
                        transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                      />
                      <motion.div
                        className="unfolding-sheet"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: -38, opacity: 1 }}
                        transition={{ delay: 0.16, duration: 0.45, ease: "easeOut" }}
                      >
                        <span>♡</span>
                      </motion.div>
                      <motion.div
                        className="unfolding-seal"
                        initial={{ scale: 1, opacity: 1 }}
                        animate={{ scale: 1.6, opacity: 0 }}
                        transition={{ duration: 0.32 }}
                      >
                        ♡
                      </motion.div>
                    </div>
                    <p className="unfolding-label"><Sparkles size={13} /> Opening your envelope…</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`reading-${activeIndex}`}
                    className="envelope-letter-sheet"
                    initial={reducedMotion ? false : { opacity: 0, y: 26 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div className="envelope-sheet-crest">
                      <span>✉</span>
                      <small>{String(activeIndex + 1).padStart(2, "0")} / {String(visibleLetters.length).padStart(2, "0")}</small>
                    </div>
                    <span className="eyebrow block mt-3">A note for a day just like this</span>
                    <h3 className="envelope-sheet-title">{currentLetter.title}</h3>
                    <p className="envelope-sheet-subtitle">{currentLetter.subtitle}</p>
                    <div className="envelope-sheet-divider" aria-hidden="true" />
                    <motion.p
                      className="envelope-sheet-message"
                      initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12, duration: 0.45 }}
                    >
                      {currentLetter.message}
                    </motion.p>
                    <motion.p
                      className="envelope-sheet-sign"
                      initial={reducedMotion ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.24, duration: 0.4 }}
                    >
                      With love, {sender}
                    </motion.p>

                    <div className="envelope-sheet-actions">
                      <div className="flex gap-2">
                        <button type="button" className="quiet-button !min-h-9 !px-3 !text-xs" onClick={() => stepLetter(-1)}>
                          <ChevronLeft size={14} /> Prev
                        </button>
                        <button type="button" className="quiet-button !min-h-9 !px-3 !text-xs" onClick={() => stepLetter(1)}>
                          Next <ChevronRight size={14} />
                        </button>
                      </div>
                      <button type="button" className="primary-button !min-h-9 !px-4 !text-xs" onClick={closeModal}>
                        Fold &amp; close
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
