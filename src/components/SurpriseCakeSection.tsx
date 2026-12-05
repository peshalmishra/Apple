"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, RotateCcw, Sparkles } from "lucide-react";
import { useState } from "react";
import { playSfx } from "@/lib/sound";

type Props = {
  receiver: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onCelebrate: () => void;
  onReplayAll: () => void;
  onEnter: () => void;
};

export default function SurpriseCakeSection({
  receiver,
  reducedMotion,
  soundEnabled,
  onCelebrate,
  onReplayAll,
  onEnter,
}: Props) {
  const [candleLit, setCandleLit] = useState(true);
  const [smokeVisible, setSmokeVisible] = useState(false);
  const [cakeCut, setCakeCut] = useState(false);
  const [finalSurprise, setFinalSurprise] = useState(false);

  function blowCandle() {
    if (!candleLit) {
      // Allow relighting!
      setCandleLit(true);
      setSmokeVisible(false);
      playSfx("sparkle", soundEnabled);
      return;
    }
    setCandleLit(false);
    setSmokeVisible(true);
    playSfx("blow", soundEnabled);
    window.setTimeout(() => setSmokeVisible(false), 1800);
  }

  function cutCake() {
    if (cakeCut) return;
    setCakeCut(true);
    playSfx("cut", soundEnabled);
    onCelebrate();
  }

  function revealFinal() {
    setFinalSurprise(true);
    playSfx("win", soundEnabled);
    onCelebrate();
  }

  function resetAndReplay() {
    setFinalSurprise(false);
    setCandleLit(true);
    setSmokeVisible(false);
    setCakeCut(false);
    onReplayAll();
  }

  return (
    <section id="surprise" className="special-surprise" onMouseEnter={onEnter}>
      <div className="special-surprise-content">
        <span className="section-emoji section-emoji-bounce" aria-hidden="true">🎁</span>
        <AnimatePresence mode="wait">
          {!finalSurprise ? (
            <motion.div
              key="teaser"
              className="surprise-teaser"
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.35 }}
            >
              <span className="eyebrow">One more little thing</span>
              <h2>Is there a surprise left?</h2>

              <div className={`birthday-cake ${cakeCut ? "is-cut" : ""}`} aria-label="Interactive birthday cake">
                <div className="cake-plate" />
                <div className="cake-layers">
                  <i />
                  <i />
                  <i />
                  <span className="cake-frosting-drip" aria-hidden="true" />
                </div>

                {cakeCut && (
                  <motion.div
                    className="cake-slice-plate"
                    initial={reducedMotion ? false : { opacity: 0, x: -24, y: -12, scale: 0.8 }}
                    animate={{ opacity: 1, x: 76, y: 16, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 20 }}
                    aria-hidden="true"
                  >
                    🍰
                  </motion.div>
                )}

                <button
                  type="button"
                  className={`candle ${candleLit ? "lit" : "out"}`}
                  onClick={blowCandle}
                  aria-label={candleLit ? "Blow out the candle" : "Relight the candle"}
                >
                  <span className="candle-flame" />
                </button>

                {smokeVisible && !reducedMotion && (
                  <div className="candle-smoke" aria-hidden="true">
                    <motion.i
                      initial={{ opacity: 0.7, y: 0, x: 0, scale: 0.6 }}
                      animate={{ opacity: 0, y: -44, x: -10, scale: 1.8 }}
                      transition={{ duration: 1.4, ease: "easeOut" }}
                    />
                    <motion.i
                      initial={{ opacity: 0.6, y: 0, x: 0, scale: 0.5 }}
                      animate={{ opacity: 0, y: -56, x: 12, scale: 2.1 }}
                      transition={{ duration: 1.6, delay: 0.15, ease: "easeOut" }}
                    />
                  </div>
                )}

                {candleLit ? (
                  <span className="cake-hint">Tap the candle to make a wish &amp; blow it out</span>
                ) : (
                  <button type="button" className="cake-cut" onClick={cutCake}>
                    {cakeCut ? "A slice is served for you ♡" : "Cut the birthday cake 🍰"}
                  </button>
                )}
              </div>

              <button
                type="button"
                className="primary-button surprise-pulse mt-4"
                onClick={revealFinal}
              >
                Open the secret surprise <Heart size={16} fill="currentColor" />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="reveal"
              className="surprise-reveal"
              initial={reducedMotion ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="rose-petals" aria-hidden="true">
                {Array.from({ length: 20 }, (_, index) => (
                  <i key={index} style={{ left: `${(index * 29) % 100}%`, animationDelay: `${index * 0.12}s` }} />
                ))}
              </div>
              <motion.span
                className="closing-heart inline-block"
                animate={reducedMotion ? {} : { scale: [1, 1.18, 1] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                ♡
              </motion.span>
              <span className="eyebrow block mt-2">The very last page</span>
              <h2>{receiver}, you are deeply loved.</h2>
              <p>May this year return every kindness and warmth you have given to the world.</p>
              <div className="flex flex-wrap justify-center gap-3">
                <button type="button" className="primary-button" onClick={onCelebrate}>
                  Throw more confetti <Sparkles size={15} />
                </button>
                <button type="button" className="quiet-button" onClick={resetAndReplay}>
                  Replay the experience <RotateCcw size={15} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
