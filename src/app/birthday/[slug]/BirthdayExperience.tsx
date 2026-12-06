"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  LockKeyhole,
  Menu,
  Moon,
  Music,
  Palette,
  Pause,
  Play,
  Send,
  Shuffle,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BirthdayPageData, ThemeId } from "@/lib/birthday";
import { recipientName, senderName } from "@/lib/birthday";
import { BirthdayMusicBox, playSfx, unlockAudioContext } from "@/lib/sound";
import { deliverMessageToSender } from "@/lib/send-message";
import CelebrationCanvas from "@/components/CelebrationCanvas";
import CustomCursor from "@/components/CustomCursor";
import GiftUnwrapScreen from "@/components/GiftUnwrapScreen";
import LetterSection from "@/components/LetterSection";
import MilkMochaCelebration from "@/components/MilkMochaCelebration";
import OpenWhenSection from "@/components/OpenWhenSection";
import PlayZone from "@/components/PlayZone";
import SurpriseCakeSection from "@/components/SurpriseCakeSection";
import WishJarSection from "@/components/WishJarSection";

type Props = { slug: string; initialPage: BirthdayPageData | null };

const blur =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 10'%3E%3Crect width='16' height='10' fill='%2331263a'/%3E%3C/svg%3E";

const spriteSets: Record<ThemeId, string[]> = {
  "midnight-rose": ["🎈", "🎉", "🌹", "⭐", "💖", "🎁", "🧸"],
  "golden-hour": ["☀", "✨", "🌼", "✧", "🍎", "🎈", "⭐"],
  "ocean-dream": ["🫧", "🌊", "💧", "🐚", "🍎", "🫧", "✦"],
  "lavender-galaxy": ["✦", "🪐", "☄️", "✧", "🌙", "💜", "⭐"],
  "candy-pop": ["🍭", "💖", "🍎", "🎈", "✨", "🍬", "💗"],
  "black-gold": ["✦", "★", "🍎", "✧", "✦", "♛", "✨"],
};

const spritePositions = [
  { x: "12%", y: "23%", delay: 0 },
  { x: "82%", y: "20%", delay: 1.2 },
  { x: "16%", y: "72%", delay: 2 },
  { x: "85%", y: "67%", delay: 0.5 },
  { x: "76%", y: "40%", delay: 1.7 },
  { x: "28%", y: "35%", delay: 2.5 },
  { x: "66%", y: "77%", delay: 1 },
];

const QUICK_REPLIES = [
  "Made me smile so much 💖",
  "Best surprise ever ✨",
  "Tears of joy 🥹",
  "Thank you for everything ♡",
];

function PageImage({
  src,
  alt,
  className = "",
  sizes = "(max-width: 720px) 100vw, 50vw",
  priority = false,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const [failedSource, setFailedSource] = useState<string | null>(null);
  if (!src || failedSource === src) {
    const projectPath = src.startsWith("/") && !src.startsWith("//") ? `public${src}` : null;
    const placeholderClass = className.includes("hero-image")
      ? "page-image-placeholder hero-background-placeholder"
      : "page-image-placeholder";
    return (
      <div
        className={placeholderClass}
        role="img"
        aria-label={`${alt}${projectPath ? `. Add a photo at ${projectPath}` : ""}`}
      >
        <span aria-hidden="true">🖼️</span>
        <strong>Add your photo</strong>
        {projectPath && <code>{projectPath}</code>}
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      blurDataURL={blur}
      className={className}
      onError={() => setFailedSource(src)}
    />
  );
}

function BrandMark() {
  return (
    <span className="brand-icon" aria-hidden="true">
      <Heart size={20} fill="currentColor" strokeWidth={1.5} />
    </span>
  );
}

function AmbientStickers({ theme, reducedMotion }: { theme: ThemeId; reducedMotion: boolean }) {
  const stickers = spriteSets[theme];
  return (
    <div className="ambient-stickers" aria-hidden="true">
      {Array.from({ length: 20 }, (_, index) => {
        const duration = 30 + (index % 6) * 4;
        const phase = ((index * 23) % 100) / 100;
        return (
          <span
            key={index}
            className={`ambient-sticker ${reducedMotion ? "static" : ""}`}
            style={
              {
                left: `${((index * 41) % 96) + 2}%`,
                top: reducedMotion ? `${((index * 37) % 86) + 4}%` : "110vh",
                "--sticker-duration": `${duration}s`,
                "--sticker-delay": `${-duration * phase}s`,
                "--sticker-drift": `${(index % 2 ? 1 : -1) * (18 + (index % 5) * 9)}px`,
                "--sticker-size": `${28 + (index % 4) * 7}px`,
                "--sticker-turn": `${index % 2 ? 28 : -28}deg`,
              } as React.CSSProperties
            }
          >
            {stickers[index % stickers.length]}
          </span>
        );
      })}
    </div>
  );
}

function SectionDivider() {
  return (
    <div className="section-divider" aria-hidden="true">
      <span className="section-divider-line" />
      <span className="section-divider-emojis">
        {["💖", "💌", "🌹", "🎁", "🧸"].map((emoji, index) => (
          <span key={emoji} style={{ animationDelay: `${-index * 0.22}s` }}>
            {emoji}
          </span>
        ))}
      </span>
      <span className="section-divider-line" />
    </div>
  );
}

function SectionEmoji({
  emoji,
  animation,
}: {
  emoji: string;
  animation: "bounce" | "float" | "twinkle" | "sway" | "pulse" | "music" | "shooting" | "heartbeat";
}) {
  return (
    <span className={`section-emoji section-emoji-${animation}`} aria-hidden="true">
      {emoji}
    </span>
  );
}

function CountdownSection({
  birthday,
  receiver,
  reducedMotion,
  onCelebrate,
  onEnter,
}: {
  birthday: string;
  receiver: string;
  reducedMotion: boolean;
  onCelebrate: () => void;
  onEnter: () => void;
}) {
  const [now, setNow] = useState(0);
  const [previewToday, setPreviewToday] = useState(false);
  const wasTodayRef = useRef<boolean | null>(null);
  const birthdayDate = new Date(`${birthday}T00:00:00`);
  const validBirthday = !Number.isNaN(birthdayDate.getTime());

  useEffect(() => {
    const checkPreview = new URLSearchParams(window.location.search).get("birthday") === "today";
    const initTimer = window.setTimeout(() => setPreviewToday(checkPreview), 0);
    if (!validBirthday) return () => window.clearTimeout(initTimer);
    const update = () => setNow(Date.now());
    update();
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(timer);
    };
  }, [birthday, validBirthday]);

  const nowDate = now > 0 ? new Date(now) : null;
  const isToday =
    previewToday ||
    (nowDate !== null &&
      nowDate.getMonth() === birthdayDate.getMonth() &&
      nowDate.getDate() === birthdayDate.getDate());

  useEffect(() => {
    if (now === 0 && !previewToday) return;
    if (wasTodayRef.current === false && isToday) {
      onCelebrate();
    }
    wasTodayRef.current = isToday;
  }, [isToday, now, previewToday, onCelebrate]);

  if (!validBirthday) return null;

  const targetDate = new Date(birthdayDate);
  if (now > 0) {
    const currentYear = new Date(now).getFullYear();
    targetDate.setFullYear(currentYear);
    if (targetDate.getTime() <= now) targetDate.setFullYear(currentYear + 1);
  }
  const remaining = isToday ? 0 : now > 0 ? Math.max(0, targetDate.getTime() - now) : 0;
  const units = [
    { value: isToday ? "00" : now > 0 ? String(Math.floor(remaining / 86_400_000)) : "---", label: "DAYS", emoji: "🎂" },
    { value: isToday ? "00" : now > 0 ? String(Math.floor((remaining / 3_600_000) % 24)).padStart(2, "0") : "--", label: "HRS", emoji: "🧸" },
    { value: isToday ? "00" : now > 0 ? String(Math.floor((remaining / 60_000) % 60)).padStart(2, "0") : "--", label: "MIN", emoji: "❤️" },
    { value: isToday ? "00" : now > 0 ? String(Math.floor((remaining / 1000) % 60)).padStart(2, "0") : "--", label: "SEC", emoji: "✨" },
  ];

  return (
    <section id="countdown" className={`countdown-section ${isToday ? "is-birthday-today" : ""}`} onMouseEnter={onEnter}>
      <div className="countdown-content page-width">
        <div className="countdown-decor" aria-hidden="true">
          <span>🎂</span>
          <span>💌</span>
        </div>
        {isToday && (
          <div className="countdown-today-badge">
            <Sparkles size={13} /> Today is your birthday, {receiver}! 🎉
          </div>
        )}
        <h2 className="countdown-title">{isToday ? "Your Day Is Here" : "Countdown to the Big Day"}</h2>
        <p className="countdown-subtitle">FOR {receiver.toUpperCase()}</p>
        <div
          className="countdown-panel"
          role="timer"
          aria-label={`Countdown to ${receiver}'s next birthday`}
          aria-live="off"
        >
          {units.map((unit) => (
            <div className="countdown-unit" key={unit.label}>
              <strong
                key={unit.label === "SEC" && !reducedMotion ? unit.value : unit.label}
                className={unit.label === "SEC" && !reducedMotion ? "countdown-tick" : ""}
              >
                {unit.value}
              </strong>
              <span>
                <i aria-hidden="true">{unit.emoji}</i> {unit.label}
              </span>
            </div>
          ))}
        </div>

        {isToday && <MilkMochaCelebration receiver={receiver} onCelebrate={onCelebrate} />}
      </div>
      <SectionDivider />
    </section>
  );
}

function Dialog({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
        animate={reducedMotion ? {} : { opacity: 1, y: 0, scale: 1 }}
        exit={reducedMotion ? {} : { opacity: 0, y: 12, scale: 0.98 }}
        className="modal-card soft-card rounded-3xl"
      >
        <button type="button" onClick={onClose} className="icon-button absolute right-4 top-4" aria-label="Close">
          <X size={18} />
        </button>
        {children}
      </motion.div>
    </div>
  );
}

function PasswordGate({
  slug,
  localPage,
  onUnlock,
}: {
  slug: string;
  localPage: BirthdayPageData | null;
  onUnlock: (page: BirthdayPageData) => void;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    if (localPage) {
      if (localPage.password === password) onUnlock(localPage);
      else setError("That password didn't match. Try again.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/pages/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, password }),
      });
      const result = (await response.json()) as { page?: BirthdayPageData; error?: string };
      if (!response.ok || !result.page) throw new Error(result.error || "Could not verify the page password.");
      onUnlock(result.page);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not verify the page password.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="password-screen theme-midnight-rose">
      <div className="soft-card password-card rounded-3xl">
        <BrandMark />
        <span className="eyebrow mt-6 block">A little surprise, just for you</span>
        <h1 className="mt-3 font-serif text-3xl font-normal">This page is private</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          Ask the sender for the password to open your birthday surprise.
        </p>
        <form className="mt-6 grid gap-3" onSubmit={submit}>
          <label className="field text-left">
            Password
            <input
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-rose-300">
              {error}
            </p>
          )}
          <button className="primary-button mt-1" disabled={busy}>
            {busy ? "Checking..." : "Unlock your page"} <LockKeyhole size={15} />
          </button>
        </form>
      </div>
    </main>
  );
}

function readLocalPage(slug: string): BirthdayPageData | null {
  try {
    const raw = window.localStorage.getItem(`apple-page:${slug}`);
    return raw ? (JSON.parse(raw) as BirthdayPageData) : null;
  } catch {
    return null;
  }
}

function youtubeVideoId(value: string) {
  try {
    const url = new URL(value);
    if (url.hostname === "youtu.be") return url.pathname.slice(1).match(/^[\w-]{11}$/)?.[0] ?? null;
    if (url.hostname !== "youtube.com" && url.hostname !== "www.youtube.com" && url.hostname !== "m.youtube.com") return null;
    const candidate =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : url.pathname.startsWith("/embed/")
          ? url.pathname.slice(7)
          : "";
    return candidate?.match(/^[\w-]{11}$/)?.[0] ?? null;
  } catch {
    return null;
  }
}

export default function BirthdayExperience({ slug, initialPage }: Props) {
  const [page, setPage] = useState<BirthdayPageData | null>(initialPage);
  const [protectedPage, setProtectedPage] = useState(false);
  const [missing, setMissing] = useState(false);
  const [loading, setLoading] = useState(!initialPage);
  const [unlocked, setUnlocked] = useState(false);
  const [burstCount, setBurstCount] = useState(0);
  const [partyCount, setPartyCount] = useState(0);
  const [section, setSection] = useState("hero");
  const [complimentIndex, setComplimentIndex] = useState(0);
  const [favoriteCompliments, setFavoriteCompliments] = useState<number[]>([]);
  const [paused, setPaused] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<number | null>(null);
  const [reply, setReply] = useState("");
  const [replySending, setReplySending] = useState(false);
  const [replySent, setReplySent] = useState(false);
  const [replyFallbackHref, setReplyFallbackHref] = useState("");
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [now, setNow] = useState(0);
  const [themeOverride, setThemeOverride] = useState<ThemeId | null>(null);
  const [appearance, setAppearance] = useState<"dark" | "light">("dark");
  const [themeMenu, setThemeMenu] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [specialSongPlaying, setSpecialSongPlaying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackTop, setShowBackTop] = useState(false);
  const [preloading, setPreloading] = useState(true);
  const [floatingMusicOpen, setFloatingMusicOpen] = useState(false);
  const [musicVolume, setMusicVolume] = useState(70);
  const [customAccent, setCustomAccent] = useState("");
  const [customBackground, setCustomBackground] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const youtubeIframeRef = useRef<HTMLIFrameElement>(null);
  const musicBoxRef = useRef<BirthdayMusicBox | null>(null);
  const carouselTouch = useRef<number | null>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const triggerBurst = useCallback(() => {
    setBurstCount((c) => c + 1);
  }, []);

  useEffect(() => {
    if (initialPage) return;
    const timer = window.setTimeout(() => {
      const localPage = readLocalPage(slug);
      if (localPage) {
        if (localPage.password) setProtectedPage(true);
        else setPage(localPage);
        setLoading(false);
        return;
      }
      fetch(`/api/pages/${encodeURIComponent(slug)}`)
        .then(async (response) => {
          if (response.status === 404) {
            setMissing(true);
            return;
          }
          if (!response.ok) return;
          const result = (await response.json()) as { page?: BirthdayPageData; protected?: boolean };
          if (result.protected) setProtectedPage(true);
          else if (result.page) setPage(result.page);
          else setMissing(true);
        })
        .catch(() => setMissing(true))
        .finally(() => setLoading(false));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [slug, initialPage]);

  useEffect(() => {
    const start = window.setTimeout(() => setNow(Date.now()), 0);
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setPreloading(false), 850);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedTheme = window.localStorage.getItem("apple-birthday-theme");
        const savedAppearance = window.localStorage.getItem("apple-birthday-appearance");
        const savedAccent = window.localStorage.getItem("apple-birthday-accent");
        const savedBackground = window.localStorage.getItem("apple-birthday-background");
        if (
          ["midnight-rose", "golden-hour", "ocean-dream", "lavender-galaxy", "candy-pop", "black-gold"].includes(savedTheme || "")
        ) {
          setThemeOverride(savedTheme as ThemeId);
        }
        if (savedAppearance === "light" || savedAppearance === "dark") setAppearance(savedAppearance);
        if (savedAccent) setCustomAccent(savedAccent);
        if (savedBackground) setCustomBackground(savedBackground);
      } catch {
        // Storage is optional in private browsing contexts.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (themeOverride) window.localStorage.setItem("apple-birthday-theme", themeOverride);
  }, [themeOverride]);

  useEffect(() => {
    window.localStorage.setItem("apple-birthday-appearance", appearance);
  }, [appearance]);

  useEffect(() => {
    if (customAccent) window.localStorage.setItem("apple-birthday-accent", customAccent);
  }, [customAccent]);

  useEffect(() => {
    if (customBackground) window.localStorage.setItem("apple-birthday-background", customBackground);
  }, [customBackground]);

  useEffect(() => {
    musicBoxRef.current = new BirthdayMusicBox();
    return () => {
      musicBoxRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    musicBoxRef.current?.setVolume(musicVolume / 100);
    if (audioRef.current) audioRef.current.volume = musicVolume / 100;
  }, [musicVolume]);

  const radioActivelyPlaying = unlocked && musicEnabled && !audioPlaying && !specialSongPlaying;

  useEffect(() => {
    if (radioActivelyPlaying) {
      musicBoxRef.current?.start();
    } else {
      musicBoxRef.current?.stop();
    }
  }, [radioActivelyPlaying]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.origin !== "https://www.youtube-nocookie.com" &&
        event.origin !== "https://www.youtube.com"
      ) {
        return;
      }
      if (typeof event.data !== "string") return;
      try {
        const parsed = JSON.parse(event.data) as {
          event?: string;
          info?: number | { playerState?: number };
        };
        const state =
          parsed.event === "onStateChange" && typeof parsed.info === "number"
            ? parsed.info
            : typeof parsed.info === "object" && parsed.info !== null && typeof parsed.info.playerState === "number"
              ? parsed.info.playerState
              : null;
        if (state === 1 || state === 3) {
          setSpecialSongPlaying(true);
        } else if (state === 0 || state === 2) {
          setSpecialSongPlaying(false);
        }
      } catch {
        // Ignore non-JSON YouTube messages
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    const updateProgress = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(height > 0 ? Math.min(100, Math.max(0, (window.scrollY / height) * 100)) : 0);
      setShowBackTop(window.scrollY > 700);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [unlocked]);

  useEffect(() => {
    if (!unlocked) return;
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("is-revealed");
        });
      },
      { threshold: 0.08 },
    );
    document
      .querySelectorAll(".birthday-page section, .memory-card, .ticket-card, .envelope-card")
      .forEach((element) => {
        element.classList.add("scroll-reveal");
        revealObserver.observe(element);
      });

    const sectionToNavId: Record<string, string> = {
      hero: "hero",
      countdown: "countdown",
      gallery: "gallery",
      letter: "letter",
      amazing: "letter",
      play: "play",
      song: "play",
      voice: "play",
      closing: "closing",
      letters: "closing",
      wish: "closing",
      surprise: "closing",
    };

    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const rawId = visible.target.id || "hero";
          setSection(sectionToNavId[rawId] ?? rawId);
        }
      },
      { rootMargin: "-35% 0px -55%", threshold: [0, 0.1, 0.35] },
    );
    document.querySelectorAll(".birthday-page section[id]").forEach((element) => sectionObserver.observe(element));

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, [unlocked]);

  useEffect(() => {
    if (selectedPhoto === null || !page) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        setSelectedPhoto((idx) => (idx === null ? null : (idx + 1) % page.gallery.length));
      } else if (event.key === "ArrowLeft") {
        setSelectedPhoto((idx) => (idx === null ? null : (idx + page.gallery.length - 1) % page.gallery.length));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPhoto, page]);

  useEffect(() => {
    if (paused || reducedMotion || !page || !unlocked) return;
    const timer = window.setInterval(() => setComplimentIndex((index) => (index + 1) % page.compliments.length), 5200);
    return () => window.clearInterval(timer);
  }, [paused, page, reducedMotion, unlocked]);

  const closePhoto = useCallback(() => setSelectedPhoto(null), []);
  const finishPartySequence = useCallback(() => setPartyCount(0), []);
  const finishBurst = useCallback(() => setBurstCount(0), []);

  function toggleBirthdayMusic() {
    unlockAudioContext();
    if (!musicEnabled) {
      setSpecialSongPlaying(false);
      setMusicEnabled(true);
    } else {
      setMusicEnabled(false);
    }
  }

  if (loading) {
    return (
      <main className="password-screen theme-midnight-rose">
        <div className="text-center">
          <BrandMark />
          <p className="mt-5 text-sm text-[var(--muted)]">Unwrapping your surprise…</p>
        </div>
      </main>
    );
  }
  if (protectedPage) {
    return (
      <PasswordGate
        slug={slug}
        localPage={typeof window === "undefined" ? null : readLocalPage(slug)}
        onUnlock={(unlockedPage) => {
          setPage(unlockedPage);
          setProtectedPage(false);
        }}
      />
    );
  }
  if (missing || !page) {
    return (
      <main className="password-screen theme-midnight-rose">
        <div className="soft-card password-card rounded-3xl">
          <BrandMark />
          <h1 className="mt-6 font-serif text-3xl font-normal">This wish has wandered off</h1>
          <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
            We couldn&apos;t find that birthday page. Head back to Riri&apos;s birthday surprise.
          </p>
          <Link className="primary-button mt-6" href="/">
            Open Riri&apos;s page <ChevronRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  const receiver = recipientName(page);
  const sender = senderName(page);
  const activeTheme = themeOverride ?? page.theme;
  const floatingDecor = spritePositions.map((position, index) => ({
    ...position,
    icon: spriteSets[activeTheme][index],
  }));
  const spriteMotion =
    activeTheme === "candy-pop"
      ? { y: [0, -22, 0], rotate: [0, 12, -9, 0], scale: [1, 1.12, 0.94, 1] }
      : activeTheme === "ocean-dream"
        ? { y: [8, -24, 0], rotate: [0, 3, 0], scale: [1, 0.96, 1.04, 1] }
        : activeTheme === "black-gold"
          ? { y: [0, -6, 0], opacity: [0.65, 1, 0.65] }
          : { y: [0, -15, 0], rotate: [0, 5, -4, 0], scale: [1, 1.08, 0.96, 1] };
  const spriteDuration = activeTheme === "black-gold" ? 7 : activeTheme === "candy-pop" ? 3.2 : 5.8;
  const youtubeId = youtubeVideoId(page.songUrl);
  const compliment = page.compliments[complimentIndex % page.compliments.length];

  function openSurprise() {
    unlockAudioContext();
    setUnlocked(true);
    setMusicEnabled(true);
    setSpecialSongPlaying(false);
    setPartyCount((c) => c + 1);
    document.documentElement.classList.add("audio-unlocked");
  }

  function replayWholeExperience() {
    setUnlocked(false);
    setMusicEnabled(false);
    setAudioPlaying(false);
    setSpecialSongPlaying(false);
    setComplimentIndex(0);
    setReply("");
    setReplySent(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  async function submitReply(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = reply.trim();
    if (!trimmed || replySending) return;
    setReplySending(true);
    setReplySent(false);
    setReplyFallbackHref("");

    const result = await deliverMessageToSender({
      message: trimmed,
      kind: "reply",
      recipientLabel: receiver,
      senderLabel: sender,
      senderEmail: page?.senderEmail || "peshalmishra13@gmail.com",
    });

    setReplySending(false);
    if (result.ok) {
      setReply("");
      setReplySent(true);
      playSfx("wish", soundEnabled);
      triggerBurst();
    } else {
      setReplyFallbackHref(result.mailtoHref || "");
    }
  }

  function seekAudio(event: React.MouseEvent<HTMLDivElement>) {
    const audio = audioRef.current;
    if (!audio || !audioDuration) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    audio.currentTime = ratio * audioDuration;
    setAudioTime(audio.currentTime);
    setAudioProgress(ratio * 100);
  }

  const themeStyle = {
    ...(customAccent ? ({ "--rose": customAccent } as React.CSSProperties) : {}),
    ...(customBackground ? ({ "--bg": customBackground } as React.CSSProperties) : {}),
  };

  const scrollRingRadius = 18;
  const scrollRingCircumference = 2 * Math.PI * scrollRingRadius;
  const scrollRingOffset = scrollRingCircumference * (1 - scrollProgress / 100);

  return (
    <main
      className={`birthday-page theme-${activeTheme} appearance-${appearance}`}
      style={themeStyle}
    >
      <CustomCursor reducedMotion={reducedMotion} />

      <AnimatePresence>
        {preloading && (
          <motion.div
            key="preloader"
            className="preloader-screen theme-midnight-rose"
            aria-label="Loading the birthday experience"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.45 }}
          >
            <motion.div
              className="preloader-heart"
              animate={reducedMotion ? {} : { scale: [1, 1.12, 1], rotate: [0, 4, -4, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            >
              <Heart size={34} fill="currentColor" />
            </motion.div>
            <span>Preparing something lovely</span>
          </motion.div>
        )}
      </AnimatePresence>

      {unlocked && <AmbientStickers theme={activeTheme} reducedMotion={reducedMotion} />}
      <AnimatePresence>
        {unlocked && audioPlaying && (
          <motion.div
            key="voice-romantic-aura"
            className="voice-romantic-aura"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            aria-hidden="true"
          >
            <div className="voice-aura-glow" />
            {!reducedMotion &&
              Array.from({ length: 16 }, (_, idx) => {
                const glyphs = ["♡", "✦", "🌹", "✧", "💖", "⋆"];
                return (
                  <span
                    key={idx}
                    className="voice-romantic-particle"
                    style={
                      {
                        left: `${((idx * 29 + 7) % 92) + 4}%`,
                        animationDuration: `${6.5 + (idx % 5) * 1.4}s`,
                        animationDelay: `${-(idx * 0.85)}s`,
                        fontSize: `${14 + (idx % 4) * 5}px`,
                      } as React.CSSProperties
                    }
                  >
                    {glyphs[idx % glyphs.length]}
                  </span>
                );
              })}
          </motion.div>
        )}
      </AnimatePresence>
      {partyCount > 0 && (
        <CelebrationCanvas key={`party-${partyCount}`} mode="party" reducedMotion={reducedMotion} onComplete={finishPartySequence} />
      )}
      {unlocked && (
        <div className="experience-progress" aria-hidden="true">
          <span style={{ width: `${scrollProgress}%` }} />
        </div>
      )}
      {burstCount > 0 && (
        <CelebrationCanvas key={`burst-${burstCount}`} mode="burst" reducedMotion={reducedMotion} onComplete={finishBurst} />
      )}

      <AnimatePresence>
        {!preloading && !unlocked && (
          <GiftUnwrapScreen
            key="gift-screen"
            receiver={receiver}
            sender={sender}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
            onOpen={openSurprise}
          />
        )}
      </AnimatePresence>

      {unlocked && (
        <motion.div
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.55 }}
        >
          <header className="recipient-topbar">
            <motion.a
              className="brand-mark"
              href="#hero"
              whileHover={reducedMotion ? undefined : { y: -2 }}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
            >
              <BrandMark /> <span>For {receiver}</span>
            </motion.a>
            <nav
              id="birthday-page-navigation"
              className={`floating-menu ${mobileMenu ? "mobile-open" : ""}`}
              aria-label="Birthday page sections"
            >
              {[
                ["hero", "Home"],
                ["countdown", "Countdown"],
                ["letter", "A letter"],
                ["gallery", "Memories"],
                ["play", "Play"],
                ["closing", "A note"],
              ].map(([id, label]) => (
                <motion.a
                  key={id}
                  href={`#${id}`}
                  onClick={() => {
                    setSection(id);
                    setMobileMenu(false);
                    setThemeMenu(false);
                  }}
                  aria-current={section === id ? "location" : undefined}
                  whileHover={reducedMotion ? undefined : { y: -1 }}
                  whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                >
                  {section === id && (
                    <motion.span
                      className="nav-active-pill"
                      layout={!reducedMotion}
                      layoutId="birthday-nav-active"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span className="nav-label">{label}</span>
                </motion.a>
              ))}
              <div className="mobile-drawer-tools" role="group" aria-label="Quick controls">
                <button
                  type="button"
                  className={`mobile-drawer-tool ${radioActivelyPlaying ? "is-active" : ""}`}
                  onClick={toggleBirthdayMusic}
                  aria-label={musicEnabled ? "Mute Birthday Radio" : "Play Birthday Radio"}
                >
                  <Music size={14} />
                  <span>{musicEnabled ? "Radio On" : "Radio Off"}</span>
                </button>
                <button
                  type="button"
                  className={`mobile-drawer-tool ${soundEnabled ? "is-active" : ""}`}
                  onClick={() => {
                    const next = !soundEnabled;
                    setSoundEnabled(next);
                    if (next) playSfx("sparkle", true);
                  }}
                  aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
                >
                  {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
                  <span>{soundEnabled ? "SFX On" : "SFX Off"}</span>
                </button>
                <button
                  type="button"
                  className="mobile-drawer-tool"
                  onClick={() => {
                    playSfx("sparkle");
                    setAppearance((current) => (current === "dark" ? "light" : "dark"));
                  }}
                  aria-label={appearance === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                >
                  {appearance === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                  <span>{appearance === "dark" ? "Light" : "Dark"}</span>
                </button>
              </div>
            </nav>

            <div className="top-actions">
              <button
                type="button"
                className={`icon-button top-control music-control ${radioActivelyPlaying ? "is-active-control" : ""}`}
                onClick={toggleBirthdayMusic}
                aria-label={musicEnabled ? "Mute birthday radio" : "Play birthday radio"}
                title={
                  audioPlaying
                    ? "Birthday Radio paused for Voice Note"
                    : specialSongPlaying
                      ? "Birthday Radio paused for Special Song"
                      : musicEnabled
                        ? "Birthday Radio Playing (click to pause)"
                        : "Play Birthday Radio"
                }
              >
                <Music size={16} />
              </button>
              <button
                type="button"
                className="icon-button top-control sfx-control"
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  if (next) playSfx("sparkle", true);
                }}
                aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
                title={soundEnabled ? "Sound FX On" : "Sound FX Muted"}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>
              <button
                type="button"
                className="icon-button top-control appearance-control"
                onClick={() => setAppearance((value) => (value === "dark" ? "light" : "dark"))}
                aria-label={`Switch to ${appearance === "dark" ? "light" : "dark"} appearance`}
              >
                {appearance === "dark" ? <Sun size={16} /> : <Moon size={16} />}
              </button>
              <div className="theme-control">
                <button
                  type="button"
                  className="icon-button top-control theme-trigger"
                  onClick={() => {
                    setThemeMenu((value) => !value);
                    setMobileMenu(false);
                  }}
                  aria-label="Change birthday theme"
                  aria-expanded={themeMenu}
                  aria-controls="birthday-theme-menu"
                >
                  <Palette size={16} />
                  <span className="theme-trigger-sparkle" aria-hidden="true">
                    ✦
                  </span>
                </button>
                <AnimatePresence>
                  {themeMenu && (
                    <motion.div
                      id="birthday-theme-menu"
                      className="theme-popover"
                      role="menu"
                      aria-label="Birthday themes"
                      initial={reducedMotion ? false : { opacity: 0, y: -8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reducedMotion ? {} : { opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                    >
                      <span className="theme-menu-title">Choose a mood</span>
                      {[
                        { id: "midnight-rose", label: "Midnight Rose", color: "#e96f97" },
                        { id: "golden-hour", label: "Golden Hour", color: "#e8b65f" },
                        { id: "ocean-dream", label: "Ocean Dream", color: "#56cad1" },
                        { id: "lavender-galaxy", label: "Lavender Galaxy", color: "#aa85e8" },
                        { id: "candy-pop", label: "Candy Pop", color: "#fa9cb7" },
                        { id: "black-gold", label: "Classic Black & Gold", color: "#d8b15c" },
                      ].map(({ id, label, color }, index) => {
                        const selected = (themeOverride ?? page.theme) === id;
                        return (
                          <motion.button
                            key={id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={selected}
                            className={`theme-option-choice ${selected ? "selected" : ""}`}
                            onClick={() => {
                              setThemeOverride(id as ThemeId);
                              setThemeMenu(false);
                              playSfx("tick", soundEnabled);
                            }}
                            initial={reducedMotion ? false : { opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: reducedMotion ? 0 : index * 0.025 }}
                          >
                            <span className="theme-option-swatch" style={{ "--swatch-color": color } as React.CSSProperties} />
                            <span>{label}</span>
                            {selected && <Check size={14} />}
                          </motion.button>
                        );
                      })}
                      <div className="custom-colors">
                        <label>
                          Accent{" "}
                          <input
                            type="color"
                            value={customAccent || "#ee789a"}
                            onChange={(event) => setCustomAccent(event.target.value)}
                          />
                        </label>
                        <label>
                          Background{" "}
                          <input
                            type="color"
                            value={customBackground || "#100d18"}
                            onChange={(event) => setCustomBackground(event.target.value)}
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setThemeOverride(null);
                            setAppearance("dark");
                            setCustomAccent("");
                            setCustomBackground("");
                            window.localStorage.removeItem("apple-birthday-accent");
                            window.localStorage.removeItem("apple-birthday-background");
                            setThemeMenu(false);
                          }}
                        >
                          Reset theme
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              <button
                type="button"
                className="icon-button top-control mobile-menu-button"
                onClick={() => {
                  setMobileMenu((value) => !value);
                  setThemeMenu(false);
                }}
                aria-label={mobileMenu ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileMenu}
                aria-controls="birthday-page-navigation"
              >
                {mobileMenu ? <X size={16} /> : <Menu size={16} />}
              </button>
            </div>
          </header>

          <section id="hero" className="recipient-hero" onMouseEnter={() => setSection("hero")}>
            <PageImage src={page.heroImage} alt={`A birthday memory chosen for ${receiver}`} priority sizes="100vw" className="hero-image" />
            <div className="hero-overlay" />
            {floatingDecor.map((item, index) => (
              <motion.span
                key={index}
                className="float-sprite"
                style={{ left: item.x, top: item.y }}
                animate={reducedMotion ? {} : spriteMotion}
                transition={{ duration: spriteDuration + (index % 3), repeat: Infinity, delay: item.delay }}
              >
                {item.icon}
              </motion.span>
            ))}
            <div className="hero-copy page-width">
              {page.portraitImage && (
                <motion.div
                  className="hero-portrait"
                  initial={reducedMotion ? false : { opacity: 0, scale: 0.88 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  data-cursor="image"
                >
                  <PageImage src={page.portraitImage} alt={`${receiver}'s birthday portrait`} sizes="170px" />
                </motion.div>
              )}
              <SectionEmoji emoji="🎂" animation="bounce" />
              <span className="eyebrow">Hope your year is amazing</span>
              <motion.h1
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
              >
                Happy Birthday
                <span className="hero-name-line">
                  <em className="hero-endearment">Meri Pyari</em>
                  <span
                    className="riri-special-name"
                    onClick={() => {
                      playSfx("sparkle", soundEnabled);
                      triggerBurst();
                    }}
                    title="Tap for sparkles"
                  >
                    <span className="riri-shimmer-text">{receiver}</span>
                    <i className="riri-sparkle riri-s1" aria-hidden="true">✦</i>
                    <i className="riri-sparkle riri-s2" aria-hidden="true">♡</i>
                    <i className="riri-sparkle riri-s3" aria-hidden="true">✨</i>
                    <i className="riri-sparkle riri-s4" aria-hidden="true">✧</i>
                  </span>
                </span>
              </motion.h1>
              <motion.p
                initial={reducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              >
                {page.subtitle}
              </motion.p>
              <a className="primary-button mt-5" href="#letter">
                There&apos;s a letter for you <ArrowDown size={16} />
              </a>
            </div>
            <div className="hero-side-note">
              <span>01</span>
              <i /> A day made for you
            </div>
            <SectionDivider />
          </section>

          <CountdownSection
            birthday={page.birthday}
            receiver={receiver}
            reducedMotion={reducedMotion}
            onCelebrate={triggerBurst}
            onEnter={() => setSection("countdown")}
          />

          <LetterSection
            birthday={page.birthday}
            receiver={receiver}
            sender={sender}
            pages={page.letterPages}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
            onEnter={() => setSection("letter")}
          />
          <SectionDivider />

          <section id="amazing" className="section-space compliment-section" onMouseEnter={() => setSection("amazing")}>
            <div className="page-width">
              <div className="section-heading text-center">
                <SectionEmoji emoji="✨" animation="twinkle" />
                <span className="eyebrow">In case you ever forget</span>
                <h2 className="section-title">Why you&apos;re amazing</h2>
                <p className="section-copy">A few little truths, on a ticket just for you.</p>
              </div>
              <div
                className="ticket-wrap"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight") setComplimentIndex((index) => (index + 1) % page.compliments.length);
                  else if (e.key === "ArrowLeft")
                    setComplimentIndex((index) => (index + page.compliments.length - 1) % page.compliments.length);
                }}
                onTouchStart={(event) => {
                  carouselTouch.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                  if (carouselTouch.current === null) return;
                  const delta = event.changedTouches[0].clientX - carouselTouch.current;
                  if (Math.abs(delta) > 40)
                    setComplimentIndex(
                      (index) => (index + (delta < 0 ? 1 : page.compliments.length - 1)) % page.compliments.length,
                    );
                  carouselTouch.current = null;
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.article
                    key={complimentIndex}
                    className="ticket-card"
                    initial={reducedMotion ? {} : { opacity: 0, x: 28, rotate: 2 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    exit={reducedMotion ? {} : { opacity: 0, x: -28, rotate: -2 }}
                    transition={{ duration: 0.35 }}
                  >
                    <div className="ticket-admit">
                      ADMIT
                      <br />
                      <b>ONE</b>
                    </div>
                    <div className="ticket-main">
                      <span>YOU, EXACTLY AS YOU ARE</span>
                      <p>{compliment}</p>
                      <small>A LITTLE REMINDER FROM {sender.toUpperCase()}</small>
                    </div>
                    <div className="ticket-side-actions">
                      <button
                        type="button"
                        className={`ticket-heart-btn ${favoriteCompliments.includes(complimentIndex) ? "is-saved" : ""}`}
                        onClick={() => {
                          playSfx("sparkle", soundEnabled);
                          setFavoriteCompliments((prev) =>
                            prev.includes(complimentIndex) ? prev.filter((i) => i !== complimentIndex) : [...prev, complimentIndex],
                          );
                        }}
                        aria-label={favoriteCompliments.includes(complimentIndex) ? "Unsave compliment" : "Save compliment"}
                      >
                        <Heart size={16} fill={favoriteCompliments.includes(complimentIndex) ? "currentColor" : "none"} />
                      </button>
                      <div className="ticket-number">
                        {String(complimentIndex + 1).padStart(2, "0")}
                        <i>/</i>
                        {String(page.compliments.length).padStart(2, "0")}
                      </div>
                    </div>
                  </motion.article>
                </AnimatePresence>
                <div className="carousel-controls">
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Previous compliment"
                    onClick={() =>
                      setComplimentIndex((index) => (index + page.compliments.length - 1) % page.compliments.length)
                    }
                  >
                    <ChevronLeft />
                  </button>
                  <div className="carousel-dots">
                    {page.compliments.map((_, index) => (
                      <button
                        type="button"
                        key={index}
                        onClick={() => setComplimentIndex(index)}
                        aria-label={`Show compliment ${index + 1}`}
                        className={index === complimentIndex ? "active" : ""}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label="Next compliment"
                    onClick={() => setComplimentIndex((index) => (index + 1) % page.compliments.length)}
                  >
                    <ChevronRight />
                  </button>
                  <button
                    type="button"
                    className="quiet-button !min-h-9 !px-3 !text-xs"
                    onClick={() => setPaused((state) => !state)}
                    aria-label={paused ? "Play carousel" : "Pause carousel"}
                  >
                    {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? "Play" : "Pause"}
                  </button>
                  <button
                    type="button"
                    className="quiet-button !min-h-9 !px-3 !text-xs"
                    onClick={() => {
                      playSfx("flip", soundEnabled);
                      setComplimentIndex(
                        (curr) =>
                          (curr + 1 + Math.floor(Math.random() * Math.max(1, page.compliments.length - 1))) %
                          page.compliments.length,
                      );
                    }}
                    aria-label="Draw a random compliment"
                  >
                    <Shuffle size={13} /> Draw
                  </button>
                </div>
              </div>
            </div>
            <SectionDivider />
          </section>

          <section id="gallery" className="section-space page-width" onMouseEnter={() => setSection("gallery")}>
            <div className="section-heading">
              <SectionEmoji emoji="📸" animation="float" />
              <span className="eyebrow">Little snapshots, big feelings</span>
              <h2 className="section-title">Our memory garden</h2>
              <p className="section-copy">Tap a photo to see the note that goes with it.</p>
            </div>
            <div className="memory-grid">
              {page.gallery.slice(0, 6).map((memory, index) => (
                <button
                  type="button"
                  key={index}
                  className="memory-card group"
                  onClick={() => {
                    setSelectedPhoto(index);
                    playSfx("flip", soundEnabled);
                  }}
                  aria-label={`Open memory: ${memory.caption}`}
                  data-cursor="image"
                >
                  <div className="memory-image">
                    <PageImage
                      src={memory.image}
                      alt={memory.caption}
                      sizes="(max-width: 650px) 50vw, (max-width: 1000px) 33vw, 30vw"
                      className="group-hover:scale-105 transition-transform duration-700"
                    />
                    <span className="memory-hover">
                      <Heart size={18} fill="currentColor" />
                      <span>{memory.note}</span>
                    </span>
                  </div>
                  <span className="memory-caption">{memory.caption}</span>
                  <span className="memory-date">{memory.date}</span>
                </button>
              ))}
            </div>
            <SectionDivider />
          </section>

          <PlayZone
            receiver={receiver}
            balloonMessages={page.balloonMessages}
            gallery={page.gallery}
            heroImage={page.heroImage}
            wheelPrizes={page.wheelPrizes}
            scratchMessage={page.scratchMessage}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
            onCelebrate={triggerBurst}
            onEnter={() => setSection("play")}
          />
          <SectionDivider />

          <section id="song" className="section-space page-width">
            <SectionEmoji emoji="🎵" animation="music" />
            <div className="song-card soft-card rounded-3xl">
              <div>
                <span className="eyebrow">A song that made me think of you</span>
                <h2 className="section-title">Our special song</h2>
                <p className="section-copy">A little soundtrack for your day. Press play whenever you like.</p>
                <div className="flex flex-wrap items-center gap-3 mt-5">
                  <div className="now-playing !mt-0">
                    <span className="equalizer" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                      <i />
                    </span>
                    <span>
                      {specialSongPlaying
                        ? "Special song is playing ♪"
                        : radioActivelyPlaying
                          ? "Birthday Radio is playing in background"
                          : "Our favourite song, just for you"}
                    </span>
                  </div>
                  {youtubeId && (
                    <a
                      href={page.songUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="quiet-button !min-h-9 !px-3.5 !text-xs"
                      onClick={() => setSpecialSongPlaying(true)}
                    >
                      Open in YouTube ↗
                    </a>
                  )}
                </div>
              </div>
              <div className="video-frame">
                {youtubeId ? (
                  <iframe
                    ref={youtubeIframeRef}
                    src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?enablejsapi=1&rel=0`}
                    title={`A birthday song for ${receiver}`}
                    loading="lazy"
                    allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    onLoad={() => {
                      const win = youtubeIframeRef.current?.contentWindow;
                      if (win) {
                        win.postMessage(JSON.stringify({ event: "listening", id: "special-song" }), "*");
                        win.postMessage(
                          JSON.stringify({ event: "command", func: "addEventListener", args: ["onStateChange"] }),
                          "*",
                        );
                      }
                    }}
                  />
                ) : (
                  <div className="video-placeholder">
                    <span>♫</span>
                    <p>No song has been added yet — try Birthday Radio in the corner!</p>
                  </div>
                )}
              </div>
            </div>
            <SectionDivider />
          </section>

          <section id="voice" className={`section-space page-width ${audioPlaying ? "voice-active-section" : ""}`}>
            <SectionEmoji emoji="🎙️" animation="pulse" />
            <div className={`voice-card soft-card rounded-3xl ${audioPlaying ? "is-playing" : ""}`}>
              <div className={`voice-portrait ${audioPlaying ? "is-playing" : ""}`}>
                {audioPlaying && (
                  <div className="voice-portrait-rings" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                )}
                <PageImage
                  src={page.senderImage || page.portraitImage || page.heroImage}
                  alt={`A photo from ${sender}`}
                  sizes="(max-width: 720px) 150px, 250px"
                />
              </div>
              <div className="voice-copy">
                <span className="eyebrow">A little voice, just for you</span>
                <h2 className="section-title">{sender}&apos;s Voice Note</h2>
                <p className="section-copy">The words sound even warmer out loud.</p>
                {page.voiceNoteUrl ? (
                  <>
                    <audio
                      ref={audioRef}
                      src={page.voiceNoteUrl}
                      preload="metadata"
                      onPlay={() => {
                        setAudioPlaying(true);
                        youtubeIframeRef.current?.contentWindow?.postMessage(
                          JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
                          "*",
                        );
                      }}
                      onPause={() => setAudioPlaying(false)}
                      onLoadedMetadata={(event) => setAudioDuration(event.currentTarget.duration)}
                      onTimeUpdate={(event) => {
                        setAudioTime(event.currentTarget.currentTime);
                        setAudioDuration(event.currentTarget.duration || 0);
                        setAudioProgress((event.currentTarget.currentTime / (event.currentTarget.duration || 1)) * 100);
                      }}
                      onEnded={() => setAudioPlaying(false)}
                    />
                    <div className={`voice-waveform ${audioPlaying ? "is-playing" : ""}`} aria-hidden="true">
                      {Array.from({ length: 18 }, (_, barIdx) => (
                        <i
                          key={barIdx}
                          style={{
                            animationDelay: `${(barIdx % 6) * 0.14}s`,
                            height: `${8 + ((barIdx * 7) % 14)}px`,
                          }}
                        />
                      ))}
                      {audioPlaying && <span className="voice-listening-tag">♡ Listening to {sender}</span>}
                    </div>
                    <div className="audio-controls">
                      <button
                        type="button"
                        className="play-audio"
                        onClick={async () => {
                          const audio = audioRef.current;
                          if (!audio) return;
                          if (audioPlaying) {
                            audio.pause();
                            setAudioPlaying(false);
                          } else {
                            await audio.play();
                            setAudioPlaying(true);
                          }
                        }}
                        aria-label={audioPlaying ? "Pause voice note" : "Play voice note"}
                      >
                        {audioPlaying ? <Pause size={17} /> : <Play size={17} />}
                      </button>
                      <div
                        className="audio-track"
                        onClick={seekAudio}
                        role="slider"
                        aria-label="Voice note progress"
                        aria-valuenow={Math.round(audioProgress)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        tabIndex={0}
                      >
                        <div style={{ width: `${audioProgress}%` }} />
                      </div>
                      <span className="audio-time">
                        {Math.floor(audioTime / 60)}:{String(Math.floor(audioTime % 60)).padStart(2, "0")} /{" "}
                        {Math.floor(audioDuration / 60)}:{String(Math.floor(audioDuration % 60)).padStart(2, "0")}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="audio-unavailable">
                    <Volume2 size={16} /> This voice note is waiting to be recorded.
                  </div>
                )}
                <span className="headphone-hint">Best with headphones · Audio only plays when you press play</span>
              </div>
            </div>
            <SectionDivider />
          </section>

          <OpenWhenSection
            slug={slug}
            sender={sender}
            letters={page.openWhenLetters}
            now={now}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
          />
          <SectionDivider />

          <WishJarSection
            sender={sender}
            senderEmail={page.senderEmail}
            recipientLabel={receiver}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
          />
          <SectionDivider />

          <SurpriseCakeSection
            receiver={receiver}
            reducedMotion={reducedMotion}
            soundEnabled={soundEnabled}
            onCelebrate={triggerBurst}
            onReplayAll={replayWholeExperience}
            onEnter={() => setSection("closing")}
          />
          <SectionDivider />

          <section id="closing" className="closing-section page-width" onMouseEnter={() => setSection("closing")}>
            <SectionEmoji emoji="💝" animation="heartbeat" />
            <span className="eyebrow">Until the next little adventure</span>
            <div className="closing-heart">♡</div>
            <h2>
              Here&apos;s to another year
              <br />
              of making memories, <em>{page.recipientFullName}</em>.
            </h2>
            <p>Thank you for being you. I hope today feels as lovely as you make life feel for everyone around you.</p>
            <form className="reply-card soft-card rounded-2xl" onSubmit={submitReply}>
              <label htmlFor="reply-message">Send a message to {sender}</label>
              <div className="quick-reply-chips">
                {QUICK_REPLIES.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="quick-reply-chip"
                    onClick={() => {
                      setReply((prev) => (prev.trim() ? `${prev.trim()} ${chip}` : chip));
                      playSfx("tick", soundEnabled);
                    }}
                  >
                    {chip}
                  </button>
                ))}
              </div>
              <div className="reply-input-row">
                <input
                  id="reply-message"
                  className="input"
                  placeholder="Write something back…"
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  required
                  maxLength={500}
                />
                <button className="primary-button" type="submit" disabled={replySending}>
                  <Send size={15} /> {replySending ? "Sending…" : "Send"}
                </button>
              </div>
              {replySent && (
                <motion.span
                  className="reply-status"
                  role="status"
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <Check size={14} /> Sent straight to {sender}&apos;s email! 💖
                </motion.span>
              )}
              {replyFallbackHref && (
                <p className="mt-2 text-xs text-[var(--muted)]" role="status">
                  Automatic email delivery isn&apos;t activated yet.{" "}
                  <a className="underline text-[var(--rose)]" href={replyFallbackHref}>
                    Tap here to send via your email app
                  </a>
                  .
                </p>
              )}
            </form>
            <SectionDivider />
          </section>

          <div className={`floating-music ${floatingMusicOpen ? "expanded" : ""}`}>
            <AnimatePresence>
              {floatingMusicOpen && (
                <motion.div
                  className="floating-music-panel"
                  initial={reducedMotion ? false : { opacity: 0, x: 16, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 12, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <button
                    type="button"
                    className="floating-music-art"
                    onClick={toggleBirthdayMusic}
                    aria-label={musicEnabled ? "Pause birthday radio" : "Play birthday radio"}
                  >
                    <span className={radioActivelyPlaying ? "spinning" : ""}>
                      <Heart size={18} fill="currentColor" />
                    </span>
                  </button>
                  <div className="floating-music-copy">
                    <strong>Birthday Radio</strong>
                    <small>
                      {audioPlaying
                        ? "Paused for Voice Note"
                        : specialSongPlaying
                          ? "Paused for Special Song"
                          : musicEnabled
                            ? "Playing birthday melody ♪"
                            : "Tap heart to play"}
                    </small>
                  </div>
                  <input
                    aria-label="Music volume"
                    type="range"
                    min="0"
                    max="100"
                    value={musicVolume}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setMusicVolume(value);
                    }}
                  />
                </motion.div>
              )}
            </AnimatePresence>
            <button
              type="button"
              className="floating-music-toggle"
              onClick={() => setFloatingMusicOpen((value) => !value)}
              aria-label="Toggle floating music player"
            >
              {radioActivelyPlaying ? <Pause size={16} /> : <Music size={16} />}
              <span className="music-notes">♪ ♫</span>
            </button>
          </div>

          <footer className="recipient-footer">
            <a href="#hero" className="brand-mark">
              <BrandMark /> For {receiver}
            </a>
            <p>Made with love, just for you</p>
            <span>
              A birthday surprise for {page.recipientFullName} · from {page.senderFullName}
            </span>
          </footer>

          {showBackTop && (
            <button
              type="button"
              className="back-to-top"
              onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" })}
              aria-label="Back to top"
            >
              <svg className="back-top-ring" viewBox="0 0 44 44" aria-hidden="true">
                <circle cx="22" cy="22" r={scrollRingRadius} className="ring-track" />
                <circle
                  cx="22"
                  cy="22"
                  r={scrollRingRadius}
                  className="ring-fill"
                  strokeDasharray={scrollRingCircumference}
                  strokeDashoffset={scrollRingOffset}
                />
              </svg>
              <ArrowUp size={16} />
            </button>
          )}
        </motion.div>
      )}

      <AnimatePresence>
        {selectedPhoto !== null && (
          <Dialog title={page.gallery[selectedPhoto].caption} onClose={closePhoto}>
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedPhoto}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.22 }}
              >
                <div className="lightbox-photo" data-cursor="image">
                  <PageImage
                    src={page.gallery[selectedPhoto].image}
                    alt={page.gallery[selectedPhoto].caption}
                    sizes="(max-width: 700px) 90vw, 700px"
                  />
                </div>
                <div className="flex items-center justify-between mt-5">
                  <span className="eyebrow">{page.gallery[selectedPhoto].date}</span>
                  <span className="text-xs text-[var(--muted)]">
                    {selectedPhoto + 1} / {page.gallery.length}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-normal">{page.gallery[selectedPhoto].caption}</h3>
                <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{page.gallery[selectedPhoto].note}</p>
              </motion.div>
            </AnimatePresence>
            <div className="mt-5 flex justify-between">
              <button
                type="button"
                className="quiet-button"
                onClick={() => {
                  setSelectedPhoto((selectedPhoto + page.gallery.length - 1) % page.gallery.length);
                  playSfx("flip", soundEnabled);
                }}
              >
                <ChevronLeft size={15} /> Previous
              </button>
              <button
                type="button"
                className="quiet-button"
                onClick={() => {
                  setSelectedPhoto((selectedPhoto + 1) % page.gallery.length);
                  playSfx("flip", soundEnabled);
                }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
    </main>
  );
}
