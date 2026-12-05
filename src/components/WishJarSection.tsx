"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { useState } from "react";
import { playSfx } from "@/lib/sound";
import { deliverMessageToSender } from "@/lib/send-message";

type Props = {
  sender: string;
  senderEmail?: string;
  recipientLabel: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
};

type JarOrb = {
  id: number;
  text: string;
  left: number;
  bottom: number;
  delay: number;
};

export default function WishJarSection({
  sender,
  senderEmail,
  recipientLabel,
  reducedMotion,
  soundEnabled,
}: Props) {
  const [wish, setWish] = useState("");
  const [wishSending, setWishSending] = useState(false);
  const [wishSent, setWishSent] = useState(false);
  const [wishToSender, setWishToSender] = useState(false);
  const [wishEmailed, setWishEmailed] = useState(false);
  const [wishFallbackHref, setWishFallbackHref] = useState("");
  const [wishCount, setWishCount] = useState(0);
  const [orbs, setOrbs] = useState<JarOrb[]>([
    { id: 1, text: "A year full of warm mornings", left: 32, bottom: 24, delay: 0 },
    { id: 2, text: "New places & gentle adventures", left: 60, bottom: 34, delay: 0.7 },
    { id: 3, text: "Endless reasons to laugh", left: 45, bottom: 18, delay: 1.4 },
  ]);
  const [peekText, setPeekText] = useState<string | null>(null);

  async function submitWish(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = wish.trim();
    if (!trimmed || wishSending) return;
    setWishFallbackHref("");
    setWishEmailed(false);

    if (wishToSender && senderEmail) {
      setWishSending(true);
      const res = await deliverMessageToSender({
        message: trimmed,
        kind: "wish",
        recipientLabel,
        senderLabel: sender,
        senderEmail,
      });
      setWishSending(false);
      if (res.ok) {
        setWishEmailed(true);
      } else {
        setWishFallbackHref(res.mailtoHref || "");
      }
    }

    playSfx("wish", soundEnabled);
    setWishSent(true);
    setWishCount((c) => c + 1);
    setOrbs((prev) => [
      ...prev.slice(-11),
      {
        id: Date.now(),
        text: trimmed,
        left: 22 + ((prev.length * 23) % 56),
        bottom: 18 + ((prev.length * 17) % 44),
        delay: (prev.length % 4) * 0.45,
      },
    ]);
    setPeekText(trimmed);
    setWish("");
  }

  return (
    <section id="wish" className="section-space wish-section">
      <div className="wish-stars" aria-hidden="true">
        <span>✧</span>
        <span>✦</span>
        <span>✧</span>
      </div>
      <div className="page-width wish-content">
        <span className="section-emoji section-emoji-shooting" aria-hidden="true">🌠</span>
        <span className="eyebrow">The sky is listening</span>
        <h2 className="section-title">Put a wish in the jar</h2>
        <p className="section-copy">What do you hope this next year brings you? Tap a glowing star inside to peek.</p>

        <div className="wishing-jar-wrap" aria-label="Interactive wishing jar">
          <div className="wishing-jar-lid" />
          <div className="wishing-jar-neck" />
          <div className="wishing-jar-glass">
            <AnimatePresence>
              {wishSent && !reducedMotion && (
                <motion.span
                  key={wishCount}
                  className="wish-shooting-star"
                  initial={{ opacity: 0, y: 120, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 1, 0], y: [120, 40, -10, 14], scale: [0.6, 1.35, 1.1, 0.7] }}
                  transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
                  aria-hidden="true"
                >
                  ✦
                </motion.span>
              )}
            </AnimatePresence>

            {orbs.map((orb) => (
              <button
                key={orb.id}
                type="button"
                className="jar-firefly"
                style={{
                  left: `${orb.left}%`,
                  bottom: `${orb.bottom}%`,
                  animationDelay: `${orb.delay}s`,
                }}
                onClick={() => {
                  setPeekText(orb.text);
                  playSfx("sparkle", soundEnabled);
                }}
                aria-label={`Peek at wish: ${orb.text}`}
                title={orb.text}
              >
                ✦
              </button>
            ))}
          </div>
          {peekText && (
            <motion.div
              key={peekText}
              className="jar-peek-pill"
              initial={reducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              “{peekText}”
            </motion.div>
          )}
        </div>

        <form className="wish-form" onSubmit={submitWish}>
          <label className="sr-only" htmlFor="birthday-wish">Your birthday wish</label>
          <input
            id="birthday-wish"
            className="input"
            placeholder="A trip, a dream, a little more joy…"
            value={wish}
            onChange={(e) => setWish(e.target.value)}
            maxLength={140}
          />
          <button className="primary-button" type="submit" disabled={wishSending}>
            {wishSending ? "Sending…" : wishToSender ? `Send wish to ${sender}` : "Send it to the jar"} <Sparkles size={15} />
          </button>
        </form>

        {senderEmail && (
          <label className="wish-send-option">
            <input
              type="checkbox"
              checked={wishToSender}
              onChange={(event) => setWishToSender(event.target.checked)}
            />{" "}
            Also send this wish to {sender}
          </label>
        )}

        {wishSent && (
          <motion.p
            key={wishCount}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="wish-thanks"
            role="status"
          >
            {wishEmailed ? `Your wish was sent to ${sender}'s email ✨` : "Your wish is glowing inside the jar ✨"}
          </motion.p>
        )}

        {wishFallbackHref && (
          <p className="mt-2 text-xs text-[var(--muted)]" role="status">
            <a className="underline text-[var(--rose)]" href={wishFallbackHref}>
              Tap here to send your wish via your email app
            </a>
          </p>
        )}

        <p className="wish-privacy">Your wish isn&apos;t saved on any server unless you choose to email it.</p>
      </div>
    </section>
  );
}
