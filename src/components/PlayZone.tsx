"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles, Trophy } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { playSfx } from "@/lib/sound";

type GameId = "pop" | "catch" | "match" | "spin" | "scratch";

type GalleryItem = {
  image: string;
  caption: string;
  date: string;
  note: string;
};

type Props = {
  receiver: string;
  balloonMessages: string[];
  gallery: GalleryItem[];
  heroImage: string;
  wheelPrizes: string[];
  scratchMessage: string;
  reducedMotion: boolean;
  soundEnabled: boolean;
  onCelebrate: () => void;
  onEnter: () => void;
};

type FallingItem = {
  id: number;
  x: number;
  y: number;
  speed: number;
  emoji: string;
  points: number;
  swayOffset: number;
};

type ScorePopup = {
  id: number;
  x: number;
  y: number;
  label: string;
};

type MatchCard = {
  uid: number;
  pairId: number;
  image: string;
  caption: string;
};

function shuffleCards(gallery: GalleryItem[], heroImage: string): MatchCard[] {
  const source = gallery.slice(0, 6);
  const pairsCount = source.length >= 6 ? 6 : 4;
  const deck: MatchCard[] = [];
  for (let i = 0; i < pairsCount; i += 1) {
    const item = source[i % source.length];
    const image = item?.image || heroImage;
    const caption = item?.caption || `Memory ${i + 1}`;
    deck.push({ uid: i * 2, pairId: i, image, caption });
    deck.push({ uid: i * 2 + 1, pairId: i, image, caption });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

const TREAT_POOL = [
  { emoji: "🍎", points: 1 },
  { emoji: "💖", points: 1 },
  { emoji: "🍓", points: 1 },
  { emoji: "🍰", points: 2 },
  { emoji: "🎁", points: 2 },
  { emoji: "🌟", points: 3 },
];

const WHEEL_COLORS = [
  "#e97798",
  "#9b7dd4",
  "#e8b15d",
  "#4fb7b2",
  "#e65c8a",
  "#b48ae6",
];

const WHEEL_ICONS = ["☕", "🤗", "🎶", "🍰", "✨", "💌", "🎁", "💖"];

const blurDataUrl =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 10'%3E%3Crect width='16' height='10' fill='%2331263a'/%3E%3C/svg%3E";

function MatchThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className="match-fallback" aria-label={alt}>
        <span>🖼️</span>
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="100px"
      placeholder="blur"
      blurDataURL={blurDataUrl}
      onError={() => setFailed(true)}
    />
  );
}

export default function PlayZone({
  receiver,
  balloonMessages,
  gallery,
  heroImage,
  wheelPrizes,
  scratchMessage,
  reducedMotion,
  soundEnabled,
  onCelebrate,
  onEnter,
}: Props) {
  const [activeGame, setActiveGame] = useState<GameId>("pop");

  // 1. Pop Balloons state
  const [popped, setPopped] = useState<number[]>([]);
  const [poppingIndices, setPoppingIndices] = useState<number[]>([]);
  const [activeBalloonMsg, setActiveBalloonMsg] = useState<number | null>(null);
  const [popEffects, setPopEffects] = useState<{ id: number; index: number; color: string }[]>([]);
  const [balloonResetSeed, setBalloonResetSeed] = useState(0);

  // 2. Catch Treats real-time game state
  const [catchPlaying, setCatchPlaying] = useState(false);
  const [catchEndless, setCatchEndless] = useState(false);
  const [catchTimeLeft, setCatchTimeLeft] = useState(25);
  const [catchScore, setCatchScore] = useState(0);
  const [catchBest, setCatchBest] = useState(0);
  const [catchCombo, setCatchCombo] = useState(0);
  const [basketX, setBasketX] = useState(50);
  const [fallingItems, setFallingItems] = useState<FallingItem[]>([]);
  const [popups, setPopups] = useState<ScorePopup[]>([]);
  const catchFieldRef = useRef<HTMLDivElement>(null);
  const basketXRef = useRef(50);
  const itemsRef = useRef<FallingItem[]>([]);
  const nextItemId = useRef(1);
  const nextPopupId = useRef(1);

  // 3. Match Pairs state
  const [matchDeck, setMatchDeck] = useState<MatchCard[]>(() => shuffleCards(gallery, heroImage));
  const [matchFlipped, setMatchFlipped] = useState<number[]>([]);
  const [matchSolved, setMatchSolved] = useState<number[]>([]);
  const [matchMoves, setMatchMoves] = useState(0);
  const [matchLocked, setMatchLocked] = useState(false);

  // 4. Spin Wheel state
  const [wheelDeg, setWheelDeg] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState("");
  const [wonPrizes, setWonPrizes] = useState<string[]>([]);

  // 5. Scratch Card state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isScratchingRef = useRef(false);
  const [scratchPercent, setScratchPercent] = useState(0);
  const [scratchedDone, setScratchedDone] = useState(false);

  const gameTabs: { id: GameId; label: string; emoji: string }[] = [
    { id: "pop", label: "Pop", emoji: "🎈" },
    { id: "catch", label: "Catch", emoji: "🧺" },
    { id: "match", label: "Match", emoji: "🧩" },
    { id: "spin", label: "Spin", emoji: "🎡" },
    { id: "scratch", label: "Scratch", emoji: "✨" },
  ];

  // Keep basketXRef synced
  const updateBasket = useCallback((nextX: number) => {
    const clamped = Math.max(8, Math.min(92, nextX));
    basketXRef.current = clamped;
    setBasketX(clamped);
  }, []);

  // Catch game real-time loop
  useEffect(() => {
    if (!catchPlaying || activeGame !== "catch") return;

    let rafId = 0;
    let lastTime = performance.now();
    let spawnAccumulator = 0;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      spawnAccumulator += dt;

      if (spawnAccumulator >= 0.72) {
        spawnAccumulator = 0;
        const pick = TREAT_POOL[Math.floor(Math.random() * TREAT_POOL.length)];
        itemsRef.current.push({
          id: nextItemId.current++,
          x: 10 + Math.random() * 80,
          y: -8,
          speed: 36 + Math.random() * 24,
          emoji: pick.emoji,
          points: pick.points,
          swayOffset: Math.random() * Math.PI * 2,
        });
      }

      const currentBasket = basketXRef.current;
      const surviving: FallingItem[] = [];
      let gainedPoints = 0;
      let caughtCount = 0;
      let missed = false;

      for (const item of itemsRef.current) {
        const nextY = item.y + item.speed * dt;
        const swayX = item.x + Math.sin(now * 0.004 + item.swayOffset) * 0.12;

        // Basket catch zone: y between 76% and 92%, x within +-12%
        if (nextY >= 76 && nextY <= 93 && Math.abs(swayX - currentBasket) <= 12) {
          gainedPoints += item.points;
          caughtCount += 1;
          const pid = nextPopupId.current++;
          setPopups((prev) => [...prev.slice(-6), { id: pid, x: swayX, y: 74, label: `+${item.points}` }]);
          window.setTimeout(() => {
            setPopups((prev) => prev.filter((p) => p.id !== pid));
          }, 650);
          continue;
        }

        if (nextY > 104) {
          missed = true;
          continue;
        }

        surviving.push({ ...item, x: swayX, y: nextY });
      }

      itemsRef.current = surviving;
      setFallingItems(surviving);

      if (caughtCount > 0) {
        playSfx(gainedPoints >= 3 ? "sparkle" : "pop", soundEnabled);
        setCatchCombo((c) => {
          const nextCombo = c + caughtCount;
          const bonus = nextCombo > 0 && nextCombo % 5 === 0 ? 1 : 0;
          setCatchScore((s) => {
            const nextScore = s + gainedPoints + bonus;
            setCatchBest((best) => Math.max(best, nextScore));
            return nextScore;
          });
          return nextCombo;
        });
      } else if (missed) {
        setCatchCombo(0);
      }

      rafId = window.requestAnimationFrame(loop);
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [catchPlaying, activeGame, soundEnabled]);

  // Catch game countdown timer (timed mode)
  useEffect(() => {
    if (!catchPlaying || catchEndless || activeGame !== "catch") return;
    const interval = window.setInterval(() => {
      setCatchTimeLeft((t) => {
        if (t <= 1) {
          setCatchPlaying(false);
          itemsRef.current = [];
          setFallingItems([]);
          playSfx("win", soundEnabled);
          onCelebrate();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [catchPlaying, catchEndless, activeGame, soundEnabled, onCelebrate]);

  function startCatchGame(endlessMode = catchEndless) {
    itemsRef.current = [];
    setFallingItems([]);
    setPopups([]);
    setCatchScore(0);
    setCatchCombo(0);
    setCatchTimeLeft(25);
    setCatchEndless(endlessMode);
    setCatchPlaying(true);
    playSfx("sparkle", soundEnabled);
  }

  function handleCatchPointerMove(clientX: number) {
    const field = catchFieldRef.current;
    if (!field) return;
    const rect = field.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    updateBasket(pct);
  }

  // Balloon pop handler
  const balloonColors = ["#f47ca6", "#f4c979", "#b38cf5", "#68d3cd", "#ff9678", "#e86399", "#8de4af", "#f8a8d0"];

  function popBalloon(index: number) {
    if (poppingIndices.includes(index)) return;
    if (popped.includes(index)) {
      // Allow tapping an already-popped star to re-read its message
      setActiveBalloonMsg(index);
      playSfx("sparkle", soundEnabled);
      return;
    }
    playSfx("pop", soundEnabled);
    setPoppingIndices((prev) => [...prev, index]);
    const effectId = balloonResetSeed * 100 + index;
    setPopEffects((prev) => [...prev, { id: effectId, index, color: balloonColors[index % balloonColors.length] }]);
    window.setTimeout(() => {
      setPopEffects((prev) => prev.filter((item) => item.id !== effectId));
    }, 950);

    setActiveBalloonMsg(index);
    window.setTimeout(() => {
      setPoppingIndices((prev) => prev.filter((i) => i !== index));
      setPopped((current) => {
        if (current.includes(index)) return current;
        const next = [...current, index];
        if (next.length === 8) {
          playSfx("win", soundEnabled);
          onCelebrate();
        }
        return next;
      });
    }, reducedMotion ? 20 : 140);
    if ("vibrate" in navigator) navigator.vibrate(30);
  }

  function resetBalloons() {
    setPopped([]);
    setPoppingIndices([]);
    setActiveBalloonMsg(null);
    setPopEffects([]);
    setBalloonResetSeed((s) => s + 1);
    playSfx("sparkle", soundEnabled);
  }

  // Match card flip handler
  function flipMatchCard(cardIndex: number) {
    const card = matchDeck[cardIndex];
    if (!card || matchLocked || matchFlipped.includes(cardIndex) || matchSolved.includes(card.pairId)) return;

    playSfx("flip", soundEnabled);
    if (matchFlipped.length === 0) {
      setMatchFlipped([cardIndex]);
      return;
    }

    const firstIndex = matchFlipped[0];
    const firstCard = matchDeck[firstIndex];
    setMatchFlipped([firstIndex, cardIndex]);
    setMatchMoves((m) => m + 1);
    setMatchLocked(true);

    if (firstCard.pairId === card.pairId) {
      window.setTimeout(() => {
        playSfx("match", soundEnabled);
        setMatchSolved((prev) => {
          const next = [...prev, card.pairId];
          if (next.length === matchDeck.length / 2) {
            playSfx("win", soundEnabled);
            onCelebrate();
          }
          return next;
        });
        setMatchFlipped([]);
        setMatchLocked(false);
      }, 360);
    } else {
      window.setTimeout(() => {
        setMatchFlipped([]);
        setMatchLocked(false);
      }, 820);
    }
  }

  function resetMatchGame() {
    setMatchDeck(shuffleCards(gallery, heroImage));
    setMatchFlipped([]);
    setMatchSolved([]);
    setMatchMoves(0);
    setMatchLocked(false);
    playSfx("flip", soundEnabled);
  }

  // Spin Wheel logic
  const prizes = useMemo(
    () => (wheelPrizes.length >= 4 ? wheelPrizes.slice(0, 8) : ["A coffee date ☕", "One big hug 🤗", "You pick the playlist 🎶", "A tiny treat 🍰"]),
    [wheelPrizes],
  );
  const sliceAngle = 360 / prizes.length;

  function spinWheel() {
    if (spinning) return;
    setSpinning(true);
    setSpinResult("");

    const winnerIdx = Math.floor(Math.random() * prizes.length);
    // Center of slice `winnerIdx` is at (winnerIdx + 0.5) * sliceAngle clockwise from top.
    // To bring that slice under the top needle (0 deg), rotate to (360 - centerAngle).
    const centerAngle = (winnerIdx + 0.5) * sliceAngle;
    const jitter = (Math.random() - 0.5) * (sliceAngle * 0.45);
    const targetMod = (360 - centerAngle + jitter + 360) % 360;
    const currentMod = ((wheelDeg % 360) + 360) % 360;
    const deltaMod = (targetMod - currentMod + 360) % 360;
    const extraSpins = 360 * 5;
    const nextDeg = wheelDeg + extraSpins + deltaMod;

    setWheelDeg(nextDeg);

    // Subtle ticks while spinning
    [120, 260, 430, 620, 860, 1140, 1480].forEach((ms) => {
      window.setTimeout(() => playSfx("tick", soundEnabled), ms);
    });

    window.setTimeout(() => {
      const won = prizes[winnerIdx];
      setSpinResult(won);
      setWonPrizes((prev) => (prev.includes(won) ? prev : [...prev, won]));
      setSpinning(false);
      playSfx("win", soundEnabled);
      onCelebrate();
    }, reducedMotion ? 200 : 2100);
  }

  // Scratch card canvas setup
  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.globalCompositeOperation = "source-over";

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#f5cc8b");
    grad.addColorStop(0.38, "#e38fb0");
    grad.addColorStop(0.72, "#c87298");
    grad.addColorStop(1, "#f0bd7a");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer pattern
    ctx.fillStyle = "rgba(255,255,255,0.14)";
    for (let x = -h; x < w + h; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 12, 0);
      ctx.lineTo(x - h + 12, h);
      ctx.lineTo(x - h, h);
      ctx.closePath();
      ctx.fill();
    }

    // Foil label
    ctx.fillStyle = "rgba(44, 21, 34, 0.85)";
    ctx.font = "700 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("✦  RUB TO SCRATCH & REVEAL  ✦", w / 2, h / 2);

    setScratchPercent(0);
    setScratchedDone(false);
  }, []);

  useEffect(() => {
    if (activeGame === "scratch" && !scratchedDone) {
      paintFoil();
    }
  }, [activeGame, scratchedDone, paintFoil]);

  function scratchAt(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas || scratchedDone) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  function measureScratchProgress() {
    const canvas = canvasRef.current;
    if (!canvas || scratchedDone) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16; // sample every 4th pixel for speed
    let total = 0;
    for (let i = 3; i < data.length; i += step) {
      total += 1;
      if (data[i] < 40) cleared += 1;
    }
    const pct = Math.round((cleared / Math.max(1, total)) * 100);
    setScratchPercent(pct);
    if (pct >= 52) {
      setScratchedDone(true);
      playSfx("win", soundEnabled);
      onCelebrate();
    }
  }

  const totalPairs = matchDeck.length / 2;
  const allMatched = matchSolved.length === totalPairs;

  return (
    <section id="play" className="section-space play-section" onMouseEnter={onEnter}>
      <div className="page-width">
        <div className="section-heading text-center">
          <span className="section-emoji section-emoji-bounce" aria-hidden="true">🎮</span>
          <span className="eyebrow">Little games, made just for {receiver}</span>
          <h2 className="section-title">Our Little Play Zone</h2>
        </div>

        <div className="play-shell soft-card rounded-3xl">
          <div className="game-tabs" role="tablist" aria-label="Mini games">
            {gameTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeGame === tab.id}
                onClick={() => {
                  setActiveGame(tab.id);
                  playSfx("tick", soundEnabled);
                }}
              >
                <span>{tab.emoji}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="game-board" role="tabpanel">
            <AnimatePresence mode="wait">
              {activeGame === "pop" && (
                <motion.div
                  key="pop"
                  className="pop-game"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <div className="game-intro">
                    <h3>Pop the Balloons</h3>
                    <p>Every balloon hides something I wanted you to know. Tap popped stars to re-read!</p>
                  </div>

                  <div className="balloon-field">
                    {balloonMessages.slice(0, 8).map((message, index) => {
                      const isPopped = popped.includes(index);
                      const isPopping = poppingIndices.includes(index);
                      const isSelected = activeBalloonMsg === index;
                      const slotEffects = popEffects.filter((e) => e.index === index);
                      const starGlyphs = ["✦", "✧", "★", "⋆"];
                      return (
                        <div key={`${balloonResetSeed}-${index}`} className="balloon-slot">
                          {slotEffects.map((effect) => (
                            <div key={effect.id} className="balloon-pop-fx" aria-hidden="true">
                              <span className="pop-shockwave" style={{ borderColor: effect.color }} />
                              <span className="pop-word">POP!</span>
                              {Array.from({ length: 12 }, (_, starIdx) => {
                                const angle = (starIdx / 12) * Math.PI * 2 + (starIdx % 2 ? 0.15 : -0.1);
                                const radius = 32 + (starIdx % 3) * 14;
                                return (
                                  <i
                                    key={starIdx}
                                    className="pop-star-sprinkle"
                                    style={
                                      {
                                        color: starIdx % 3 === 0 ? effect.color : starIdx % 2 === 0 ? "#ffe38e" : "#fff9e6",
                                        fontSize: `${11 + (starIdx % 3) * 4}px`,
                                        animationDelay: `${(starIdx % 4) * 28}ms`,
                                        "--sx": `${Math.cos(angle) * radius}px`,
                                        "--sy": `${Math.sin(angle) * radius + 10}px`,
                                      } as React.CSSProperties
                                    }
                                  >
                                    {starGlyphs[starIdx % starGlyphs.length]}
                                  </i>
                                );
                              })}
                            </div>
                          ))}

                          {!isPopped ? (
                            <motion.button
                              type="button"
                              className={`balloon balloon-v${index % 8} ${isPopping ? "is-popping" : ""}`}
                              onClick={() => popBalloon(index)}
                              aria-label={`Pop balloon ${index + 1}`}
                              data-cursor="play"
                              initial={reducedMotion ? false : { scale: 0.4, opacity: 0, y: 18 }}
                              animate={
                                isPopping
                                  ? { scale: 1.42, opacity: 0, y: -4 }
                                  : reducedMotion
                                    ? { scale: 1, opacity: 1, y: 0 }
                                    : {
                                        scale: 1,
                                        opacity: 1,
                                        y: [0, -7 - (index % 3) * 2, 0],
                                        rotate: [index % 2 ? -2.5 : 2.5, index % 2 ? 2.5 : -2.5, index % 2 ? -2.5 : 2.5],
                                      }
                              }
                              transition={
                                isPopping
                                  ? { duration: 0.14, ease: "easeOut" }
                                  : reducedMotion
                                    ? { duration: 0.2 }
                                    : {
                                        scale: { duration: 0.38, delay: index * 0.04, type: "spring", stiffness: 280, damping: 18 },
                                        opacity: { duration: 0.25, delay: index * 0.04 },
                                        y: { duration: 2.6 + (index % 4) * 0.45, repeat: Infinity, ease: "easeInOut", delay: index * 0.18 },
                                        rotate: { duration: 3.1 + (index % 3) * 0.5, repeat: Infinity, ease: "easeInOut", delay: index * 0.15 },
                                      }
                              }
                              whileHover={reducedMotion || isPopping ? undefined : { scale: 1.09, y: -6 }}
                            >
                              <span className="balloon-shine" aria-hidden="true" />
                              <span className="balloon-knot" aria-hidden="true" />
                              <svg className="balloon-string" viewBox="0 0 16 28" aria-hidden="true">
                                <path d="M8 0 Q13 7 7 14 T9 28" fill="none" stroke="rgba(255,235,244,0.48)" strokeWidth="1.4" strokeLinecap="round" />
                              </svg>
                            </motion.button>
                          ) : (
                            <motion.button
                              type="button"
                              className={`balloon-popped-star ${isSelected ? "is-selected" : ""}`}
                              onClick={() => popBalloon(index)}
                              aria-label={`Re-read balloon ${index + 1}: ${message}`}
                              initial={reducedMotion ? false : { scale: 0.5, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ type: "spring", stiffness: 360, damping: 18 }}
                              whileHover={reducedMotion ? undefined : { scale: 1.15 }}
                            >
                              <i className="sprinkle-halo sprinkle-1" aria-hidden="true">✧</i>
                              <i className="sprinkle-halo sprinkle-2" aria-hidden="true">⋆</i>
                              <i className="sprinkle-halo sprinkle-3" aria-hidden="true">✦</i>
                              <i className="sprinkle-halo sprinkle-4" aria-hidden="true">✧</i>
                              <span>✦</span>
                              <small>{index + 1}</small>
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pop-reveal" role="status" aria-live="polite">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeBalloonMsg !== null ? activeBalloonMsg : "empty"}
                        className="pop-reveal-inner"
                        initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                        transition={{ duration: 0.24 }}
                      >
                        {activeBalloonMsg !== null ? (
                          <>
                            <span className="pop-msg-badge">Balloon #{activeBalloonMsg + 1}</span>
                            <p>“{balloonMessages[activeBalloonMsg]}”</p>
                          </>
                        ) : (
                          <p>Tap any floating balloon to pop it 🎈</p>
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="pop-progress-bar" aria-hidden="true">
                    <span style={{ width: `${(popped.length / 8) * 100}%` }} />
                  </div>

                  <div className="pop-progress">
                    <span>{popped.length === 8 ? "All 8 wishes uncovered! 💖" : `${popped.length}/8 popped`}</span>
                    {popped.length > 0 && (
                      <button type="button" className="pop-again" onClick={resetBalloons}>
                        {popped.length === 8 ? "Pop again 🎈" : "Reset"}
                      </button>
                    )}
                  </div>
                </motion.div>
              )}

              {activeGame === "catch" && (
                <motion.div
                  key="catch"
                  className="simple-game"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="eyebrow">Catch a little joy</span>
                  <h3>Catch a little treat</h3>
                  <p>Slide your cursor, drag, or use arrow keys to catch falling treats. 🌟 = +3!</p>

                  <div className="catch-hud">
                    <span>Score: <b>{catchScore}</b></span>
                    <span>{catchEndless ? "Endless" : `Time: ${catchTimeLeft}s`}</span>
                    {catchCombo >= 3 && <span className="catch-combo">🔥 {catchCombo}x</span>}
                    {catchBest > 0 && <span><Trophy size={11} className="inline mr-1" />{catchBest}</span>}
                  </div>

                  <div
                    ref={catchFieldRef}
                    className="catch-field"
                    tabIndex={0}
                    onMouseMove={(e) => {
                      if (catchPlaying) handleCatchPointerMove(e.clientX);
                    }}
                    onTouchMove={(e) => {
                      if (catchPlaying && e.touches[0]) handleCatchPointerMove(e.touches[0].clientX);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
                        e.preventDefault();
                        updateBasket(basketXRef.current - 9);
                      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
                        e.preventDefault();
                        updateBasket(basketXRef.current + 9);
                      }
                    }}
                    aria-label="Catch treats playfield"
                  >
                    {!catchPlaying && (
                      <div className="catch-overlay">
                        {catchTimeLeft === 0 && !catchEndless ? (
                          <>
                            <p className="catch-over-title">Sweet round! You caught {catchScore} joy ✨</p>
                            <div className="flex gap-2">
                              <button type="button" className="primary-button !min-h-9 !px-4 !text-xs" onClick={() => startCatchGame(false)}>
                                Play 25s round
                              </button>
                              <button type="button" className="quiet-button !min-h-9 !px-3 !text-xs" onClick={() => startCatchGame(true)}>
                                Endless chill
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-wrap justify-center gap-2">
                            <button type="button" className="primary-button !min-h-10 !px-5 !text-xs" onClick={() => startCatchGame(false)}>
                              Start 25s round <Sparkles size={14} />
                            </button>
                            <button type="button" className="quiet-button !min-h-10 !px-4 !text-xs" onClick={() => startCatchGame(true)}>
                              Endless mode
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {fallingItems.map((item) => (
                      <span
                        key={item.id}
                        className="falling-treat"
                        style={{ left: `${item.x}%`, top: `${item.y}%` }}
                        aria-hidden="true"
                      >
                        {item.emoji}
                      </span>
                    ))}

                    {popups.map((p) => (
                      <span
                        key={p.id}
                        className="catch-score-popup"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                        aria-hidden="true"
                      >
                        {p.label}
                      </span>
                    ))}

                    <div
                      className="catch-basket"
                      style={{ left: `${basketX}%` }}
                      aria-hidden="true"
                    >
                      🧺
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 mt-3">
                    <button
                      type="button"
                      className="quiet-button !min-h-9 !px-3"
                      onClick={() => updateBasket(basketXRef.current - 12)}
                      aria-label="Move basket left"
                    >
                      <ArrowLeft size={15} />
                    </button>
                    {catchPlaying && (
                      <button
                        type="button"
                        className="quiet-button !min-h-9 !px-3 !text-xs"
                        onClick={() => {
                          setCatchPlaying(false);
                          itemsRef.current = [];
                          setFallingItems([]);
                        }}
                      >
                        Stop
                      </button>
                    )}
                    <button
                      type="button"
                      className="quiet-button !min-h-9 !px-3"
                      onClick={() => updateBasket(basketXRef.current + 12)}
                      aria-label="Move basket right"
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </motion.div>
              )}

              {activeGame === "match" && (
                <motion.div
                  key="match"
                  className="simple-game"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="eyebrow">A tiny memory test</span>
                  <h3>Find the pairs</h3>
                  <p>Cards are shuffled! Match the matching memory pairs.</p>

                  <div className={`match-grid ${matchDeck.length === 12 ? "match-grid-12" : ""}`}>
                    {matchDeck.map((card, index) => {
                      const isFaceUp = matchFlipped.includes(index) || matchSolved.includes(card.pairId);
                      const isMatched = matchSolved.includes(card.pairId);
                      return (
                        <button
                          key={card.uid}
                          type="button"
                          className={`match-card ${isFaceUp ? "flipped" : ""} ${isMatched ? "matched" : ""}`}
                          onClick={() => flipMatchCard(index)}
                          aria-label={isMatched ? `Matched: ${card.caption}` : `Memory card ${index + 1}`}
                        >
                          <span className="match-card-inner">
                            <span className="match-card-front">✦</span>
                            <span className="match-card-back">
                              <span className="match-photo">
                                <MatchThumb src={card.image} alt={card.caption} />
                              </span>
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    <span className="game-counter !mt-0">
                      {matchSolved.length}/{totalPairs} pairs · {matchMoves} moves
                    </span>
                    <button type="button" className="quiet-button !min-h-9 !px-3 !text-xs" onClick={resetMatchGame}>
                      <RotateCcw size={13} /> {allMatched ? "Play again" : "Shuffle"}
                    </button>
                  </div>
                  {allMatched && (
                    <motion.p
                      className="match-win-banner"
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      All pairs matched in {matchMoves} moves! 💖
                    </motion.p>
                  )}
                </motion.div>
              )}

              {activeGame === "spin" && (
                <motion.div
                  key="spin"
                  className="simple-game"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="eyebrow">A tiny bit of birthday luck</span>
                  <h3>Spin for a surprise</h3>
                  <p>Whatever it lands on, it comes with love.</p>

                  <div className="wheel-stage">
                    <div className={`wheel-pointer ${spinning ? "is-ticking" : ""}`} aria-hidden="true" />
                    <button
                      type="button"
                      className="spin-wheel-svg-btn"
                      onClick={spinWheel}
                      disabled={spinning}
                      aria-label="Spin the birthday wheel"
                    >
                      <svg
                        viewBox="0 0 200 200"
                        className="spin-wheel-svg"
                        style={{
                          transform: `rotate(${wheelDeg}deg)`,
                          transition: reducedMotion
                            ? "none"
                            : "transform 2.1s cubic-bezier(0.14, 0.86, 0.2, 1)",
                        }}
                      >
                        {prizes.map((prize, idx) => {
                          const startDeg = idx * sliceAngle - 90;
                          const endDeg = startDeg + sliceAngle;
                          const startRad = (startDeg * Math.PI) / 180;
                          const endRad = (endDeg * Math.PI) / 180;
                          const x1 = 100 + 96 * Math.cos(startRad);
                          const y1 = 100 + 96 * Math.sin(startRad);
                          const x2 = 100 + 96 * Math.cos(endRad);
                          const y2 = 100 + 96 * Math.sin(endRad);
                          const largeArc = sliceAngle > 180 ? 1 : 0;
                          const midDeg = startDeg + sliceAngle / 2;
                          const midRad = (midDeg * Math.PI) / 180;
                          const iconX = 100 + 62 * Math.cos(midRad);
                          const iconY = 100 + 62 * Math.sin(midRad);
                          return (
                            <g key={prize + idx}>
                              <path
                                d={`M 100 100 L ${x1} ${y1} A 96 96 0 ${largeArc} 1 ${x2} ${y2} Z`}
                                fill={WHEEL_COLORS[idx % WHEEL_COLORS.length]}
                                stroke="rgba(255,255,255,0.35)"
                                strokeWidth="1.2"
                              />
                              <text
                                x={iconX}
                                y={iconY}
                                textAnchor="middle"
                                dominantBaseline="central"
                                fontSize="18"
                                transform={`rotate(${midDeg + 90} ${iconX} ${iconY})`}
                              >
                                {WHEEL_ICONS[idx % WHEEL_ICONS.length]}
                              </text>
                            </g>
                          );
                        })}
                        <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="4" />
                      </svg>
                      <span className="wheel-hub">{spinning ? "✦" : "SPIN"}</span>
                    </button>
                  </div>

                  {spinResult && (
                    <motion.p
                      className="spin-result"
                      role="status"
                      initial={reducedMotion ? false : { opacity: 0, y: 8, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                    >
                      {spinResult}
                    </motion.p>
                  )}

                  <button type="button" className="primary-button mt-4 !min-h-10 !px-5 !text-xs" onClick={spinWheel} disabled={spinning}>
                    {spinning ? "Spinning..." : "Spin the wheel"} <Sparkles size={14} />
                  </button>

                  {wonPrizes.length > 0 && (
                    <div className="won-prizes-list">
                      {wonPrizes.map((p) => (
                        <span key={p}>{p}</span>
                      ))}
                    </div>
                  )}
                </motion.div>
              )}

              {activeGame === "scratch" && (
                <motion.div
                  key="scratch"
                  className="simple-game"
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="eyebrow">Something lovely underneath</span>
                  <h3>A little scratch of luck</h3>
                  <p>Rub across the rose-gold foil to uncover your birthday wish.</p>

                  <div className={`scratch-stage ${scratchedDone ? "is-revealed" : ""}`}>
                    <div className="scratch-underneath">
                      <span>{scratchMessage}</span>
                    </div>
                    {!scratchedDone && (
                      <canvas
                        ref={canvasRef}
                        width={360}
                        height={130}
                        className="scratch-canvas"
                        onPointerDown={(e) => {
                          isScratchingRef.current = true;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          scratchAt(e.clientX, e.clientY);
                        }}
                        onPointerMove={(e) => {
                          if (!isScratchingRef.current) return;
                          scratchAt(e.clientX, e.clientY);
                        }}
                        onPointerUp={() => {
                          isScratchingRef.current = false;
                          measureScratchProgress();
                        }}
                        onPointerCancel={() => {
                          isScratchingRef.current = false;
                        }}
                        aria-label="Scratch-off foil card"
                      />
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-2 mt-4">
                    {!scratchedDone ? (
                      <>
                        <span className="game-counter !mt-0">{scratchPercent}% revealed</span>
                        <button
                          type="button"
                          className="quiet-button !min-h-9 !px-3 !text-xs"
                          onClick={() => {
                            setScratchedDone(true);
                            setScratchPercent(100);
                            playSfx("win", soundEnabled);
                            onCelebrate();
                          }}
                        >
                          <Sparkles size={13} /> Reveal all
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="quiet-button !min-h-9 !px-3 !text-xs"
                        onClick={() => {
                          setScratchedDone(false);
                          setScratchPercent(0);
                          window.requestAnimationFrame(() => paintFoil());
                        }}
                      >
                        <RotateCcw size={13} /> Re-coat card
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
