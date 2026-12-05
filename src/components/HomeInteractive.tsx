"use client";

import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, Heart, LockKeyhole, MailOpen, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";
import CelebrationCanvas from "@/components/CelebrationCanvas";
import CustomCursor from "@/components/CustomCursor";
import { playSfx } from "@/lib/sound";

function BrandMark() {
  return (
    <span className="brand-icon" aria-hidden="true">
      <Heart size={20} fill="currentColor" strokeWidth={1.5} />
    </span>
  );
}

const features = [
  { icon: Heart, title: "Made personal", text: "Thoughtful details, custom themes, and memories that make a birthday feel truly theirs." },
  { icon: Sparkles, title: "Interactive & alive", text: "Wax-sealed letters, tactile envelopes, real mini-games, a wishing jar, and a birthday cake." },
  { icon: LockKeyhole, title: "Just for them", text: "A private, unguessable link with optional password protection. No ads, no noise." },
];

const previewThemes = [
  { id: "midnight-rose", label: "Midnight Rose", accent: "#ee789a", bg: "#171122" },
  { id: "golden-hour", label: "Golden Hour", accent: "#f2a35c", bg: "#241711" },
  { id: "ocean-dream", label: "Ocean Dream", accent: "#54c9c4", bg: "#0a202a" },
  { id: "lavender-galaxy", label: "Lavender Galaxy", accent: "#b69bff", bg: "#1a1330" },
];

export default function HomeInteractive() {
  const reducedMotion = Boolean(useReducedMotion());
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [previewThemeIdx, setPreviewThemeIdx] = useState(0);
  const [giftState, setGiftState] = useState<"closed" | "unwrapping" | "opened">("closed");
  const [partyBurstKey, setPartyBurstKey] = useState(0);
  const [giftTilt, setGiftTilt] = useState({ rx: 0, ry: 0 });
  const activePreview = previewThemes[previewThemeIdx];

  const finishParty = useCallback(() => setPartyBurstKey(0), []);

  function unwrapHomeGift() {
    if (giftState !== "closed") return;
    setGiftState("unwrapping");
    playSfx("unwrap", true);
    window.setTimeout(() => {
      setGiftState("opened");
      setPartyBurstKey((k) => k + 1);
    }, reducedMotion ? 80 : 780);
  }

  function handleGiftPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
    if (reducedMotion || giftState !== "closed") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setGiftTilt({ rx: -y * 14, ry: x * 16 });
  }

  return (
    <main className="theme-midnight-rose home-shell">
      <CustomCursor reducedMotion={reducedMotion} />
      {partyBurstKey > 0 && (
        <CelebrationCanvas key={`home-party-${partyBurstKey}`} mode="party" reducedMotion={reducedMotion} onComplete={finishParty} />
      )}

      <header className="site-header">
        <Link href="/" className="brand-mark">
          <BrandMark /> Wishes
        </Link>
        <nav className="flex items-center gap-6">
          <a className="nav-link hidden sm:block" href="#how-it-works">
            How it works
          </a>
          <Link className="quiet-button !min-h-10 !px-4 !text-sm" href="/birthday/riri-demo">
            Visit the demo <ArrowRight size={15} />
          </Link>
        </nav>
      </header>

      <section className="hero-home">
        <div className="hero-orbit" aria-hidden="true" />
        <div className="hero-ambient-orbs" aria-hidden="true">
          <span />
          <span />
        </div>

        <div className="home-hero-grid page-width">
          <div className="home-content home-content-left">
            <motion.div
              className="eyebrow inline-flex items-center gap-2"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <Sparkles size={14} /> Wishes worth sharing
            </motion.div>
            <motion.h1
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              Make their day
              <br />
              <span style={{ color: "var(--rose)" }}>feel like theirs.</span>
            </motion.h1>
            <motion.p
              initial={reducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
            >
              A little corner of the internet, made for someone special. Explore memories, wax-sealed letters, and playful
              surprises in one lovely birthday experience.
            </motion.p>
            <motion.div
              className="home-actions"
              initial={reducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
            >
              <Link href="/birthday/riri-demo" className="primary-button">
                Explore the birthday demo <ArrowRight size={17} />
              </Link>
              <a href="#how-it-works" className="quiet-button">
                See how it works <ArrowDown size={15} />
              </a>
            </motion.div>
            <div className="mt-7 flex items-center gap-2 text-xs text-[var(--muted)] home-trust-line">
              <span className="flower">✿</span> Made to share · Always personal · Made with love
            </div>
          </div>

          <motion.div
            className="home-gift-stage soft-card rounded-3xl"
            initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <AnimatePresence mode="wait">
              {giftState !== "opened" ? (
                <motion.div
                  key="gift-wrapped"
                  className="home-gift-wrapped"
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.3 }}
                >
                  <span className="eyebrow">A surprise awaits</span>
                  <button
                    type="button"
                    className="gift-illustration home-gift-btn"
                    onClick={unwrapHomeGift}
                    onPointerMove={handleGiftPointerMove}
                    onPointerLeave={() => setGiftTilt({ rx: 0, ry: 0 })}
                    disabled={giftState === "unwrapping"}
                    data-cursor="play"
                    aria-label="Tap to unwrap sample birthday gift"
                  >
                    <span className="gift-glow" />
                    <span className="gift-halo-ring" aria-hidden="true" />

                    {giftState === "unwrapping" && !reducedMotion && (
                      <motion.div
                        className="gift-beam"
                        initial={{ opacity: 0, scaleY: 0.2 }}
                        animate={{ opacity: [0, 0.95, 0.45], scaleY: [0.2, 1.35, 1.7] }}
                        transition={{ duration: 0.72 }}
                        aria-hidden="true"
                      />
                    )}

                    <motion.span
                      className="gift-box"
                      style={{
                        transform: `perspective(700px) rotateX(${giftTilt.rx}deg) rotateY(${giftTilt.ry}deg)`,
                      }}
                      animate={
                        giftState === "unwrapping" && !reducedMotion
                          ? { scale: [1, 1.08, 0.92, 1.02], y: [0, 6, 10] }
                          : reducedMotion
                            ? {}
                            : { y: [0, -5, 0] }
                      }
                      transition={
                        giftState === "unwrapping"
                          ? { duration: 0.65 }
                          : { duration: 3, repeat: Infinity, ease: "easeInOut" }
                      }
                    >
                      <span className="gift-box-shine" aria-hidden="true" />
                      <span className="gift-ribbon-horizontal" aria-hidden="true" />
                      <motion.span
                        className="gift-lid"
                        animate={
                          giftState === "unwrapping" && !reducedMotion
                            ? { y: -88, x: -14, rotate: -22, opacity: 0 }
                            : { y: 0, x: 0, rotate: 0, opacity: 1 }
                        }
                        transition={{ duration: 0.6, delay: giftState === "unwrapping" ? 0.08 : 0 }}
                      >
                        <span className="gift-lid-ribbon" aria-hidden="true" />
                      </motion.span>
                      <motion.span
                        className="gift-ribbon"
                        animate={giftState === "unwrapping" && !reducedMotion ? { scaleY: 0.2, opacity: 0 } : { scaleY: 1, opacity: 1 }}
                        transition={{ duration: 0.35 }}
                      />
                      <motion.span
                        className="gift-bow"
                        animate={giftState === "unwrapping" && !reducedMotion ? { scale: 1.7, y: -48, opacity: 0 } : { scale: 1, y: 0, opacity: 1 }}
                        transition={{ duration: 0.4 }}
                      >
                        ♡
                      </motion.span>
                      <span className="gift-tag">
                        <i>For</i> Someone Special
                      </span>
                    </motion.span>

                    <span className="gift-tap">
                      {giftState === "unwrapping" ? "Popping confetti…" : <>Tap to unwrap <Sparkles size={13} /></>}
                    </span>
                  </button>
                  <p className="home-gift-caption">Try tapping the gift to see the celebration</p>
                </motion.div>
              ) : (
                <motion.div
                  key="gift-opened"
                  className="home-gift-revealed"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.9, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="home-revealed-heart">🎉</span>
                  <span className="eyebrow">Surprise unlocked</span>
                  <h3>Every wish feels like a celebration.</h3>
                  <p>
                    Inside the full experience: a wax-sealed letter, interactive mini-games, wishing jar, voice notes, and a birthday cake.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    <Link href="/birthday/riri-demo" className="primary-button !min-h-10 !px-5 !text-xs">
                      Open Riri&apos;s demo <ArrowRight size={14} />
                    </Link>
                    <button
                      type="button"
                      className="quiet-button !min-h-10 !px-4 !text-xs"
                      onClick={() => setGiftState("closed")}
                    >
                      <RotateCcw size={13} /> Wrap again
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      <section id="how-it-works" className="page-width pb-8">
        <div className="text-center">
          <span className="eyebrow">A birthday, reimagined</span>
          <h2 className="section-title">
            More than a message.
            <br />A moment to keep.
          </h2>
        </div>

        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text }, idx) => (
            <motion.article
              key={title}
              className="soft-card feature-card rounded-2xl"
              initial={reducedMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <span className="brand-icon">
                <Icon size={18} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </motion.article>
          ))}
        </div>

        <div
          className="home-interactive-preview soft-card rounded-2xl"
          style={
            {
              "--preview-accent": activePreview.accent,
              "--preview-bg": activePreview.bg,
            } as React.CSSProperties
          }
        >
          <div className="home-preview-copy">
            <span className="eyebrow">Try a tiny peek</span>
            <h3>Interactive letters, themes &amp; surprises</h3>
            <p>
              Tap the miniature wax-sealed envelope or switch moods right here to preview how the experience feels.
            </p>
            <div className="home-preview-swatches" role="group" aria-label="Preview themes">
              {previewThemes.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  className={`home-swatch-pill ${previewThemeIdx === i ? "selected" : ""}`}
                  onClick={() => setPreviewThemeIdx(i)}
                >
                  <span style={{ background: t.accent }} />
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className={`home-mini-envelope ${envelopeOpen ? "is-open" : ""}`}
            onClick={() => setEnvelopeOpen((v) => !v)}
            data-cursor="letter"
            aria-label={envelopeOpen ? "Close mini letter preview" : "Open mini letter preview"}
          >
            <AnimatePresence mode="wait">
              {!envelopeOpen ? (
                <motion.div
                  key="closed"
                  className="home-mini-closed"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                >
                  <span className="home-mini-seal">♡</span>
                  <strong>Open when you need a smile</strong>
                  <small>Tap to break seal</small>
                </motion.div>
              ) : (
                <motion.div
                  key="open"
                  className="home-mini-opened"
                  initial={reducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
                >
                  <MailOpen size={18} />
                  <p>“Some people make ordinary days feel a little brighter just by being in them.”</p>
                  <small>Tap to fold back</small>
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>

        <div className="demo-banner soft-card rounded-2xl">
          <div>
            <span className="eyebrow">Take a peek</span>
            <h3 className="mt-2 font-serif text-xl font-normal">A little surprise from Plpl to Riri</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">
              See how notes, memories, mini-games, and playful surprises come together.
            </p>
          </div>
          <Link href="/birthday/riri-demo" className="primary-button">
            Open the demo <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <footer className="footer">
        <Link href="/" className="brand-mark text-sm">
          <BrandMark /> Wishes
        </Link>
        <span>Made with love, just for you</span>
        <span>Wishes worth sharing</span>
      </footer>
    </main>
  );
}
