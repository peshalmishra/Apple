"use client";

import { motion } from "framer-motion";
import { ArrowDown, Heart, Sparkles } from "lucide-react";
import { useState } from "react";
import { playSfx, unlockAudioContext } from "@/lib/sound";

type Props = {
  receiver: string;
  sender: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onOpen: () => void;
};

export default function GiftUnwrapScreen({ receiver, sender, reducedMotion, soundEnabled, onOpen }: Props) {
  const [unwrapping, setUnwrapping] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  function handleUnwrap() {
    if (unwrapping) return;
    setUnwrapping(true);
    setTilt({ rx: 0, ry: 0 });
    unlockAudioContext();
    playSfx("unwrap", soundEnabled);
    window.setTimeout(() => {
      onOpen();
    }, 920);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || unwrapping || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 16 });
  }

  return (
    <motion.div
      className={`gift-screen ${unwrapping ? "is-unwrapping" : ""}`}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: reducedMotion ? 1 : 1.06 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="gift-aurora" aria-hidden="true" />
      <div className="gift-orbit-ring" aria-hidden="true" />
      <div className="gift-stars" aria-hidden="true">
        <span>✦</span><span>✧</span><span>♡</span><span>✦</span><span>⋆</span><span>♡</span>
      </div>

      <div className="gift-content">
        <motion.span
          className="eyebrow inline-flex items-center gap-2"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Sparkles size={13} /> A little something, just for you
        </motion.span>

        <button
          type="button"
          className="gift-illustration"
          aria-label={`Tap to open your birthday surprise, ${receiver}`}
          onClick={handleUnwrap}
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
          disabled={unwrapping}
          data-cursor="play"
        >
          <span className="gift-glow" />
          <span className="gift-halo-ring" aria-hidden="true" />

          {unwrapping && (
            <>
              <motion.div
                className="gift-beam"
                initial={{ opacity: 0, scaleY: 0.2, scaleX: 0.5 }}
                animate={{ opacity: [0, 0.95, 0.45], scaleY: [0.2, 1.4, 1.8], scaleX: [0.5, 1.15, 1.5] }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                aria-hidden="true"
              />
              <div className="gift-light-spill" aria-hidden="true">
                {["✦", "♡", "✨", "✿", "✦", "♡", "★", "🎉"].map((glyph, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 14, scale: 0.3, x: 0 }}
                    animate={{
                      opacity: [0, 1, 0],
                      y: -145 - (i % 3) * 32,
                      x: (i - 3.5) * 26,
                      scale: [0.3, 1.35, 0.8],
                      rotate: (i % 2 ? 1 : -1) * 55,
                    }}
                    transition={{ duration: 0.9, delay: i * 0.035, ease: "easeOut" }}
                  >
                    {glyph}
                  </motion.span>
                ))}
              </div>
            </>
          )}

          <span
            className="gift-tilt-wrap"
            style={{
              transform: `perspective(700px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <motion.span
              className="gift-box"
              animate={
                unwrapping
                  ? { scale: [1, 1.08, 0.94, 1.02], y: [0, 6, -4, 10] }
                  : reducedMotion
                    ? { y: 0 }
                    : { y: [0, -6, 0] }
              }
              transition={
                unwrapping
                  ? { duration: 0.72, ease: [0.22, 1, 0.36, 1] }
                  : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
              }
            >
              <span className="gift-box-shine" aria-hidden="true" />
              <motion.span
                className="gift-ribbon-horizontal"
                animate={unwrapping ? { scaleX: 0.25, opacity: 0 } : { scaleX: 1, opacity: 1 }}
                transition={{ duration: 0.38 }}
                aria-hidden="true"
              />

              <motion.span
                className="gift-lid"
                animate={
                  unwrapping
                    ? { y: -96, x: -16, rotate: -24, opacity: 0, scale: 1.04 }
                    : { y: 0, x: 0, rotate: 0, opacity: 1, scale: 1 }
                }
                transition={{ duration: 0.68, delay: unwrapping ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className="gift-lid-ribbon" aria-hidden="true" />
              </motion.span>

              <motion.span
                className="gift-ribbon"
                animate={unwrapping ? { scaleY: 0.2, opacity: 0 } : { scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.38 }}
              />

              <motion.span
                className="gift-bow"
                animate={
                  unwrapping
                    ? { scale: 1.85, y: -55, rotate: 18, opacity: 0 }
                    : { scale: 1, y: 0, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.45 }}
              >
                ♡
              </motion.span>

              <motion.span
                className="gift-tag"
                animate={
                  unwrapping
                    ? { rotate: 28, y: 18, opacity: 0 }
                    : reducedMotion
                      ? { rotate: 0 }
                      : { rotate: [-4, 4, -4] }
                }
                transition={unwrapping ? { duration: 0.35 } : { duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <i>For</i> {receiver}
              </motion.span>
            </motion.span>
          </span>

          <span className="gift-tap">
            {unwrapping ? "Unwrapping your magic…" : <>Tap to unwrap <ArrowDown size={14} /></>}
          </span>
        </button>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
        >
          Tap to open, <span>{receiver}</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.16 }}
        >
          There&apos;s a little birthday magic waiting inside.
        </motion.p>
        <div className="from-tag">
          <Heart size={13} fill="currentColor" /> From {sender}
        </div>
      </div>

      <div className="gift-brand" aria-label={`Made for ${receiver} by ${sender}`}>
        <span className="brand-icon" aria-hidden="true">
          <Heart size={18} fill="currentColor" strokeWidth={1.5} />
        </span>{" "}
        Made for {receiver}
      </div>
    </motion.div>
  );
}
