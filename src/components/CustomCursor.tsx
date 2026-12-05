"use client";

import { useEffect } from "react";

type CursorMode = "heart" | "active" | "image" | "letter" | "play" | "text";

function resolveCursorMode(target: HTMLElement | null): CursorMode {
  if (!target) return "heart";
  const explicit = target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor as CursorMode | undefined;
  if (explicit) return explicit;
  if (target.closest("input[type='text'],input[type='password'],input[type='email'],textarea")) return "text";
  if (target.closest(".balloon,.spin-wheel,.scratch-canvas,.catch-field,.match-card,.candle")) return "play";
  if (target.closest(".memory-card,.lightbox-photo,.hero-portrait")) return "image";
  if (target.closest(".letter-card,.envelope-card,.wax-seal-button")) return "letter";
  if (target.closest("button,a,input,select,[role='button'],.wish-send-option")) return "active";
  return "heart";
}

const modeIcons: Record<CursorMode, string> = {
  heart: "♡",
  active: "✦",
  image: "✦",
  letter: "✉",
  play: "★",
  text: "",
};

export default function CustomCursor({ reducedMotion }: { reducedMotion: boolean }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const core = document.createElement("div");
    core.className = "cursor-core";
    core.innerHTML = "<span>♡</span>";

    const ring = document.createElement("div");
    ring.className = "heart-cursor";
    ring.innerHTML = "<em class='cursor-badge'>View</em>";

    const glow = document.createElement("div");
    glow.className = "cursor-glow";

    document.body.append(glow, ring, core);
    document.documentElement.classList.add("custom-cursor");

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let glowX = targetX;
    let glowY = targetY;
    let visible = false;
    let currentMode: CursorMode = "heart";
    let rafId = 0;
    let lastParticle = 0;
    let particleIndex = 0;
    let activeParticles = 0;
    let activeTiltTarget: HTMLElement | null = null;
    let activeMagnetTarget: HTMLElement | null = null;

    const setVisibility = (show: boolean) => {
      visible = show;
      const opacity = show ? "1" : "0";
      core.style.opacity = opacity;
      ring.style.opacity = opacity;
      glow.style.opacity = opacity;
    };
    setVisibility(false);

    const spawnParticle = (x: number, y: number, burst = false) => {
      if (reducedMotion || activeParticles > 26) return;
      activeParticles += 1;
      const particle = document.createElement("i");
      particle.className = burst ? "cursor-particle cursor-particle-burst" : "cursor-particle";
      const glyphs = ["✦", "♡", "✧", "·"];
      particle.textContent = glyphs[particleIndex % glyphs.length];
      particleIndex += 1;
      const angle = burst ? (Math.PI * 2 * (particleIndex % 7)) / 7 + Math.random() * 0.4 : 0;
      const dist = burst ? 18 + Math.random() * 24 : 0;
      particle.style.left = `${x + (burst ? 0 : Math.random() * 14 - 7)}px`;
      particle.style.top = `${y + (burst ? 0 : Math.random() * 14 - 7)}px`;
      if (burst) {
        particle.style.setProperty("--burst-x", `${Math.cos(angle) * dist}px`);
        particle.style.setProperty("--burst-y", `${Math.sin(angle) * dist}px`);
      }
      document.body.append(particle);
      window.setTimeout(() => {
        particle.remove();
        activeParticles = Math.max(0, activeParticles - 1);
      }, burst ? 650 : 820);
    };

    const tick = () => {
      const dx = targetX - ringX;
      const dy = targetY - ringY;
      ringX += dx * 0.22;
      ringY += dy * 0.22;
      glowX += (targetX - glowX) * 0.11;
      glowY += (targetY - glowY) * 0.11;

      const speed = Math.hypot(dx, dy);
      const stretch = reducedMotion ? 0 : Math.min(0.24, speed * 0.0045);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      core.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) rotate(${angle}deg) scale(${1 + stretch}, ${1 - stretch * 0.45})`;
      glow.style.transform = `translate3d(${glowX}px, ${glowY}px, 0)`;

      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);

    const onPointerMove = (event: MouseEvent) => {
      if (!visible) setVisibility(true);
      targetX = event.clientX;
      targetY = event.clientY;

      const target = event.target as HTMLElement | null;
      const nextMode = resolveCursorMode(target);
      if (nextMode !== currentMode) {
        currentMode = nextMode;
        ring.dataset.mode = nextMode;
        core.dataset.mode = nextMode;
        const iconSpan = core.querySelector("span");
        if (iconSpan) iconSpan.textContent = modeIcons[nextMode];
      }

      // Spotlight + 3D tilt on cards via event delegation
      const tiltCard = target?.closest<HTMLElement>(".soft-card,.ticket-card,.memory-card,.envelope-card,.feature-card") ?? null;
      if (activeTiltTarget && activeTiltTarget !== tiltCard) {
        activeTiltTarget.style.setProperty("--tilt-x", "0deg");
        activeTiltTarget.style.setProperty("--tilt-y", "0deg");
      }
      activeTiltTarget = tiltCard;
      if (tiltCard) {
        const rect = tiltCard.getBoundingClientRect();
        const relX = (event.clientX - rect.left) / rect.width;
        const relY = (event.clientY - rect.top) / rect.height;
        tiltCard.style.setProperty("--mouse-x", `${relX * 100}%`);
        tiltCard.style.setProperty("--mouse-y", `${relY * 100}%`);
        if (!reducedMotion) {
          tiltCard.style.setProperty("--tilt-x", `${(relY - 0.5) * -4.5}deg`);
          tiltCard.style.setProperty("--tilt-y", `${(relX - 0.5) * 4.5}deg`);
        }
      }

      // Magnetic pull on buttons via event delegation
      const magnetEl = target?.closest<HTMLElement>(".primary-button,.quiet-button,.icon-button") ?? null;
      if (activeMagnetTarget && activeMagnetTarget !== magnetEl) {
        activeMagnetTarget.style.setProperty("--magnet-x", "0px");
        activeMagnetTarget.style.setProperty("--magnet-y", "0px");
      }
      activeMagnetTarget = magnetEl;
      if (magnetEl && !reducedMotion) {
        const rect = magnetEl.getBoundingClientRect();
        magnetEl.style.setProperty("--magnet-x", `${(event.clientX - rect.left - rect.width / 2) * 0.14}px`);
        magnetEl.style.setProperty("--magnet-y", `${(event.clientY - rect.top - rect.height / 2) * 0.14}px`);
      }

      const now = performance.now();
      if (now - lastParticle > 68) {
        lastParticle = now;
        spawnParticle(targetX, targetY, false);
      }
    };

    const onMouseDown = (event: MouseEvent) => {
      ring.classList.add("is-pressed");
      core.classList.add("is-pressed");
      for (let i = 0; i < 5; i += 1) {
        spawnParticle(event.clientX, event.clientY, true);
      }
    };

    const onMouseUp = () => {
      ring.classList.remove("is-pressed");
      core.classList.remove("is-pressed");
    };

    const onClick = (event: MouseEvent) => {
      if (reducedMotion) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("button,.primary-button,.quiet-button");
      if (!target || target.classList.contains("no-ripple") || target.classList.contains("gift-illustration") || target.classList.contains("balloon")) return;
      const rect = target.getBoundingClientRect();
      const ringRipple = document.createElement("span");
      ringRipple.className = "button-ripple";
      ringRipple.style.left = `${event.clientX - rect.left}px`;
      ringRipple.style.top = `${event.clientY - rect.top}px`;
      target.append(ringRipple);
      window.setTimeout(() => ringRipple.remove(), 650);
    };

    const onLeave = () => setVisibility(false);
    const onEnter = () => setVisibility(true);

    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("click", onClick);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
      document.documentElement.classList.remove("custom-cursor");
      if (activeTiltTarget) {
        activeTiltTarget.style.setProperty("--tilt-x", "0deg");
        activeTiltTarget.style.setProperty("--tilt-y", "0deg");
      }
      if (activeMagnetTarget) {
        activeMagnetTarget.style.setProperty("--magnet-x", "0px");
        activeMagnetTarget.style.setProperty("--magnet-y", "0px");
      }
      core.remove();
      ring.remove();
      glow.remove();
    };
  }, [reducedMotion]);

  return null;
}
