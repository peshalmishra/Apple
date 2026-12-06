"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, Check, Heart, LockKeyhole, Sparkles } from "lucide-react";
import { useRef, useState } from "react";
import { playSfx, unlockAudioContext } from "@/lib/sound";

type Props = {
  receiver: string;
  sender: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onOpen: () => void;
};

const SECRET_ANSWER = "takliyaaaa";

const DODGE_TAUNTS = [
  "Hehe, can't catch me! 😜",
  "Answer the question first! 👀",
  "Too slowww! 💨",
  "Nice try! Enter the nickname 🤭",
  "Almost had it! Type the answer 💖",
];

export default function GiftUnwrapScreen({ receiver, sender, reducedMotion, soundEnabled, onOpen }: Props) {
  const [answer, setAnswer] = useState("");
  const [giftUnlocked, setGiftUnlocked] = useState(false);
  const [wrongAttempt, setWrongAttempt] = useState(false);
  const [dodgeOffset, setDodgeOffset] = useState({ x: 0, y: 0, rot: 0 });
  const [dodgeCount, setDodgeCount] = useState(0);
  const [unwrapping, setUnwrapping] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  function dodgeGift() {
    if (giftUnlocked || unwrapping) return;
    unlockAudioContext();
    playSfx("tick", soundEnabled);

    const isNarrow = typeof window !== "undefined" && window.innerWidth < 520;
    const maxX = isNarrow ? 74 : 165;
    const minY = isNarrow ? -58 : -88;
    const maxY = 8;

    let nextX = dodgeOffset.x;
    let nextY = dodgeOffset.y;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidateX = Math.round((Math.random() * 2 - 1) * maxX);
      const candidateY = Math.round(minY + Math.random() * (maxY - minY));
      if (Math.hypot(candidateX - dodgeOffset.x, candidateY - dodgeOffset.y) >= (isNarrow ? 65 : 105)) {
        nextX = candidateX;
        nextY = candidateY;
        break;
      }
    }

    setDodgeOffset({
      x: nextX,
      y: nextY,
      rot: nextX >= dodgeOffset.x ? 9 : -9,
    });
    setDodgeCount((c) => c + 1);
  }

  function handleAnswerChange(value: string) {
    setAnswer(value);
    setWrongAttempt(false);
    if (value.trim().toLowerCase() === SECRET_ANSWER) {
      unlockAudioContext();
      setGiftUnlocked(true);
      setDodgeOffset({ x: 0, y: 0, rot: 0 });
      playSfx("sparkle", soundEnabled);
    }
  }

  function handleAnswerSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (answer.trim().toLowerCase() === SECRET_ANSWER) {
      unlockAudioContext();
      setGiftUnlocked(true);
      setDodgeOffset({ x: 0, y: 0, rot: 0 });
      setWrongAttempt(false);
      playSfx("sparkle", soundEnabled);
    } else {
      setWrongAttempt(true);
      playSfx("flip", soundEnabled);
    }
  }

  function handleGiftAction() {
    if (!giftUnlocked) {
      dodgeGift();
      inputRef.current?.focus();
      return;
    }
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
    if (!giftUnlocked || reducedMotion || unwrapping || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 16 });
  }

  const tauntText = dodgeCount > 0 ? DODGE_TAUNTS[(dodgeCount - 1) % DODGE_TAUNTS.length] : null;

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

        <div className="gift-runaway-arena">
          <motion.div
            className="gift-runaway-mover"
            animate={{
              x: giftUnlocked ? 0 : dodgeOffset.x,
              y: giftUnlocked ? 0 : dodgeOffset.y,
              rotate: giftUnlocked ? 0 : dodgeOffset.rot,
            }}
            transition={{ type: "spring", stiffness: 390, damping: 20 }}
          >
            <button
              type="button"
              className="gift-illustration"
              aria-label={
                giftUnlocked
                  ? `Tap to open your birthday surprise, ${receiver}`
                  : "Answer the nickname question first to catch the gift"
              }
              onMouseEnter={() => {
                if (!giftUnlocked) dodgeGift();
              }}
              onPointerDown={(e) => {
                if (!giftUnlocked && e.pointerType !== "mouse") {
                  e.preventDefault();
                  dodgeGift();
                }
              }}
              onClick={handleGiftAction}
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
                {unwrapping ? (
                  "Unwrapping your magic…"
                ) : giftUnlocked ? (
                  <>
                    Tap to unwrap <ArrowDown size={14} />
                  </>
                ) : (
                  <>{tauntText ?? "Catch me if you can 😜"}</>
                )}
              </span>
            </button>
          </motion.div>
        </div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.08 }}
        >
          {giftUnlocked ? (
            <>
              Tap to open, <span>{receiver}</span>
            </>
          ) : (
            <>
              Catch the gift, <span>{receiver}</span>
            </>
          )}
        </motion.h1>

        <AnimatePresence mode="wait">
          {!giftUnlocked ? (
            <motion.form
              key="gift-gate-form"
              className={`gift-gate-card ${wrongAttempt ? "is-wrong" : ""}`}
              onSubmit={handleAnswerSubmit}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <label htmlFor="gift-nickname-input" className="gift-gate-question">
                <LockKeyhole size={14} /> What nickname do I call you the most?
              </label>
              <div className="gift-gate-row">
                <input
                  ref={inputRef}
                  id="gift-nickname-input"
                  type="text"
                  className="input gift-gate-input"
                  placeholder="Type your nickname…"
                  value={answer}
                  onChange={(e) => handleAnswerChange(e.target.value)}
                  autoComplete="off"
                />
                <button type="submit" className="primary-button !min-h-11 !px-4 !text-xs">
                  Catch it
                </button>
              </div>
              {wrongAttempt && (
                <p className="gift-gate-error" role="alert">
                  Nope! Think harder, cutieee 👀
                </p>
              )}
            </motion.form>
          ) : (
            <motion.div
              key="gift-gate-unlocked"
              className="gift-gate-unlocked"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Check size={15} /> Yayy! You caught it! Now tap the gift above 💖
            </motion.div>
          )}
        </AnimatePresence>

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
