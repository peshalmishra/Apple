"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, FastForward, LockOpen, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { playSfx } from "@/lib/sound";

type Props = {
  birthday: string;
  receiver: string;
  sender: string;
  pages: string[];
  reducedMotion: boolean;
  soundEnabled: boolean;
  onEnter: () => void;
};

export default function LetterSection({
  birthday,
  receiver,
  sender,
  pages,
  reducedMotion,
  soundEnabled,
  onEnter,
}: Props) {
  const [sealed, setSealed] = useState(true);
  const [breakingSeal, setBreakingSeal] = useState(false);
  const [letterPage, setLetterPage] = useState(0);
  const [direction, setDirection] = useState(1);
  const [visibleChars, setVisibleChars] = useState(0);
  const [replaySeed, setReplaySeed] = useState(0);

  const selectedLetter = pages[letterPage] ?? "";
  const displayedChars = reducedMotion ? selectedLetter.length : visibleChars;
  const isTyping = !sealed && displayedChars < selectedLetter.length;

  useEffect(() => {
    if (sealed || !selectedLetter || reducedMotion) return;
    let count = 0;
    let timer = 0;
    let cancelled = false;

    const resetId = window.setTimeout(() => setVisibleChars(0), 0);

    const step = () => {
      if (cancelled) return;
      const nextChar = selectedLetter[count];
      const increment = nextChar === " " ? 2 : 2;
      count = Math.min(count + increment, selectedLetter.length);
      setVisibleChars(count);
      if (count < selectedLetter.length) {
        const lastChar = selectedLetter[count - 1];
        const pause =
          lastChar === "." || lastChar === "!" || lastChar === "?"
            ? 145
            : lastChar === "," || lastChar === ":"
              ? 80
              : 24;
        timer = window.setTimeout(step, pause);
      }
    };

    timer = window.setTimeout(step, 180);
    return () => {
      cancelled = true;
      window.clearTimeout(resetId);
      window.clearTimeout(timer);
    };
  }, [sealed, selectedLetter, reducedMotion, replaySeed]);

  const handleBreakSeal = useCallback(() => {
    if (breakingSeal) return;
    setBreakingSeal(true);
    playSfx("seal", soundEnabled);
    window.setTimeout(() => {
      setSealed(false);
      setBreakingSeal(false);
    }, reducedMotion ? 40 : 620);
  }, [breakingSeal, reducedMotion, soundEnabled]);

  const goToPage = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= pages.length || nextIndex === letterPage) return;
      setDirection(nextIndex > letterPage ? 1 : -1);
      setLetterPage(nextIndex);
      playSfx("flip", soundEnabled);
    },
    [letterPage, pages.length, soundEnabled],
  );

  const revealAll = () => {
    setVisibleChars(selectedLetter.length);
    playSfx("sparkle", soundEnabled);
  };

  const replayTyping = () => {
    setVisibleChars(0);
    setReplaySeed((s) => s + 1);
  };

  const progressPercent = ((letterPage + (selectedLetter.length ? displayedChars / selectedLetter.length : 1)) / Math.max(1, pages.length)) * 100;

  return (
    <section id="letter" className="section-space page-width" onMouseEnter={onEnter}>
      <div className="section-heading text-center">
        <span className="section-emoji section-emoji-sway" aria-hidden="true">💌</span>
        <span className="eyebrow">A few words from the heart</span>
        <h2 className="section-title">A letter for you</h2>
        <p className="section-copy">A little note to keep, from {sender}.</p>
      </div>

      <AnimatePresence mode="wait">
        {sealed ? (
          <motion.div
            key="sealed-letter"
            className={`sealed-letter-stage ${breakingSeal ? "is-breaking" : ""}`}
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -22, scale: 1.02 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            data-cursor="letter"
          >
            <div className="sealed-envelope-shell">
              <div className="sealed-envelope-flap" />
              <div className="sealed-envelope-body">
                <span className="sealed-to">For {receiver}</span>
                <p className="sealed-subtitle">With {pages.length} pages written just for your birthday</p>
                <button
                  type="button"
                  className="wax-seal-button"
                  onClick={handleBreakSeal}
                  aria-label="Break the wax seal to read your letter"
                >
                  <span className="wax-seal-ring" />
                  <span className="wax-seal-core">♡</span>
                </button>
                <span className="sealed-cta">
                  <Sparkles size={13} /> {breakingSeal ? "Unfolding stationery…" : "Tap the wax seal to open"}
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="open-letter"
            className="letter-card"
            initial={reducedMotion ? false : { opacity: 0, y: 34, rotateX: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            data-cursor="letter"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") goToPage(letterPage + 1);
              else if (e.key === "ArrowLeft") goToPage(letterPage - 1);
            }}
          >
            <div className="letter-decoration" aria-hidden="true">❦</div>
            <div className="letter-reading-bar" aria-hidden="true">
              <span style={{ width: `${progressPercent}%` }} />
            </div>

            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={letterPage}
                custom={direction}
                className="letter-paper"
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, x: direction * 34, rotateY: direction * 6 }
                }
                animate={{ opacity: 1, x: 0, rotateY: 0 }}
                exit={
                  reducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: direction * -34, rotateY: direction * -6 }
                }
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="letter-header-row">
                  <button
                    type="button"
                    className="letter-reseal-chip"
                    onClick={() => setSealed(true)}
                    title="Fold letter back into its sealed envelope"
                  >
                    <LockOpen size={12} /> Re-seal
                  </button>
                  <p className="letter-date">{birthday}</p>
                </div>

                <p className="letter-dear">Meri jaanu,</p>
                <p className="letter-body">
                  {selectedLetter.slice(0, displayedChars)}
                  {isTyping && <span className="type-cursor" aria-hidden="true">|</span>}
                </p>

                {letterPage === pages.length - 1 && !isTyping && (
                  <motion.p
                    className="letter-signature"
                    initial={reducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                  >
                    Always yours, {sender}
                  </motion.p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="letter-controls">
              <div className="letter-page-meta">
                <span>Page {letterPage + 1} of {pages.length}</span>
                <div className="letter-page-dots" role="tablist" aria-label="Letter pages">
                  {pages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      role="tab"
                      aria-selected={idx === letterPage}
                      aria-label={`Go to page ${idx + 1}`}
                      className={idx === letterPage ? "active" : ""}
                      onClick={() => goToPage(idx)}
                    />
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isTyping ? (
                  <button type="button" className="quiet-button letter-action-btn" onClick={revealAll}>
                    <FastForward size={14} /> Read all
                  </button>
                ) : (
                  <button type="button" className="quiet-button letter-action-btn" onClick={replayTyping} aria-label="Replay ink animation">
                    <RotateCcw size={13} /> Replay
                  </button>
                )}
                <button
                  type="button"
                  className="quiet-button"
                  disabled={letterPage === 0}
                  onClick={() => goToPage(letterPage - 1)}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <button
                  type="button"
                  className="quiet-button"
                  disabled={letterPage === pages.length - 1}
                  onClick={() => goToPage(letterPage + 1)}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
