"use client";

import { useEffect, useRef, useState } from "react";
import type { gsap } from "gsap";
import type { TemplateDef } from "@/features/templates/registry";
import { ChanFlower, ChanPatternBg, GoldCorner, GoldDivider, KbachDivider, KbachFrame, MarbleBg, RoseCluster, WaxSeal } from "./ornaments";
import { ButterflyShape } from "./motion";
import { ExtraCover, type ExtraOpenStyle } from "./extra-covers";
import { Photo } from "./photo";

export type OpenStyle =
  | "auto" | "scratch" | "archgate" | "gatefold" | "curtains" | "envelope" | "book" | "scroll" | "ribbon" | "polaroid" | "prism" | "blossom" | "fade"
  | ExtraOpenStyle;

const EXTRA_STYLES = new Set<string>(["lantern", "passport", "ticket", "vinyl", "window", "mirror", "stamp", "locket", "fan", "iris", "calendar", "neon"]);

const SCRATCH_SLUGS = new Set(["navy-scratch", "crimson-lovestory", "ivory-scratch-lite", "champagne-scratch"]);

function ScratchGate({
  template,
  kicker,
  names,
  photo,
  button,
  guestLine,
  skipLabel,
  onOpenedEarly,
  onDone,
}: {
  template: TemplateDef;
  kicker: string;
  names: string;
  photo: string;
  button: string;
  guestLine?: string;
  skipLabel: string;
  onOpenedEarly: () => void;
  onDone: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const doneRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const ringTimerRef = useRef<number | null>(null);
  const [scratched, setScratched] = useState(false);
  const [intro, setIntro] = useState(false);
  const [ringActive, setRingActive] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
    };
  }, []);

  const isDarkBg = template.slug === "navy-scratch" || template.slug === "crimson-lovestory";
  const frameImg = isDarkBg ? "/templates/planessential/kbach-frame.png" : "/templates/planessential/frame-scratch.png";
  const artworkImg = isDarkBg ? "/templates/planessential/art-work.png" : "/templates/planessential/art-work-dark.png";
  const bgStyle: React.CSSProperties =
    template.slug === "navy-scratch"
      ? { backgroundColor: "#0B1A3A", color: "#FFF3D2" }
      : template.slug === "crimson-lovestory"
        ? { backgroundColor: "#8A1A27", color: "#FFF3D2" }
        : { backgroundColor: "#E4E0DB", color: "#5A3E1F" };

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const g = ctx.createRadialGradient(c.width * 0.44, c.height * 0.34, c.width * 0.08, c.width * 0.5, c.height * 0.5, c.height * 0.65);
    if (isDarkBg) {
      g.addColorStop(0, "#FFF6D6");
      g.addColorStop(0.35, "#E9C77B");
      g.addColorStop(0.75, "#C99A4B");
      g.addColorStop(1, "#9E7229");
    } else {
      g.addColorStop(0, "#F8FAFC");
      g.addColorStop(0.45, "#CBD5E1");
      g.addColorStop(1, "#94A3B8");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, c.width, c.height);
    // Subtle metallic glitter specks
    for (let i = 0; i < 90; i++) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * c.width;
      const sy = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * c.height;
      ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.42)" : "rgba(255,235,170,0.3)";
      ctx.fillRect(sx, sy, 1.5, 1.5);
    }
  }, [isDarkBg]);

  function finishReveal() {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    if (ringTimerRef.current) window.clearTimeout(ringTimerRef.current);
    setFading(true);
    timerRef.current = window.setTimeout(onDone, 680);
  }

  function triggerReveal(immediate = false) {
    if (immediate) {
      doneRef.current = true;
      onOpenedEarly();
      finishReveal();
      return;
    }
    if (doneRef.current) return;
    doneRef.current = true;
    onOpenedEarly();
    setIntro(true);
    setRingActive(true);
    ringTimerRef.current = window.setTimeout(() => setRingActive(false), 1350);
    timerRef.current = window.setTimeout(finishReveal, 2800);
  }

  function scratchAt(clientX: number, clientY: number) {
    const c = canvasRef.current;
    if (!c || doneRef.current) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * c.width;
    const y = ((clientY - rect.top) / rect.height) * c.height;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 36;
    ctx.beginPath();
    if (lastPos.current) {
      ctx.moveTo(lastPos.current.x, lastPos.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();
    }
    lastPos.current = { x, y };

    // Sample alpha across grid to auto-reveal at ~32% scratched
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let cleared = 0;
    const total = data.length / 64;
    for (let i = 3; i < data.length; i += 64) {
      if (data[i] < 128) cleared++;
    }
    if (cleared / total > 0.32) triggerReveal();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={button}
      className={`fixed inset-0 z-50 flex justify-center overflow-hidden transition-all duration-700 ease-out ${fading ? "scale-[1.02] opacity-0" : "scale-100 opacity-100"}`}
      style={{ background: "linear-gradient(135deg, #fdf2f8 0%, #fefce8 100%)" }}
    >
      <style>{`
        @keyframes scratch-hand {
          0%, 100% { transform: translate(-11px, 4px) rotate(-10deg) scale(1); }
          50% { transform: translate(11px, -4px) rotate(8deg) scale(0.96); }
        }
        @keyframes scratch-intro-in {
          0% { opacity: 0; transform: scale(0.86); filter: blur(6px); }
          100% { opacity: 1; transform: scale(1); filter: blur(0); }
        }
        @keyframes scratch-ring-orbit {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes scratch-ring-glow {
          0%, 100% { transform: scale(1); opacity: 0.85; }
          50% { transform: scale(1.035); opacity: 1; }
        }
        @keyframes scratch-rule-grow {
          0% { transform: scaleX(0); opacity: 0; }
          100% { transform: scaleX(1); opacity: 1; }
        }
      `}</style>
      <div
        className={`relative flex h-full w-full max-w-md flex-col items-center overflow-y-auto overflow-x-hidden px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl ${intro ? "justify-start pt-[max(4rem,env(safe-area-inset-top))] sm:pt-20" : "justify-center pt-[max(1.5rem,env(safe-area-inset-top))]"}`}
        style={bgStyle}
      >
        {template.slug !== "champagne-scratch" ? (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.10]"
            style={{ backgroundImage: "url(/templates/planessential/kbach-pattern.png)", backgroundSize: "320px auto", backgroundRepeat: "repeat" }}
          />
        ) : null}

        {/* Centerpiece: either Scratch Oval or Post-Scratch Save-the-Date Intro */}
        {intro ? (
          <div
            className="relative z-10 flex w-full max-w-[330px] flex-col items-center px-4 text-center"
            style={{ animation: "scratch-intro-in 0.55s cubic-bezier(0.2, 0.8, 0.2, 1) forwards" }}
          >
            <div className="relative flex h-60 w-60 items-center justify-center">
              {/* Soft warm golden radial aura matching PlanEssential */}
              <span
                aria-hidden
                className={`pointer-events-none absolute -inset-6 rounded-full transition-all duration-700 ${ringActive ? "opacity-100 scale-100" : "opacity-0 scale-105"}`}
                style={{
                  background: isDarkBg
                    ? "radial-gradient(circle, rgba(240,212,143,0.34) 0%, rgba(240,212,143,0.12) 52%, transparent 72%)"
                    : "radial-gradient(circle, rgba(255,220,140,0.45) 0%, rgba(255,210,115,0.16) 52%, transparent 72%)",
                }}
              />
              {/* Thin bright glowing ring + orbiting sparkle dot */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-full transition-all duration-700 ${ringActive ? "opacity-100 scale-100" : "opacity-0 scale-110"}`}
                style={{
                  border: isDarkBg ? "1px solid rgba(255,235,175,0.8)" : "1px solid rgba(245,205,120,0.85)",
                  boxShadow: isDarkBg
                    ? "0 0 28px rgba(240,212,143,0.45), inset 0 0 20px rgba(240,212,143,0.22)"
                    : "0 0 28px rgba(245,205,120,0.45), inset 0 0 20px rgba(245,205,120,0.22)",
                  animation: ringActive ? "scratch-ring-glow 1.2s ease-in-out infinite" : undefined,
                }}
              />
              {/* Orbiting comet arc + dual sparkles */}
              <span
                aria-hidden
                className={`pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500 ${ringActive ? "opacity-100" : "opacity-0"}`}
                style={{ animation: "scratch-ring-orbit 2.2s linear infinite" }}
              >
                <span
                  className="absolute inset-0 rounded-full"
                  style={{
                    background: isDarkBg
                      ? "conic-gradient(from 0deg, rgba(255,235,175,0.75) 0deg, rgba(255,235,175,0.2) 55deg, transparent 110deg, transparent 360deg)"
                      : "conic-gradient(from 0deg, rgba(245,205,120,0.85) 0deg, rgba(245,205,120,0.22) 55deg, transparent 110deg, transparent 360deg)",
                    WebkitMask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
                    mask: "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))",
                  }}
                />
                <span
                  className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full"
                  style={{
                    background: "#FFFDF0",
                    boxShadow: "0 0 12px 4px rgba(255,225,140,0.95)",
                  }}
                />
                <span
                  className="absolute -bottom-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full opacity-75"
                  style={{
                    background: "#FFF8DC",
                    boxShadow: "0 0 8px 2px rgba(255,225,140,0.8)",
                  }}
                />
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={artworkImg} alt="Save the Date" className="relative h-36 w-auto object-contain" />
            </div>

            <div className={`mt-10 w-full transition-all duration-700 ${ringActive ? "translate-y-3 opacity-0" : "translate-y-0 opacity-100"}`}>
              <div className="flex origin-center items-center gap-3" style={!ringActive ? { animation: "scratch-rule-grow 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both" } : undefined}>
                <span className="h-px flex-1" style={{ background: isDarkBg ? "rgba(240,212,143,0.45)" : "rgba(180,129,63,0.45)" }} />
                <span className="h-1.5 w-1.5 rotate-45" style={{ background: isDarkBg ? "#F0D48F" : "#B4813F" }} />
                <span className="h-px flex-1" style={{ background: isDarkBg ? "rgba(240,212,143,0.45)" : "rgba(180,129,63,0.45)" }} />
              </div>
              <p className="mt-4 text-sm font-medium opacity-80" style={{ fontFamily: "var(--inv-body)" }}>
                សូមគោរពអញ្ជើញ
              </p>
              <p className="mt-2 text-xl leading-[1.6]" style={{ fontFamily: "var(--inv-display)", color: isDarkBg ? "#F0D48F" : "#B4813F" }}>
                {guestLine || "ភ្ញៀវកិត្តិយស"}
              </p>
              <div className="mt-4 flex origin-center items-center gap-3" style={!ringActive ? { animation: "scratch-rule-grow 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) both" } : undefined}>
                <span className="h-px flex-1" style={{ background: isDarkBg ? "rgba(240,212,143,0.45)" : "rgba(180,129,63,0.45)" }} />
                <span className="h-1.5 w-1.5 rotate-45" style={{ background: isDarkBg ? "#F0D48F" : "#B4813F" }} />
                <span className="h-px flex-1" style={{ background: isDarkBg ? "rgba(240,212,143,0.45)" : "rgba(180,129,63,0.45)" }} />
              </div>
            </div>
          </div>
        ) : (
        <div
          className="relative z-10 flex w-[280px] items-center justify-center sm:w-[310px]"
          style={{ aspectRatio: isDarkBg ? "469 / 695" : "596 / 746" }}
        >
          {/* Revealed artwork & guest name inside the inner oval */}
          <div
            className={`absolute flex flex-col items-center justify-center overflow-hidden rounded-[50%] p-4 shadow-inner ${isDarkBg ? "h-[67%] w-[74%]" : "h-[62%] w-[62%]"}`}
            style={{
              zIndex: 15,
              background: isDarkBg
                ? "radial-gradient(circle, rgba(16,35,74,0.96) 0%, rgba(9,21,48,0.98) 100%)"
                : "radial-gradient(circle, rgba(255,253,249,0.98) 0%, rgba(244,239,232,0.96) 100%)",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={artworkImg} alt="" className="h-24 w-auto object-contain" />
            {guestLine ? <p className="mt-2 text-xs font-medium">{guestLine}</p> : null}
          </div>

          {/* Interactive scratch foil canvas */}
          <canvas
            ref={canvasRef}
            width={220}
            height={285}
            className={`relative cursor-pointer touch-none rounded-[50%] ${isDarkBg ? "h-[67%] w-[74%]" : "h-[62%] w-[62%]"}`}
            style={{ zIndex: 20, clipPath: "ellipse(50% 50% at 50% 50%)" }}
            onPointerDown={(e) => { drawing.current = true; lastPos.current = null; setScratched(true); scratchAt(e.clientX, e.clientY); }}
            onPointerMove={(e) => { if (drawing.current) scratchAt(e.clientX, e.clientY); }}
            onPointerUp={() => { drawing.current = false; lastPos.current = null; }}
            onPointerCancel={() => { drawing.current = false; lastPos.current = null; }}
          />

          {/* Ornate wreath frame */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={frameImg}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-[0_20px_42px_rgba(0,0,0,0.5)]"
            style={{ zIndex: isDarkBg ? 30 : 10 }}
          />

          {/* Hand pointer + white Khmer scratch prompt centered over the foil */}
          {!scratched ? (
            <div
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center text-white"
              style={{ zIndex: 40, textShadow: "0 2px 6px rgba(60, 35, 10, 0.7)" }}
            >
              <svg aria-hidden viewBox="0 0 24 24" className="mb-2 h-8 w-8 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" style={{ animation: "scratch-hand 1.35s ease-in-out infinite" }} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2" />
                <path d="M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v2" />
                <path d="M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8" />
                <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
              </svg>
              <span className="block text-sm font-semibold leading-snug" style={{ fontFamily: "var(--inv-body)" }}>
                សូមកោសនៅត្រង់នេះ!
              </span>
            </div>
          ) : null}
        </div>
        )}

        <button type="button" onClick={() => triggerReveal(true)} className="relative z-10 mt-6 text-xs underline underline-offset-4 opacity-55 transition-opacity hover:opacity-100">
          {skipLabel}
        </button>
      </div>
    </div>
  );
}

export function Envelope({
  template,
  kicker,
  names,
  photo,
  button,
  guestLine,
  skipLabel,
  initials,
  motionOff,
  openStyle = "auto",
  butterflies = false,
  contained = false,
  onOpened,
}: {
  template: TemplateDef;
  kicker: string;
  names: string;
  photo: string;
  button: string;
  guestLine?: string;
  skipLabel: string;
  initials?: string;
  motionOff: boolean;
  openStyle?: OpenStyle;
  butterflies?: boolean;
  contained?: boolean;
  onOpened: () => void;
}) {
  const [opening, setOpening] = useState(false);
  const active = useRef(false);
  const sequence = useRef<gsap.core.Timeline>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const leftDoor = useRef<HTMLDivElement>(null);
  const rightDoor = useRef<HTMLDivElement>(null);
  const centerCard = useRef<HTMLDivElement>(null);
  const sealRing = useRef<HTMLDivElement>(null);
  const butterflyLayer = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const e = template.envelope;
  const effectiveStyle =
    openStyle === "auto"
      ? SCRATCH_SLUGS.has(template.slug)
        ? "scratch"
        : template.family === "curtains"
          ? "curtains"
          : "gatefold"
      : openStyle;

  useEffect(() => {
    if (!contained) window.scrollTo(0, 0);
    btn.current?.focus({ preventScroll: true });
    const prev = document.body.style.overflow;
    if (!contained) document.body.style.overflow = "hidden";
    return () => {
      if (!contained) document.body.style.overflow = prev;
      active.current = false;
      sequence.current?.kill();
    };
  }, [contained]);

  function scrollTop() {
    if (!contained) window.scrollTo(0, 0);
    overlay.current?.parentElement?.scrollTo(0, 0);
  }

  function finish() {
    active.current = false;
    sequence.current?.kill();
    scrollTop();
    onOpened();
  }

  async function open() {
    if (active.current) return;
    active.current = true;
    scrollTop();
    onOpenedEarly();
    if (motionOff || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
    setOpening(true);
    try {
      const { gsap } = await import("gsap");
      if (!active.current || !overlay.current) return;
      const tl = gsap.timeline({ onComplete: finish });
      sequence.current = tl;

      // Butterfly burst when butterflies effect is active
      if (butterflies && butterflyLayer.current) {
        const bNodes = butterflyLayer.current.querySelectorAll<HTMLElement>("[data-bfly]");
        tl.fromTo(
          bNodes,
          { opacity: 0, scale: 0.4, x: 0, y: 20 },
          {
            opacity: 1,
            scale: 1,
            x: (i: number) => (i % 2 === 0 ? -1 : 1) * (55 + (i * 27) % 120),
            y: (i: number) => -(120 + (i * 35) % 170),
            rotation: (i: number) => (i % 2 === 0 ? -18 : 18),
            duration: 1.45,
            stagger: 0.06,
            ease: "power2.out",
          },
          0.05,
        ).to(bNodes, { opacity: 0, duration: 0.5, stagger: 0.04 }, 1.25);
      }

      if (effectiveStyle === "envelope") {
        // 1. Wax seal pops -> 2. Top triangular flap flips open in 3D -> 3. Card glides up out of pocket -> 4. Envelope glides down
        tl.to(sealRing.current, { scale: 1.45, opacity: 0, duration: 0.45, ease: "power2.out", force3D: true }, 0)
          .to(leftDoor.current, { rotateX: 168, duration: 0.85, ease: "power3.inOut", force3D: true }, 0.16)
          .to(centerCard.current, { y: -110, scale: 1.05, opacity: 1, duration: 0.85, ease: "power3.out", force3D: true }, 0.58)
          .to(rightDoor.current, { y: 120, opacity: 0, duration: 0.75, ease: "power2.in", force3D: true }, 0.72)
          .to(centerCard.current, { scale: 1.12, opacity: 0, duration: 0.55, ease: "sine.inOut", force3D: true }, 1.25)
          .to(overlay.current, { opacity: 0, duration: 0.6, ease: "sine.inOut" }, 1.35);
      } else if (effectiveStyle === "archgate") {
        tl.to(sealRing.current, { scale: 1.8, opacity: 0, duration: 0.6, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { y: -24, opacity: 0, duration: 0.65, ease: "power2.inOut", force3D: true }, 0.08)
          .to(leftDoor.current, { rotateY: 84, xPercent: -48, opacity: 0.2, duration: 1.55, ease: "power3.inOut", force3D: true }, 0.22)
          .to(rightDoor.current, { rotateY: -84, xPercent: 48, opacity: 0.2, duration: 1.55, ease: "power3.inOut", force3D: true }, 0.22)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.35);
      } else if (effectiveStyle === "curtains") {
        tl.to(sealRing.current, { scale: 1.9, opacity: 0, duration: 0.65, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { y: -24, scale: 1.04, opacity: 0, duration: 0.7, ease: "power2.inOut", force3D: true }, 0.08)
          .to(leftDoor.current, { xPercent: -108, skewX: -6, scaleX: 0.78, opacity: 0.25, duration: 1.65, ease: "power3.inOut", force3D: true }, 0.22)
          .to(rightDoor.current, { xPercent: 108, skewX: 6, scaleX: 0.78, opacity: 0.25, duration: 1.65, ease: "power3.inOut", force3D: true }, 0.22)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.45);
      } else if (effectiveStyle === "book") {
        tl.to(sealRing.current, { scale: 1.6, opacity: 0, duration: 0.5, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { transformOrigin: "left center", rotateY: -112, xPercent: -8, opacity: 0, duration: 1.4, ease: "power3.inOut", force3D: true }, 0.1)
          .to(overlay.current, { opacity: 0, duration: 0.65, ease: "sine.inOut" }, 1.15);
      } else if (effectiveStyle === "scroll") {
        tl.to(sealRing.current, { scale: 1.5, opacity: 0, duration: 0.45, ease: "power2.out", force3D: true }, 0)
          .to(leftDoor.current, { y: -150, opacity: 0, duration: 1.15, ease: "power3.inOut", force3D: true }, 0.1)
          .to(rightDoor.current, { y: 150, opacity: 0, duration: 1.15, ease: "power3.inOut", force3D: true }, 0.1)
          .to(centerCard.current, { scaleY: 1.2, opacity: 0, duration: 1.0, ease: "power2.inOut", force3D: true }, 0.22)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.05);
      } else if (effectiveStyle === "ribbon") {
        tl.to(sealRing.current, { scale: 1.7, rotation: 35, opacity: 0, duration: 0.55, ease: "power2.out", force3D: true }, 0)
          .to(leftDoor.current, { xPercent: -115, opacity: 0, duration: 1.1, ease: "power3.inOut", force3D: true }, 0.16)
          .to(rightDoor.current, { xPercent: 115, opacity: 0, duration: 1.1, ease: "power3.inOut", force3D: true }, 0.16)
          .to(centerCard.current, { scale: 1.08, opacity: 0, duration: 0.85, ease: "power2.inOut", force3D: true }, 0.3)
          .to(overlay.current, { opacity: 0, duration: 0.65, ease: "sine.inOut" }, 1.0);
      } else if (effectiveStyle === "polaroid") {
        tl.to(centerCard.current, { rotation: 0, y: -45, scale: 1.14, opacity: 0, duration: 1.1, ease: "power3.inOut", force3D: true }, 0.05)
          .to(overlay.current, { opacity: 0, duration: 0.75, ease: "sine.inOut" }, 0.75);
      } else if (effectiveStyle === "prism") {
        tl.to(sealRing.current, { scale: 2.2, rotation: 24, opacity: 0, duration: 0.8, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { scale: 1.48, rotation: 10, opacity: 0, duration: 1.1, ease: "power3.inOut", force3D: true }, 0.08)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 0.85);
      } else if (effectiveStyle === "lantern") {
        tl.to(sealRing.current, { scale: 2.8, opacity: 1, duration: 0.75, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { y: -120, scale: 1.08, opacity: 0, duration: 1.15, ease: "power3.inOut", force3D: true }, 0.15)
          .to(overlay.current, { opacity: 0, duration: 0.75, ease: "sine.inOut" }, 0.9);
      } else if (effectiveStyle === "passport" || effectiveStyle === "calendar") {
        tl.to(centerCard.current, { transformOrigin: effectiveStyle === "passport" ? "left center" : "top center", rotateY: effectiveStyle === "passport" ? -110 : 0, rotateX: effectiveStyle === "calendar" ? 95 : 0, opacity: 0, duration: 1.25, ease: "power3.inOut", force3D: true }, 0.08)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 0.95);
      } else if (effectiveStyle === "ticket") {
        tl.to(leftDoor.current, { y: -70, rotation: -4, opacity: 0, duration: 0.95, ease: "power3.inOut", force3D: true }, 0.08)
          .to(rightDoor.current, { y: 95, rotation: 6, opacity: 0, duration: 0.95, ease: "power3.inOut", force3D: true }, 0.08)
          .to(sealRing.current, { opacity: 0, duration: 0.35 }, 0.05)
          .to(overlay.current, { opacity: 0, duration: 0.65, ease: "sine.inOut" }, 0.75);
      } else if (effectiveStyle === "vinyl") {
        tl.to(rightDoor.current, { x: 110, rotation: 220, opacity: 0, duration: 1.2, ease: "power3.inOut", force3D: true }, 0.05)
          .to(centerCard.current, { x: -60, opacity: 0, duration: 0.95, ease: "power2.inOut", force3D: true }, 0.18)
          .to(leftDoor.current, { opacity: 0, duration: 0.5 }, 0.2)
          .to(overlay.current, { opacity: 0, duration: 0.65, ease: "sine.inOut" }, 0.9);
      } else if (effectiveStyle === "window") {
        tl.to(centerCard.current, { scale: 0.92, opacity: 0, duration: 0.55, ease: "power2.in", force3D: true }, 0)
          .to(leftDoor.current, { rotateY: 95, xPercent: -45, opacity: 0.2, duration: 1.3, ease: "power3.inOut", force3D: true }, 0.2)
          .to(rightDoor.current, { rotateY: -95, xPercent: 45, opacity: 0.2, duration: 1.3, ease: "power3.inOut", force3D: true }, 0.2)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 1.1);
      } else if (effectiveStyle === "mirror" || effectiveStyle === "stamp" || effectiveStyle === "locket" || effectiveStyle === "fan" || effectiveStyle === "iris" || effectiveStyle === "neon") {
        tl.to(sealRing.current, { scale: 2.1, opacity: 0, duration: 0.75, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { scale: effectiveStyle === "iris" ? 1.55 : 1.16, y: effectiveStyle === "locket" ? -40 : 0, opacity: 0, duration: 1.0, ease: "power3.inOut", force3D: true }, 0.08)
          .to(overlay.current, { opacity: 0, duration: 0.7, ease: "sine.inOut" }, 0.8);
      } else if (effectiveStyle === "blossom") {
        tl.to(sealRing.current, { scale: 2.8, opacity: 0, duration: 0.95, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { scale: 1.24, opacity: 0, duration: 0.95, ease: "power2.out", force3D: true }, 0.1)
          .to(overlay.current, { opacity: 0, duration: 0.75, ease: "sine.inOut" }, 0.85);
      } else if (effectiveStyle === "fade") {
        tl.to(centerCard.current, { y: -18, scale: 1.04, opacity: 0, duration: 0.85, ease: "power2.inOut", force3D: true }, 0)
          .to(overlay.current, { opacity: 0, duration: 1.0, ease: "sine.inOut" }, 0.22);
      } else {
        // gatefold (default)
        tl.to(sealRing.current, { scale: 2.1, opacity: 0, duration: 0.85, ease: "power2.out", force3D: true }, 0)
          .to(centerCard.current, { scale: 1.08, opacity: 0, duration: 0.8, ease: "power2.inOut", force3D: true }, 0.12)
          .to(leftDoor.current, { xPercent: -104, rotateY: 14, opacity: 0.3, duration: 1.6, ease: "power3.inOut", force3D: true }, 0.38)
          .to(rightDoor.current, { xPercent: 104, rotateY: -14, opacity: 0.3, duration: 1.6, ease: "power3.inOut", force3D: true }, 0.38)
          .to(overlay.current, { opacity: 0, duration: 0.8, ease: "sine.inOut" }, 1.5);
      }
    } catch {
      if (active.current) finish();
    }
  }
  // Start audio inside the user gesture (browsers block autoplay otherwise).
  function onOpenedEarly() {
    window.dispatchEvent(new CustomEvent("invite:gesture"));
  }

  if (effectiveStyle === "scratch") {
    return (
      <ScratchGate
        template={template}
        kicker={kicker}
        names={names}
        photo={photo}
        button={button}
        guestLine={guestLine}
        skipLabel={skipLabel}
        onOpenedEarly={onOpenedEarly}
        onDone={finish}
      />
    );
  }

  const doorStyle: React.CSSProperties = {
    background:
      template.family === "curtains"
        ? "linear-gradient(180deg, rgba(250,246,240,0.88) 0%, rgba(243,231,211,0.92) 100%)"
        : `linear-gradient(180deg, color-mix(in oklab, ${e.body} 88%, var(--inv-surface)) 0%, ${e.body} 100%)`,
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
  };

  return (
    <div
      ref={overlay}
      role="dialog"
      aria-modal="true"
      aria-label={button}
      className={`${contained ? "absolute" : "fixed pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]"} inset-0 z-50 flex items-center justify-center overflow-hidden`}
      style={{ color: "var(--inv-ink)", perspective: "1800px" }}
    >
      {butterflies ? (
        <div ref={butterflyLayer} aria-hidden className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden">
          {["#E2BC72", "#F7D488", "#D9A441", "#F5B8C8", "#E2BC72", "#F7D488", "#D9A441", "#F5B8C8"].map((c, idx) => (
            <span
              key={idx}
              data-bfly=""
              className="absolute opacity-0"
              style={{ width: 26 + (idx % 3) * 6, height: 26 + (idx % 3) * 6 }}
            >
              <span style={{ display: "block", width: "100%", height: "100%", animation: `inv-wing-flap ${0.24 + (idx % 3) * 0.06}s ease-in-out infinite` }}>
                <ButterflyShape color={c} />
              </span>
            </span>
          ))}
        </div>
      ) : null}
      {/* Background atmospheric preview */}
      <div className="pointer-events-none absolute inset-0">
        {template.family === "curtains" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/templates/champagne-curtains/bg.jpg" alt="" className="h-full w-full object-cover" />
        ) : template.slug === "classic-floral" ? (
          <video className="h-full w-full object-cover opacity-75" src="/templates/planessential/classic-bg.mp4" autoPlay muted loop playsInline preload="auto" />
        ) : template.family === "marble" ? (
          <MarbleBg />
        ) : (
          <div className="h-full w-full" style={{ background: "var(--inv-bg)" }}>
            <ChanPatternBg opacity={0.07} />
          </div>
        )}
        {photo ? (
          <div className="absolute inset-0 opacity-35">
            <Photo src={photo} alt="" className="scale-105 object-[center_20%] blur-md" />
          </div>
        ) : null}
      </div>

      {/* BESPOKE OUTER COVER ARCHITECTURES — Each style has its own distinct physical layout & animation */}
      {EXTRA_STYLES.has(effectiveStyle) ? (
        <ExtraCover
          styleKind={effectiveStyle as ExtraOpenStyle}
          template={template}
          kicker={kicker}
          names={names}
          photo={photo}
          button={button}
          guestLine={guestLine}
          skipLabel={skipLabel}
          initials={initials}
          opening={opening}
          open={open}
          skip={() => { if (!active.current) onOpenedEarly(); finish(); }}
          leftDoor={leftDoor}
          rightDoor={rightDoor}
          centerCard={centerCard}
          sealRing={sealRing}
          btn={btn}
        />
      ) : effectiveStyle === "envelope" ? (
        /* 1. REAL 3D PHYSICAL WAX-SEALED LUXURY ENVELOPE */
        <div className="relative z-10 flex w-full max-w-[360px] flex-col items-center px-4" style={{ perspective: "1400px" }}>
          <p className="mb-3 text-xs font-medium tracking-widest uppercase opacity-80" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
          <div ref={rightDoor} className="relative aspect-[1.42/1] w-full will-change-transform" style={{ transformStyle: "preserve-3d" }}>
            {/* Envelope back paper */}
            <div
              className="absolute inset-0 rounded-xl shadow-[0_32px_70px_-16px_rgba(35,18,8,0.48)]"
              style={{
                background: "linear-gradient(160deg, #FBF6EC 0%, #EFE2CC 100%)",
                border: "1.5px solid color-mix(in oklab, var(--inv-accent) 70%, transparent)",
              }}
            />
            {/* Sliding Inner Invitation Card peeking inside pocket */}
            <div
              ref={centerCard}
              className="absolute inset-x-3 bottom-3 top-2 flex flex-col items-center justify-center rounded-lg px-4 py-3 text-center shadow-md will-change-transform"
              style={{
                background: "linear-gradient(180deg, #FFFFFF 0%, #FDF9F1 100%)",
                border: "1px solid color-mix(in oklab, var(--inv-accent) 55%, transparent)",
              }}
            >
              <span style={{ color: "var(--inv-accent)" }}><ChanFlower size={20} /></span>
              <h1 className="mt-1 text-lg leading-[1.6] sm:text-xl" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>
                {names}
              </h1>
              {guestLine ? (
                <p className="mt-1 max-w-full truncate text-xs font-medium opacity-80" style={{ color: "var(--inv-ink)" }}>
                  {guestLine}
                </p>
              ) : null}
            </div>
            {/* Left & Right folded inner envelope flaps */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-xl"
              style={{
                background: "linear-gradient(135deg, #F4E8D4 0%, #E7D5B9 100%)",
                clipPath: "polygon(0 0, 52% 52%, 0 100%)",
              }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-xl"
              style={{
                background: "linear-gradient(225deg, #F4E8D4 0%, #E7D5B9 100%)",
                clipPath: "polygon(100% 0, 48% 52%, 100% 100%)",
              }}
            />
            {/* Bottom V-pocket fold with gold trim & printed guest address */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex flex-col items-center justify-end rounded-xl pb-4"
              style={{
                background: "linear-gradient(180deg, #F7ECDA 0%, #ECDAC0 100%)",
                clipPath: "polygon(0 100%, 50% 44%, 100% 100%)",
                filter: "drop-shadow(0 -2px 6px rgba(60,35,12,0.12))",
              }}
            >
              {guestLine ? (
                <p className="max-w-[78%] truncate py-0.5 text-xs leading-[1.8] sm:text-[13px]" style={{ fontFamily: "var(--inv-display)", color: "#4A3420" }}>
                  {guestLine}
                </p>
              ) : null}
            </div>
            {/* 3D Top Triangular Flap (flips upward on open!) */}
            <div
              ref={leftDoor}
              onClick={open}
              className="absolute inset-x-0 top-0 h-[58%] origin-top cursor-pointer rounded-t-xl will-change-transform"
              style={{
                background: "linear-gradient(180deg, #FCF7EE 0%, #EBD7B8 100%)",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                filter: "drop-shadow(0 8px 16px rgba(45,25,10,0.22))",
                transformStyle: "preserve-3d",
              }}
            />
            {/* Tactile 3D Wax Seal right at the flap tip */}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              aria-label={button}
              className="group absolute left-1/2 top-[56%] z-20 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform duration-300 hover:scale-110 active:scale-95"
            >
              <div ref={sealRing} className="relative flex items-center justify-center">
                <span aria-hidden className="pointer-events-none absolute -inset-2 animate-ping rounded-full opacity-25" style={{ background: "var(--inv-accent)", animationDuration: "2.8s" }} />
                <WaxSeal size={76} color={e.seal} initials={initials} />
              </div>
            </button>
          </div>
          {/* Clean CTA below the physical envelope */}
          <div className="mt-7 flex flex-col items-center gap-2">
            <button
              type="button"
              disabled={opening}
              onClick={open}
              className="rounded-full px-8 py-2.5 text-sm font-medium shadow-lg transition-all duration-200 hover:scale-[1.03] active:scale-95"
              style={{
                background: "linear-gradient(135deg, var(--inv-primary), color-mix(in oklab, var(--inv-primary) 72%, var(--inv-accent)))",
                border: "1px solid color-mix(in oklab, var(--inv-accent) 65%, transparent)",
                color: "var(--inv-on-primary)",
                fontFamily: "var(--inv-body)",
              }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="text-xs underline underline-offset-4 opacity-70 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>
              {skipLabel}
            </button>
          </div>
        </div>
      ) : effectiveStyle === "book" ? (
        /* 2. ROYAL HARDCOVER WEDDING FOLIO BOOK (Turns open from left spine in 3D!) */
        <div className="relative z-10 mx-4 w-full max-w-[345px]" style={{ perspective: "2000px" }}>
          <div
            ref={centerCard}
            className="relative flex min-h-[470px] flex-col items-center justify-between overflow-hidden rounded-r-2xl rounded-l-md py-10 pl-11 pr-7 text-center will-change-transform"
            style={{
              background: "linear-gradient(145deg, color-mix(in oklab, var(--inv-primary) 88%, #1C120C) 0%, color-mix(in oklab, var(--inv-primary) 68%, #0E0906) 100%)",
              color: "#FCECC9",
              border: "1.5px solid rgba(235,199,124,0.55)",
              boxShadow: "10px 0 0 -2px #FAF3E5, 13px 0 0 -2px rgba(182,138,69,0.55), 16px 0 0 -2px #F4E9D4, 0 36px 80px -18px rgba(15,8,4,0.65)",
            }}
          >
            {/* Ribbed Leather & Gold Book Spine */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-7 border-r"
              style={{
                background: "linear-gradient(90deg, rgba(0,0,0,0.45) 0%, rgba(255,220,150,0.14) 55%, rgba(0,0,0,0.28) 100%)",
                borderColor: "rgba(235,199,124,0.55)",
              }}
            >
              <span className="absolute inset-x-0 top-14 h-0.5 bg-[#EBC77C]/60" />
              <span className="absolute inset-x-0 top-16 h-0.5 bg-[#EBC77C]/40" />
              <span className="absolute inset-x-0 bottom-14 h-0.5 bg-[#EBC77C]/60" />
              <span className="absolute inset-x-0 bottom-16 h-0.5 bg-[#EBC77C]/40" />
            </div>
            {/* Hanging Gold Satin Bookmark Ribbon */}
            <div
              aria-hidden
              className="pointer-events-none absolute right-7 top-0 h-14 w-3.5 shadow-md"
              style={{
                background: "linear-gradient(180deg, #E2BC72 0%, #B68A45 100%)",
                clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%)",
              }}
            />
            {/* Inner Gold Foil Book Frame */}
            <div aria-hidden className="pointer-events-none absolute inset-4 left-10 rounded-r-xl border border-[#EBC77C]/40" />

            <div className="relative z-10 flex flex-col items-center">
              <span className="text-[#EBC77C]"><ChanFlower size={26} /></span>
              <p className="mt-2 text-xs tracking-widest text-[#F3D79B]/90">{kicker}</p>
            </div>

            <div ref={sealRing} className="relative z-10 my-4 flex flex-col items-center">
              <h1 className="text-2xl leading-[1.7] text-[#FFF4DA] sm:text-[1.8rem]" style={{ fontFamily: "var(--inv-display)", textShadow: "0 2px 14px rgba(0,0,0,0.45)" }}>
                {names}
              </h1>
              <div className="mt-2 text-[#EBC77C]"><GoldDivider width={160} /></div>
              {guestLine ? (
                <p className="mt-4 max-w-[230px] truncate rounded-full border border-[#EBC77C]/45 bg-black/20 px-4 py-1 text-xs leading-[1.9] text-[#FCECC9]" style={{ fontFamily: "var(--inv-display)" }}>
                  {guestLine}
                </p>
              ) : null}
            </div>

            <div className="relative z-10 flex w-full flex-col items-center gap-2">
              <button
                ref={btn}
                type="button"
                disabled={opening}
                onClick={open}
                className="w-full max-w-[210px] rounded-full px-7 py-2.5 text-sm font-semibold text-[#2A1B0E] shadow-lg transition-transform duration-200 hover:scale-[1.03] active:scale-95"
                style={{ background: "linear-gradient(135deg, #F8E0A8 0%, #D9A441 100%)", fontFamily: "var(--inv-body)" }}
              >
                {button}
              </button>
              <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="text-xs text-[#EBC77C]/75 underline underline-offset-4 hover:text-[#FCECC9]">
                {skipLabel}
              </button>
            </div>
          </div>
          <div ref={leftDoor} className="hidden" />
          <div ref={rightDoor} className="hidden" />
        </div>
      ) : effectiveStyle === "curtains" ? (
        /* 3. GRAND STAGE SILK CURTAINS (No heavy box — floating golden typography over parted silk!) */
        <>
          <div
            ref={leftDoor}
            className="absolute inset-y-0 left-0 w-1/2 origin-left overflow-hidden will-change-transform shadow-[16px_0_48px_rgba(35,18,6,0.32)]"
            style={{
              background:
                "linear-gradient(90deg, #D5B88E 0%, #F4E6CE 18%, #DFC39A 38%, #FAF1E2 58%, #D8BC92 78%, #EFE0C6 100%)",
              borderRight: "2px solid rgba(212,167,85,0.75)",
            }}
          />
          <div
            ref={rightDoor}
            className="absolute inset-y-0 right-0 w-1/2 origin-right overflow-hidden will-change-transform shadow-[-16px_0_48px_rgba(35,18,6,0.32)]"
            style={{
              background:
                "linear-gradient(270deg, #D5B88E 0%, #F4E6CE 18%, #DFC39A 38%, #FAF1E2 58%, #D8BC92 78%, #EFE0C6 100%)",
              borderLeft: "2px solid rgba(212,167,85,0.75)",
            }}
          />
          <div ref={centerCard} className="relative z-10 mx-5 flex w-full max-w-[340px] flex-col items-center text-center will-change-transform">
            <span style={{ color: "#9C6B2F" }}><ChanFlower size={30} /></span>
            <p className="mt-2 text-xs font-semibold tracking-widest text-[#7A4A2E]">{kicker}</p>
            <div
              onClick={open}
              ref={sealRing}
              className="group relative my-5 flex h-28 w-28 cursor-pointer items-center justify-center rounded-full p-1.5 shadow-[0_14px_36px_rgba(90,50,20,0.3)] ring-2 ring-[#C9963B]/70"
              style={{ background: "rgba(255,252,245,0.9)" }}
            >
              {photo ? (
                <div className="h-full w-full overflow-hidden rounded-full">
                  {photo === "placeholder:curtains-cover" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/templates/champagne-curtains/cover.jpg" alt={names} className="h-full w-full object-cover object-[center_20%]" />
                  ) : (
                    <Photo src={photo} alt={names} label="" className="object-[center_20%]" />
                  )}
                </div>
              ) : (
                <WaxSeal size={84} color={e.seal} initials={initials} />
              )}
            </div>
            <h1 className="text-2xl leading-[1.7] text-[#4E2F1A] drop-shadow-[0_1px_0_rgba(255,255,255,0.85)] sm:text-3xl" style={{ fontFamily: "var(--inv-display)" }}>
              {names}
            </h1>
            {guestLine ? (
              <div className="relative mt-4 flex aspect-[4/1] w-full max-w-[260px] items-center justify-center px-7">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/templates/champagne-curtains/name-frame.png" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-contain drop-shadow-md" />
                <p className="relative z-10 max-w-full truncate py-1 text-xs leading-[1.9] text-[#364153] sm:text-[13px]" style={{ fontFamily: "var(--inv-display)" }}>
                  {guestLine}
                </p>
              </div>
            ) : null}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="mt-6 w-full max-w-[220px] rounded-full px-8 py-3 text-base font-medium text-white shadow-[0_14px_30px_-8px_rgba(122,74,46,0.52)] transition-transform duration-200 hover:scale-[1.03] active:scale-95"
              style={{ background: "linear-gradient(135deg, #8B572A 0%, #C6934B 100%)", fontFamily: "var(--inv-body)" }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2.5 text-xs text-[#6B4423] underline underline-offset-4 opacity-80 hover:opacity-100">
              {skipLabel}
            </button>
          </div>
        </>
      ) : effectiveStyle === "archgate" ? (
        /* 4. ROYAL KHMER PALACE ARCHWAY GATE (Twin palace doors + brass rings — no floating box!) */
        <>
          <div
            ref={leftDoor}
            className="absolute inset-y-0 left-0 w-1/2 origin-left overflow-hidden will-change-transform shadow-[14px_0_45px_rgba(20,10,4,0.4)]"
            style={{
              background: "linear-gradient(180deg, color-mix(in oklab, var(--inv-primary) 72%, #1E130B) 0%, color-mix(in oklab, var(--inv-primary) 54%, #120B06) 100%)",
              borderRight: "2px solid rgba(235,199,124,0.8)",
            }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-y-10 left-5 right-3 rounded-tl-[160px] border-2 border-r-0 border-[#EBC77C]/55" />
            <div aria-hidden className="pointer-events-none absolute right-3 top-1/2 h-14 w-14 -translate-y-1/2 rounded-full border-[3px] border-[#F6D68B] shadow-[0_0_16px_rgba(246,214,139,0.45)]" />
          </div>
          <div
            ref={rightDoor}
            className="absolute inset-y-0 right-0 w-1/2 origin-right overflow-hidden will-change-transform shadow-[-14px_0_45px_rgba(20,10,4,0.4)]"
            style={{
              background: "linear-gradient(180deg, color-mix(in oklab, var(--inv-primary) 72%, #1E130B) 0%, color-mix(in oklab, var(--inv-primary) 54%, #120B06) 100%)",
              borderLeft: "2px solid rgba(235,199,124,0.8)",
            }}
          >
            <div aria-hidden className="pointer-events-none absolute inset-y-10 left-3 right-5 rounded-tr-[160px] border-2 border-l-0 border-[#EBC77C]/55" />
            <div aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-14 w-14 -translate-y-1/2 rounded-full border-[3px] border-[#F6D68B] shadow-[0_0_16px_rgba(246,214,139,0.45)]" />
          </div>
          <div ref={centerCard} className="relative z-10 mx-4 flex w-full max-w-[330px] flex-col items-center justify-between py-12 text-center text-[#FFF3D4] will-change-transform">
            <div className="flex flex-col items-center">
              <span className="text-[#F6D68B]"><ChanFlower size={30} /></span>
              <p className="mt-2 text-xs tracking-widest text-[#F6D68B]/90">{kicker}</p>
              <h1 className="mt-2 text-2xl leading-[1.7] text-[#FFF5DD] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-3xl" style={{ fontFamily: "var(--inv-display)" }}>
                {names}
              </h1>
            </div>
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="group relative my-10 flex h-24 w-24 items-center justify-center rounded-full border-2 border-[#F6D68B] bg-black/35 text-xs font-semibold text-[#FFF4D6] shadow-[0_0_32px_rgba(246,214,139,0.4)] backdrop-blur-md transition-transform duration-300 hover:scale-110 active:scale-95"
              style={{ fontFamily: "var(--inv-body)" }}
            >
              <span ref={sealRing} className="pointer-events-none absolute -inset-2 rounded-full border border-[#F6D68B]/50" />
              {button}
            </button>
            <div className="flex flex-col items-center gap-2">
              {guestLine ? (
                <p className="max-w-[260px] truncate rounded-full border border-[#F6D68B]/45 bg-black/35 px-5 py-1.5 text-xs leading-[1.9] text-[#FFF3D4] backdrop-blur-sm" style={{ fontFamily: "var(--inv-display)" }}>
                  {guestLine}
                </p>
              ) : null}
              <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="text-xs text-[#F6D68B]/80 underline underline-offset-4 hover:text-white">
                {skipLabel}
              </button>
            </div>
          </div>
        </>
      ) : effectiveStyle === "scroll" ? (
        /* ROYAL KHMER PARCHMENT SCROLL (Top & bottom gold-capped wooden rollers unfurling) */
        <div className="relative z-10 mx-4 flex w-full max-w-[355px] flex-col items-center">
          {/* Top Carved Gold Roller */}
          <div
            ref={leftDoor}
            className="relative z-20 flex h-7 w-full items-center justify-between rounded-full px-1 shadow-lg will-change-transform"
            style={{ background: "linear-gradient(180deg, #6E4523 0%, #3F240F 100%)", border: "1px solid rgba(235,199,124,0.75)" }}
          >
            <span className="h-5 w-5 rounded-full shadow-inner" style={{ background: "radial-gradient(circle at 35% 35%, #FCE6A6, #A67428)" }} />
            <span className="h-1 flex-1 mx-2 rounded-full bg-[#EBC77C]/40" />
            <span className="h-5 w-5 rounded-full shadow-inner" style={{ background: "radial-gradient(circle at 35% 35%, #FCE6A6, #A67428)" }} />
          </div>
          {/* Antique Parchment Body */}
          <div
            ref={centerCard}
            className="relative -my-2 flex w-[90%] flex-col items-center px-6 py-10 text-center shadow-[0_24px_60px_-14px_rgba(40,22,8,0.45)] will-change-transform"
            style={{
              background: "linear-gradient(180deg, #F6E9D2 0%, #FFF8EC 50%, #F4E4C8 100%)",
              borderLeft: "2px solid rgba(182,138,69,0.55)",
              borderRight: "2px solid rgba(182,138,69,0.55)",
            }}
          >
            <span ref={sealRing} style={{ color: "#9C6B2F" }}><ChanFlower size={28} /></span>
            <p className="mt-2 text-xs font-medium tracking-widest text-[#7A4A2E]">{kicker}</p>
            <h1 className="mt-2 text-2xl leading-[1.7] text-[#4A2B13] sm:text-[1.75rem]" style={{ fontFamily: "var(--inv-display)" }}>
              {names}
            </h1>
            <div className="my-2 text-[#B68A45]"><KbachDivider width={170} /></div>
            {guestLine ? (
              <p className="mt-1 max-w-full truncate rounded-md border border-[#B68A45]/45 bg-[#FFFDF8] px-4 py-1 text-xs leading-[1.9] text-[#4A2B13]" style={{ fontFamily: "var(--inv-display)" }}>
                {guestLine}
              </p>
            ) : null}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="mt-5 w-full max-w-[205px] rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-transform duration-200 hover:scale-[1.03] active:scale-95"
              style={{ background: "linear-gradient(135deg, #7A4A2E 0%, #B68A45 100%)", fontFamily: "var(--inv-body)" }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2 text-xs text-[#7A4A2E]/75 underline underline-offset-4 hover:opacity-100">
              {skipLabel}
            </button>
          </div>
          {/* Bottom Carved Gold Roller */}
          <div
            ref={rightDoor}
            className="relative z-20 flex h-7 w-full items-center justify-between rounded-full px-1 shadow-lg will-change-transform"
            style={{ background: "linear-gradient(180deg, #6E4523 0%, #3F240F 100%)", border: "1px solid rgba(235,199,124,0.75)" }}
          >
            <span className="h-5 w-5 rounded-full shadow-inner" style={{ background: "radial-gradient(circle at 35% 35%, #FCE6A6, #A67428)" }} />
            <span className="h-1 flex-1 mx-2 rounded-full bg-[#EBC77C]/40" />
            <span className="h-5 w-5 rounded-full shadow-inner" style={{ background: "radial-gradient(circle at 35% 35%, #FCE6A6, #A67428)" }} />
          </div>
        </div>
      ) : effectiveStyle === "ribbon" ? (
        /* LUXURY SILK RIBBON & BOW GIFT BOX */
        <>
          <div ref={leftDoor} aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-1/2 will-change-transform" style={{ background: "linear-gradient(180deg, #FAF4EA 0%, #EFE2CD 100%)" }}>
            <div className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 shadow-md" style={{ background: "linear-gradient(180deg, #EED089 0%, #C6934B 52%, #EED089 100%)" }} />
          </div>
          <div ref={rightDoor} aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-1/2 will-change-transform" style={{ background: "linear-gradient(180deg, #FAF4EA 0%, #EFE2CD 100%)" }}>
            <div className="absolute inset-x-0 top-1/2 h-9 -translate-y-1/2 shadow-md" style={{ background: "linear-gradient(180deg, #EED089 0%, #C6934B 52%, #EED089 100%)" }} />
          </div>
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-9 -translate-x-1/2 shadow-md" style={{ background: "linear-gradient(90deg, #EED089 0%, #C6934B 52%, #EED089 100%)" }} />
          <div ref={centerCard} className="relative z-10 mx-4 flex w-full max-w-[330px] flex-col items-center text-center will-change-transform">
            <div className="rounded-2xl border border-[#C6934B]/60 bg-white/92 px-7 py-7 shadow-[0_28px_65px_-16px_rgba(40,22,8,0.38)] backdrop-blur-md">
              <div ref={sealRing} onClick={open} className="mx-auto mb-3 flex h-16 w-16 cursor-pointer items-center justify-center rounded-full shadow-lg transition-transform hover:scale-110" style={{ background: "linear-gradient(135deg, #F6DC97 0%, #B68A45 100%)" }}>
                <WaxSeal size={58} color={e.seal} initials={initials} />
              </div>
              <p className="text-xs font-medium tracking-wider" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
              <h1 className="mt-1.5 text-2xl leading-[1.65]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>{names}</h1>
              {guestLine ? (
                <p className="mt-2.5 max-w-full truncate rounded-full border border-[#C6934B]/40 bg-[#FAF4EA] px-4 py-1 text-xs leading-[1.9]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-ink)" }}>
                  {guestLine}
                </p>
              ) : null}
              <button
                ref={btn}
                type="button"
                disabled={opening}
                onClick={open}
                className="mt-5 w-full rounded-full px-7 py-2.5 text-sm font-medium text-white shadow-md transition-transform hover:scale-[1.03] active:scale-95"
                style={{ background: "linear-gradient(135deg, var(--inv-primary), #C6934B)", fontFamily: "var(--inv-body)" }}
              >
                {button}
              </button>
              <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2 block w-full text-xs underline underline-offset-4 opacity-70 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>
                {skipLabel}
              </button>
            </div>
          </div>
        </>
      ) : effectiveStyle === "polaroid" ? (
        /* FLOATING VINTAGE POLAROID / KEEPSAKE PHOTO FRAME */
        <div className="relative z-10 mx-4 flex w-full max-w-[335px] flex-col items-center">
          <div
            ref={centerCard}
            className="relative w-full -rotate-2 rounded-lg bg-[#FFFDF9] p-4 pb-7 text-center shadow-[0_32px_75px_-16px_rgba(20,12,6,0.52)] ring-1 ring-black/10 will-change-transform"
          >
            {/* Tiny Gold Pin Seal at top */}
            <div ref={sealRing} className="mx-auto -mt-7 mb-2 flex h-10 w-10 items-center justify-center rounded-full shadow-md" style={{ background: "linear-gradient(135deg, #F6DC97, #B68A45)" }}>
              <span className="text-xs font-bold text-[#3B2310]">{initials || "✦"}</span>
            </div>
            {/* Square Keepsake Portrait */}
            <div onClick={open} className="relative aspect-[4/4.2] w-full cursor-pointer overflow-hidden rounded-sm bg-[#EFE8DC] shadow-inner">
              {photo === "placeholder:curtains-cover" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/templates/champagne-curtains/cover.jpg" alt={names} className="h-full w-full object-cover object-[center_20%]" />
              ) : photo ? (
                <Photo src={photo} alt={names} label="" className="object-[center_20%]" />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center" style={{ background: "var(--inv-bg)" }}>
                  <ChanFlower size={46} />
                </div>
              )}
            </div>
            {/* Handwritten-feel Caption Area */}
            <p className="mt-4 text-[11px] font-medium tracking-widest uppercase text-[#8A7560]">{kicker}</p>
            <h1 className="mt-1 text-2xl leading-[1.6]" style={{ fontFamily: "var(--inv-display)", color: "#2D221A" }}>{names}</h1>
            {guestLine ? (
              <p className="mt-1 max-w-full truncate text-xs leading-[1.9] text-[#6B5744]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p>
            ) : null}
            <div className="mt-4 flex flex-col items-center gap-1.5">
              <button
                ref={btn}
                type="button"
                disabled={opening}
                onClick={open}
                className="w-full max-w-[200px] rounded-full px-7 py-2.5 text-sm font-medium text-white shadow-md transition-transform hover:scale-[1.03] active:scale-95"
                style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}
              >
                {button}
              </button>
              <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="text-xs text-[#8A7560] underline underline-offset-4 hover:text-[#2D221A]">
                {skipLabel}
              </button>
            </div>
          </div>
          <div ref={leftDoor} className="hidden" />
          <div ref={rightDoor} className="hidden" />
        </div>
      ) : effectiveStyle === "prism" ? (
        /* DIAMOND CRYSTAL PRISM 3D COVER */
        <div className="relative z-10 mx-4 flex flex-col items-center justify-center">
          <div ref={sealRing} aria-hidden className="pointer-events-none absolute h-[340px] w-[340px] max-w-[88vw] max-h-[88vw] rotate-45 rounded-3xl border border-[#F6D68B]/45 shadow-[0_0_50px_rgba(246,214,139,0.28)]" />
          <div
            ref={centerCard}
            className="relative flex min-h-[430px] w-[335px] max-w-[88vw] flex-col items-center justify-center px-8 py-12 text-center backdrop-blur-xl will-change-transform"
            style={{
              background: "linear-gradient(155deg, rgba(255,252,246,0.92) 0%, rgba(247,237,220,0.88) 100%)",
              clipPath: "polygon(50% 0%, 96% 18%, 96% 82%, 50% 100%, 4% 82%, 4% 18%)",
              boxShadow: "0 30px 70px rgba(30,15,5,0.45)",
            }}
          >
            <span style={{ color: "var(--inv-accent)" }}><ChanFlower size={26} /></span>
            <p className="mt-2 text-[11px] font-semibold tracking-widest uppercase" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
            <h1 className="mt-2 text-2xl leading-[1.65]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>{names}</h1>
            <div className="my-2" style={{ color: "var(--inv-accent)" }}><GoldDivider width={140} /></div>
            {guestLine ? (
              <p className="mt-1 max-w-[220px] truncate py-0.5 text-xs leading-[1.9]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-ink)" }}>{guestLine}</p>
            ) : null}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="mt-5 rounded-full px-8 py-2.5 text-sm font-medium text-white shadow-lg transition-transform hover:scale-[1.04] active:scale-95"
              style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2 text-xs underline underline-offset-4 opacity-70 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>
              {skipLabel}
            </button>
          </div>
          <div ref={leftDoor} className="hidden" />
          <div ref={rightDoor} className="hidden" />
        </div>
      ) : effectiveStyle === "blossom" ? (
        /* 5. LUMINOUS ORBITAL HALO MEDALLION (Full-bleed circular ring — no rectangular card!) */
        <div className="relative z-10 mx-4 flex flex-col items-center text-center">
          <div
            ref={centerCard}
            className="relative flex h-[340px] w-[340px] max-w-[88vw] max-h-[88vw] flex-col items-center justify-center rounded-full px-8 text-center backdrop-blur-xl will-change-transform"
            style={{
              background: "radial-gradient(circle, color-mix(in oklab, var(--inv-surface) 94%, white) 0%, color-mix(in oklab, var(--inv-surface) 82%, transparent) 100%)",
              border: "1.5px solid color-mix(in oklab, var(--inv-accent) 75%, transparent)",
              boxShadow: "0 0 0 10px color-mix(in oklab, var(--inv-accent) 14%, transparent), 0 0 55px color-mix(in oklab, var(--inv-accent) 32%, transparent)",
            }}
          >
            <span ref={sealRing} aria-hidden className="pointer-events-none absolute -inset-4 rounded-full border border-dashed opacity-55" style={{ borderColor: "var(--inv-accent)" }} />
            <span style={{ color: "var(--inv-accent)" }}><ChanFlower size={26} /></span>
            <p className="mt-1.5 text-[11px] font-medium tracking-wider" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
            <h1 className="mt-2 text-2xl leading-[1.6] sm:text-[1.7rem]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>
              {names}
            </h1>
            {guestLine ? (
              <p className="mt-2 max-w-[230px] truncate py-0.5 text-xs leading-[1.8]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-ink)" }}>
                {guestLine}
              </p>
            ) : null}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="mt-4 rounded-full px-7 py-2.5 text-sm font-medium shadow-md transition-transform duration-200 hover:scale-[1.04] active:scale-95"
              style={{
                background: "linear-gradient(135deg, var(--inv-primary), color-mix(in oklab, var(--inv-primary) 70%, var(--inv-accent)))",
                color: "var(--inv-on-primary)",
                fontFamily: "var(--inv-body)",
              }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2 text-[11px] underline underline-offset-4 opacity-70 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>
              {skipLabel}
            </button>
          </div>
          <div ref={leftDoor} className="hidden" />
          <div ref={rightDoor} className="hidden" />
        </div>
      ) : effectiveStyle === "fade" ? (
        /* 6. CINEMATIC EDITORIAL FULL-BLEED MAGAZINE POSTER (No box, full photo + bottom editorial typography) */
        <div className="relative z-10 flex h-full w-full flex-col justify-end overflow-hidden">
          {photo ? (
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {photo === "placeholder:curtains-cover" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/templates/champagne-curtains/cover.jpg" alt="" className="h-full w-full object-cover object-[center_20%]" />
              ) : (
                <Photo src={photo} alt="" className="h-full w-full object-cover object-[center_20%]" />
              )}
            </div>
          ) : null}
          <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/15" />
          <div ref={centerCard} className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-6 pb-14 text-center text-white will-change-transform">
            <p className="text-xs tracking-[0.2em] uppercase text-white/80">{kicker}</p>
            <h1 className="mt-2 text-3xl leading-[1.6] text-white sm:text-4xl" style={{ fontFamily: "var(--inv-display)" }}>
              {names}
            </h1>
            {guestLine ? (
              <p className="mt-3 max-w-full truncate rounded-full border border-white/30 bg-white/10 px-5 py-1 text-xs leading-[1.9] text-white backdrop-blur-md" style={{ fontFamily: "var(--inv-display)" }}>
                {guestLine}
              </p>
            ) : null}
            <button
              ref={btn}
              type="button"
              disabled={opening}
              onClick={open}
              className="mt-6 w-full max-w-[230px] rounded-full border border-white/50 bg-white/20 px-8 py-3 text-sm font-medium text-white backdrop-blur-md transition-all duration-200 hover:bg-white/30 active:scale-95"
              style={{ fontFamily: "var(--inv-body)" }}
            >
              {button}
            </button>
            <button type="button" onClick={() => { if (!active.current) onOpenedEarly(); finish(); }} className="mt-2.5 text-xs text-white/75 underline underline-offset-4 hover:text-white">
              {skipLabel}
            </button>
          </div>
          <div ref={leftDoor} className="hidden" />
          <div ref={rightDoor} className="hidden" />
        </div>
      ) : (
        /* 7. CLASSIC 3D GATEFOLD DOORS + ORNATE KHMER KBACH CARD */
        <>
          <div
            ref={leftDoor}
            className="absolute inset-y-0 left-0 w-1/2 origin-left overflow-hidden will-change-transform shadow-[12px_0_40px_rgba(40,22,8,0.18)]"
            style={{
              ...doorStyle,
              borderRight: "1px solid color-mix(in oklab, var(--inv-accent) 55%, transparent)",
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-3 right-2 rounded-l-2xl border border-r-0"
              style={{ borderColor: "color-mix(in oklab, var(--inv-accent) 35%, transparent)" }}
            />
          </div>
          <div
            ref={rightDoor}
            className="absolute inset-y-0 right-0 w-1/2 origin-right overflow-hidden will-change-transform shadow-[-12px_0_40px_rgba(40,22,8,0.18)]"
            style={{
              ...doorStyle,
              borderLeft: "1px solid color-mix(in oklab, var(--inv-accent) 55%, transparent)",
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-3 left-2 rounded-r-2xl border border-l-0"
              style={{ borderColor: "color-mix(in oklab, var(--inv-accent) 35%, transparent)" }}
            />
          </div>
          <div
            ref={centerCard}
            className="relative z-10 mx-4 flex w-full max-w-[370px] flex-col items-center overflow-hidden rounded-2xl px-7 py-9 text-center backdrop-blur-xl sm:px-9 sm:py-10"
            style={{
              background:
                template.family === "curtains"
                  ? "linear-gradient(180deg, rgba(255,253,249,0.94) 0%, rgba(250,242,229,0.92) 100%)"
                  : "color-mix(in oklab, var(--inv-surface) 92%, transparent)",
              border: "1.5px solid color-mix(in oklab, var(--inv-accent) 75%, transparent)",
              boxShadow:
                "inset 0 0 0 6px color-mix(in oklab, var(--inv-surface) 75%, transparent), inset 0 0 0 7.5px color-mix(in oklab, var(--inv-accent) 45%, transparent), 0 32px 80px -20px rgba(40,22,8,0.42)",
            }}
          >
            <div aria-hidden className="pointer-events-none" style={{ color: "var(--inv-accent)" }}>
              {template.family === "marble" ? (
                <>
                  <GoldCorner size={54} style={{ position: "absolute", left: 6, top: 6 }} />
                  <GoldCorner size={54} style={{ position: "absolute", right: 6, top: 6, transform: "scaleX(-1)" }} />
                  <GoldCorner size={54} style={{ position: "absolute", left: 6, bottom: 6, transform: "scaleY(-1)" }} />
                  <GoldCorner size={54} style={{ position: "absolute", right: 6, bottom: 6, transform: "scale(-1,-1)" }} />
                </>
              ) : (
                <KbachFrame inset={8} size={62} className="opacity-80" />
              )}
            </div>
            <div className="relative z-10 flex flex-col items-center">
              <span style={{ color: "var(--inv-accent)" }}><ChanFlower size={26} /></span>
              <p className="mt-2 text-xs font-medium tracking-wide sm:text-sm" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
            </div>
            <div onClick={open} className="group relative z-10 my-5 flex h-28 w-28 cursor-pointer items-center justify-center">
              <div ref={sealRing} aria-hidden className="absolute inset-0 rounded-full border-2 opacity-65 transition-transform duration-500 group-hover:scale-110" style={{ borderColor: "var(--inv-accent)" }} />
              <div aria-hidden className="absolute inset-1.5 animate-ping rounded-full opacity-15" style={{ background: "var(--inv-accent)", animationDuration: "3s" }} />
              {template.slug === "classic-floral" ? (
                <div className="relative flex h-28 w-28 items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/templates/planessential/monogram-frame.svg" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
                  <span className="relative text-xl font-semibold" style={{ fontFamily: "var(--inv-latin)", color: "var(--inv-primary)" }}>{initials || "✦"}</span>
                </div>
              ) : photo ? (
                <div className="relative h-24 w-24 overflow-hidden rounded-full shadow-md ring-2 ring-offset-2" style={{ ["--tw-ring-color" as string]: "var(--inv-accent)" }}>
                  {photo === "placeholder:curtains-cover" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/templates/champagne-curtains/cover.jpg" alt={names} className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-105" />
                  ) : (
                    <Photo src={photo} alt={names} label="" className="object-[center_20%] transition-transform duration-500 group-hover:scale-105" />
                  )}
                </div>
              ) : (
                <WaxSeal size={82} color={e.seal} initials={initials} />
              )}
            </div>
            <h1 className="relative z-10 text-2xl leading-[1.65] sm:text-[1.75rem]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>
              {names}
            </h1>
            <div className="relative z-10 mt-1.5 flex justify-center" style={{ color: "var(--inv-accent)" }}>
              {template.family === "marble" ? (
                <GoldDivider width={190} />
              ) : template.family === "curtains" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/templates/champagne-curtains/divider.png" alt="" className="h-auto w-[160px] select-none object-contain" />
              ) : (
                <KbachDivider width={180} />
              )}
            </div>
            {guestLine ? (
              template.family === "curtains" ? (
                <div className="relative z-10 mt-4 flex aspect-[4/1] w-full max-w-[250px] items-center justify-center px-7">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/templates/champagne-curtains/name-frame.png" alt="" aria-hidden className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
                  <p className="relative z-10 max-w-full truncate py-1 text-xs leading-[1.9] text-[#364153] sm:text-[13px]" style={{ fontFamily: "var(--inv-display)" }}>
                    {guestLine}
                  </p>
                </div>
              ) : (
                <div
                  className="relative z-10 mt-4 rounded-lg px-5 py-1.5 text-xs font-medium"
                  style={{
                    background: "color-mix(in oklab, var(--inv-accent) 12%, transparent)",
                    border: "1px solid color-mix(in oklab, var(--inv-accent) 45%, transparent)",
                    color: "var(--inv-ink)",
                  }}
                >
                  {guestLine}
                </div>
              )
            ) : null}
            <div className="relative z-10 mt-6 flex w-full flex-col items-center gap-2.5">
              <button
                ref={btn}
                type="button"
                disabled={opening}
                onClick={open}
                className="w-full max-w-[220px] rounded-full px-8 py-3 text-base font-medium shadow-[0_14px_30px_-8px_rgba(122,74,46,0.48)] transition-all duration-200 hover:scale-[1.03] active:scale-95 disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, var(--inv-primary), color-mix(in oklab, var(--inv-primary) 70%, var(--inv-accent)))",
                  border: "1px solid color-mix(in oklab, var(--inv-accent) 65%, transparent)",
                  color: "var(--inv-on-primary)",
                  fontFamily: "var(--inv-body)",
                }}
              >
                {button}
              </button>
              <button
                type="button"
                onClick={() => { if (!active.current) onOpenedEarly(); finish(); }}
                className="text-xs underline underline-offset-4 opacity-75 transition-opacity hover:opacity-100"
                style={{ color: "var(--inv-muted)" }}
              >
                {skipLabel}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
