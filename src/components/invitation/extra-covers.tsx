"use client";

import type { RefObject } from "react";
import type { TemplateDef } from "@/features/templates/registry";
import { ChanFlower, GoldDivider } from "./ornaments";
import { Photo } from "./photo";

export type ExtraOpenStyle =
  | "lantern"
  | "passport"
  | "ticket"
  | "vinyl"
  | "window"
  | "mirror"
  | "stamp"
  | "locket"
  | "fan"
  | "iris"
  | "calendar"
  | "neon";

export type ExtraCoverProps = {
  styleKind: ExtraOpenStyle;
  template: TemplateDef;
  kicker: string;
  names: string;
  photo: string;
  button: string;
  guestLine?: string;
  skipLabel: string;
  initials?: string;
  opening: boolean;
  open: () => void;
  skip: () => void;
  leftDoor: RefObject<HTMLDivElement | null>;
  rightDoor: RefObject<HTMLDivElement | null>;
  centerCard: RefObject<HTMLDivElement | null>;
  sealRing: RefObject<HTMLDivElement | null>;
  btn: RefObject<HTMLButtonElement | null>;
};

function CoverPhoto({ photo, names, className = "" }: { photo: string; names: string; className?: string }) {
  if (photo === "placeholder:curtains-cover") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/templates/champagne-curtains/cover.jpg" alt={names} className={`h-full w-full object-cover object-[center_20%] ${className}`} />;
  }
  if (photo) {
    return <Photo src={photo} alt={names} label="" className={`object-[center_20%] ${className}`} />;
  }
  return (
    <div className="flex h-full w-full items-center justify-center" style={{ background: "var(--inv-bg)" }}>
      <ChanFlower size={38} />
    </div>
  );
}

export function ExtraCover(p: ExtraCoverProps) {
  const { styleKind, kicker, names, photo, button, guestLine, skipLabel, initials, opening, open, skip, leftDoor, rightDoor, centerCard, sealRing, btn } = p;

  /* 1. TAP-TO-LIGHT GLOWING SKY LANTERN */
  if (styleKind === "lantern") {
    return (
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#0A0F24] via-[#131C3A] to-[#1E162B] px-5 text-center text-[#FFF3D1]">
        <div ref={sealRing} aria-hidden className="pointer-events-none absolute h-72 w-72 rounded-full opacity-55 blur-3xl" style={{ background: "radial-gradient(circle, #FFB84D 0%, transparent 70%)" }} />
        <div ref={centerCard} className="relative z-10 flex w-full max-w-[330px] flex-col items-center will-change-transform">
          {/* Glowing Sky Lantern SVG */}
          <button
            type="button"
            onClick={open}
            disabled={opening}
            className="group relative mb-5 flex h-36 w-28 cursor-pointer flex-col items-center justify-center transition-transform duration-300 hover:scale-105"
          >
            <svg viewBox="-36 -48 72 96" className="h-full w-full drop-shadow-[0_0_24px_rgba(255,184,77,0.75)]">
              <path d="M-24 -30 C -32 -8, -28 18, -16 32 L 16 32 C 28 18, 32 -8, 24 -30 C 12 -42, -12 -42, -24 -30 Z" fill="url(#lnt-g)" stroke="#FFE299" strokeWidth="1.5" />
              <ellipse cx="0" cy="14" rx="11" ry="14" fill="#FFF9DC" opacity="0.9" />
              <rect x="-15" y="31" width="30" height="4" rx="2" fill="#8C5319" />
              <defs>
                <linearGradient id="lnt-g" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#FF9B3D" />
                  <stop offset="55%" stopColor="#FFD27D" />
                  <stop offset="100%" stopColor="#FFEFA8" />
                </linearGradient>
              </defs>
            </svg>
          </button>
          <p className="text-xs tracking-widest text-[#FFD68A]/85">{kicker}</p>
          <h1 className="mt-2 text-2xl leading-[1.7] text-[#FFF6DC] sm:text-3xl" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
          {guestLine ? <p className="mt-2 max-w-[260px] truncate rounded-full border border-[#FFD27D]/40 bg-white/10 px-4 py-1 text-xs leading-[1.9] text-[#FFEAB6]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-6 w-full max-w-[220px] rounded-full px-8 py-3 text-sm font-semibold text-[#231407] shadow-[0_0_28px_rgba(255,190,85,0.55)] transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #FFE49E, #F49E32)", fontFamily: "var(--inv-body)" }}>
            {button}
          </button>
          <button type="button" onClick={skip} className="mt-2.5 text-xs text-[#FFD68A]/70 underline underline-offset-4 hover:text-white">{skipLabel}</button>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 2. DESTINATION WEDDING PASSPORT */
  if (styleKind === "passport") {
    return (
      <div className="relative z-10 mx-4 w-full max-w-[335px]" style={{ perspective: "1800px" }}>
        <div
          ref={centerCard}
          className="relative flex min-h-[465px] flex-col items-center justify-between overflow-hidden rounded-r-2xl rounded-l-md px-7 py-9 text-center text-[#F2D58A] shadow-[0_34px_80px_-16px_rgba(5,12,35,0.72)] will-change-transform"
          style={{ background: "linear-gradient(155deg, #102447 0%, #09152B 100%)", border: "1.5px solid rgba(242,213,138,0.55)" }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-3 rounded-r-xl rounded-l-sm border border-[#F2D58A]/35" />
          <div className="relative z-10">
            <p className="text-[10px] font-bold tracking-[0.35em] text-[#F2D58A]/80">PASSPORT · INVITATION</p>
            <p className="mt-1.5 text-xs text-[#FFF1CC]/90">{kicker}</p>
          </div>
          <div ref={sealRing} onClick={open} className="relative z-10 my-3 flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 border-[#F2D58A]/75 bg-[#163160]/60 shadow-[0_0_24px_rgba(242,213,138,0.25)] transition-transform hover:scale-105">
            <span className="text-2xl font-semibold tracking-widest text-[#FCE7A8]" style={{ fontFamily: "var(--inv-latin)" }}>{initials || "✦"}</span>
          </div>
          <div className="relative z-10 w-full">
            <h1 className="text-2xl leading-[1.7] text-[#FFF5D6]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            <div className="my-2 flex justify-center text-[#F2D58A]"><GoldDivider width={140} /></div>
            {guestLine ? <p className="mx-auto mt-2 max-w-[230px] truncate rounded border border-[#F2D58A]/35 bg-black/20 px-3 py-1 text-xs leading-[1.9] text-[#FCE7A8]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          </div>
          <div className="relative z-10 mt-4 flex w-full flex-col items-center gap-2">
            <button ref={btn} type="button" disabled={opening} onClick={open} className="w-full max-w-[210px] rounded-full px-7 py-2.5 text-sm font-semibold text-[#0B1730] shadow-lg transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #FCE7A8, #D4A446)", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="text-xs text-[#F2D58A]/75 underline underline-offset-4 hover:text-white">{skipLabel}</button>
          </div>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 3. LUXURY VIP GOLDEN TICKET (Tears apart cleanly at perforation!) */
  if (styleKind === "ticket") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[355px] flex-col items-center">
        <div ref={centerCard} className="relative w-full will-change-transform">
          {/* Top Ticket Main Body */}
          <div
            ref={leftDoor}
            className="relative rounded-t-2xl border border-b-0 px-6 pb-7 pt-8 text-center shadow-xl will-change-transform"
            style={{ background: "linear-gradient(160deg, #FFFDF7 0%, #F7EAD2 100%)", borderColor: "rgba(182,138,69,0.7)" }}
          >
            <span className="inline-block rounded-full border border-[#B68A45]/50 bg-[#B68A45]/10 px-3 py-0.5 text-[10px] font-bold tracking-[0.25em] text-[#7A4A2E]">VIP ADMISSION</span>
            <p className="mt-2.5 text-xs font-medium text-[#7A4A2E]">{kicker}</p>
            <h1 className="mt-1.5 text-2xl leading-[1.65] text-[#3B2310]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            {guestLine ? <p className="mt-2 max-w-full truncate text-xs leading-[1.9] text-[#5C3D22]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          </div>
          {/* Perforated Tear Seam */}
          <div ref={sealRing} className="relative flex items-center justify-between bg-[#F7EAD2] px-2">
            <span className="-ml-4 h-6 w-6 rounded-full bg-black/25" />
            <span className="h-0 flex-1 border-t-2 border-dashed border-[#B68A45]/60" />
            <span className="-mr-4 h-6 w-6 rounded-full bg-black/25" />
          </div>
          {/* Bottom Tear-Off Stub */}
          <div
            ref={rightDoor}
            className="relative flex flex-col items-center rounded-b-2xl border border-t-0 px-6 pb-7 pt-5 text-center shadow-xl will-change-transform"
            style={{ background: "linear-gradient(180deg, #F5E6CA 0%, #EBD4AE 100%)", borderColor: "rgba(182,138,69,0.7)" }}
          >
            <button ref={btn} type="button" disabled={opening} onClick={open} className="w-full max-w-[215px] rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #7A4A2E, #C6934B)", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="mt-2 text-xs text-[#6B4423] underline underline-offset-4 opacity-80 hover:opacity-100">{skipLabel}</button>
          </div>
        </div>
      </div>
    );
  }

  /* 4. VINTAGE VINYL RECORD SLEEVE */
  if (styleKind === "vinyl") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[350px] flex-col items-center">
        <div className="relative flex w-full items-center justify-center">
          {/* Peeking Spinning Vinyl Disc behind sleeve */}
          <div
            ref={rightDoor}
            onClick={open}
            className="absolute right-0 flex h-56 w-56 cursor-pointer items-center justify-center rounded-full shadow-2xl will-change-transform"
            style={{ background: "repeating-radial-gradient(circle, #141414 0px, #141414 3px, #242424 4px, #141414 5px)" }}
          >
            <div ref={sealRing} className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#EBC77C] text-xs font-bold text-[#2A1B0E]" style={{ background: "linear-gradient(135deg, #FCE6A6, #C6934B)" }}>
              {initials || "♪"}
            </div>
          </div>
          {/* Square Album Sleeve */}
          <div
            ref={centerCard}
            className="relative z-10 mr-14 flex aspect-square w-[265px] flex-col items-center justify-between overflow-hidden rounded-xl border border-[#EBC77C]/60 bg-[#1B1715] p-5 text-center text-[#FFF4DC] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.65)] will-change-transform"
          >
            <p className="text-[10px] tracking-[0.25em] uppercase text-[#EBC77C]">{kicker}</p>
            <div className="h-24 w-24 overflow-hidden rounded-lg ring-1 ring-[#EBC77C]/60"><CoverPhoto photo={photo} names={names} /></div>
            <div>
              <h1 className="text-lg leading-[1.6] text-white" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
              {guestLine ? <p className="mt-0.5 max-w-[215px] truncate text-[11px] leading-[1.8] text-[#EBC77C]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
            </div>
          </div>
        </div>
        <div ref={leftDoor} className="mt-7 flex flex-col items-center gap-2">
          <button ref={btn} type="button" disabled={opening} onClick={open} className="rounded-full px-8 py-2.5 text-sm font-semibold text-[#1B1715] shadow-lg transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #FCE6A6, #D4A446)", fontFamily: "var(--inv-body)" }}>
            {button}
          </button>
          <button type="button" onClick={skip} className="text-xs underline underline-offset-4 opacity-75 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>{skipLabel}</button>
        </div>
      </div>
    );
  }

  /* 5. FRENCH / PALACE ARCHED WINDOW SHUTTERS */
  if (styleKind === "window") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[350px] flex-col items-center" style={{ perspective: "1600px" }}>
        <div className="relative flex h-[455px] w-full flex-col items-center justify-end overflow-hidden rounded-t-[175px] rounded-b-2xl border-2 border-[#D4A446]/70 shadow-[0_32px_75px_-16px_rgba(30,18,8,0.5)]">
          {/* Glowing portrait visible behind shutters */}
          <div className="absolute inset-0"><CoverPhoto photo={photo} names={names} /></div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/20" />
          {/* Left & Right Louvered Shutters */}
          <div ref={leftDoor} className="absolute inset-y-0 left-0 w-1/2 origin-left border-r border-[#C6934B]/60 will-change-transform" style={{ background: "repeating-linear-gradient(180deg, #FAF4EA 0px, #FAF4EA 14px, #E6D7BE 15px, #E6D7BE 17px)" }} />
          <div ref={rightDoor} className="absolute inset-y-0 right-0 w-1/2 origin-right border-l border-[#C6934B]/60 will-change-transform" style={{ background: "repeating-linear-gradient(180deg, #FAF4EA 0px, #FAF4EA 14px, #E6D7BE 15px, #E6D7BE 17px)" }} />
          {/* Center Plaque over Shutters */}
          <div ref={centerCard} className="relative z-10 m-auto flex w-[84%] flex-col items-center rounded-2xl border border-[#C6934B]/60 bg-white/92 px-5 py-6 text-center shadow-lg backdrop-blur-md will-change-transform">
            <span ref={sealRing} style={{ color: "var(--inv-accent)" }}><ChanFlower size={24} /></span>
            <p className="mt-1 text-xs font-medium" style={{ color: "var(--inv-primary)" }}>{kicker}</p>
            <h1 className="mt-1.5 text-xl leading-[1.65]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-primary)" }}>{names}</h1>
            {guestLine ? <p className="mt-1.5 max-w-full truncate text-xs leading-[1.9]" style={{ fontFamily: "var(--inv-display)", color: "var(--inv-ink)" }}>{guestLine}</p> : null}
            <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-4 w-full rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-md transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="mt-2 text-xs underline underline-offset-4 opacity-70 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>{skipLabel}</button>
          </div>
        </div>
      </div>
    );
  }

  /* 6. ORNATE BAROQUE GOLD VANITY MIRROR */
  if (styleKind === "mirror") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[330px] flex-col items-center">
        <div
          ref={centerCard}
          className="relative flex min-h-[470px] w-full flex-col items-center justify-between overflow-hidden rounded-t-[165px] rounded-b-[44px] px-7 py-10 text-center will-change-transform"
          style={{
            background: "linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(246,238,225,0.85) 50%, rgba(255,252,245,0.94) 100%)",
            border: "5px solid #D4A446",
            boxShadow: "0 0 0 2px #FFF6DA, 0 0 0 6px rgba(182,138,69,0.55), 0 32px 75px -16px rgba(35,20,6,0.5)",
          }}
        >
          <div ref={sealRing} aria-hidden className="pointer-events-none absolute -inset-12 rotate-12 bg-gradient-to-r from-transparent via-white/55 to-transparent opacity-60" />
          <div className="relative z-10">
            <span style={{ color: "#B68A45" }}><ChanFlower size={28} /></span>
            <p className="mt-1.5 text-xs font-medium text-[#7A4A2E]">{kicker}</p>
          </div>
          <div className="relative z-10 my-2 h-28 w-28 overflow-hidden rounded-full ring-4 ring-[#EBC77C]/80 shadow-lg"><CoverPhoto photo={photo} names={names} /></div>
          <div className="relative z-10 w-full">
            <h1 className="text-2xl leading-[1.65] text-[#4A2B13]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            {guestLine ? <p className="mt-1.5 max-w-full truncate text-xs leading-[1.9] text-[#6B4423]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          </div>
          <div className="relative z-10 mt-3 flex w-full flex-col items-center gap-2">
            <button ref={btn} type="button" disabled={opening} onClick={open} className="w-full max-w-[210px] rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #8B572A, #D4A446)", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="text-xs text-[#7A4A2E]/75 underline underline-offset-4 hover:opacity-100">{skipLabel}</button>
          </div>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 7. VINTAGE POSTAGE STAMP AIR-MAIL CARD */
  if (styleKind === "stamp") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[345px] flex-col items-center">
        <div
          ref={centerCard}
          className="relative w-full p-3 shadow-[0_32px_70px_-16px_rgba(30,18,8,0.48)] will-change-transform"
          style={{
            background: "#FFFDF9",
            backgroundImage: "radial-gradient(circle at 0 0, transparent 7px, #FFFDF9 7.5px)",
            outline: "4px dashed rgba(182,138,69,0.55)",
            outlineOffset: "-8px",
          }}
        >
          <div className="flex flex-col items-center border border-[#D4A446]/45 bg-[#FAF4EA] px-5 py-7 text-center">
            <div className="flex w-full items-center justify-between text-[10px] font-bold tracking-widest text-[#8B572A]/80">
              <span>AIR MAIL · KH</span>
              <span ref={sealRing} className="flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-[#8B572A]/60 text-[9px]">{initials || "VIP"}</span>
            </div>
            <div className="mt-3 aspect-[4/3] w-full overflow-hidden rounded-sm border-2 border-white shadow-sm"><CoverPhoto photo={photo} names={names} /></div>
            <p className="mt-3 text-xs font-medium text-[#7A4A2E]">{kicker}</p>
            <h1 className="mt-1 text-2xl leading-[1.65] text-[#3B2310]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            {guestLine ? <p className="mt-1 max-w-full truncate text-xs leading-[1.9] text-[#5C3D22]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
            <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-5 w-full max-w-[210px] rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="mt-2 text-xs text-[#7A4A2E]/75 underline underline-offset-4 hover:opacity-100">{skipLabel}</button>
          </div>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 8. GOLDEN HEART LOCKET PENDANT */
  if (styleKind === "locket") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[350px] flex-col items-center text-center">
        {/* Delicate Gold Chain from top */}
        <div aria-hidden className="pointer-events-none -mt-12 mb-2 h-16 w-0.5 bg-gradient-to-b from-transparent via-[#EBC77C] to-[#C6934B]" />
        <div ref={centerCard} className="relative flex flex-col items-center will-change-transform">
          <button type="button" disabled={opening} onClick={open} className="group relative flex h-64 w-64 cursor-pointer items-center justify-center transition-transform duration-300 hover:scale-105">
            <svg viewBox="-50 -46 100 94" className="absolute inset-0 h-full w-full drop-shadow-[0_24px_45px_rgba(120,60,25,0.45)]">
              <defs>
                <linearGradient id="lkt-g" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FCE7A8" />
                  <stop offset="50%" stopColor="#D4A446" />
                  <stop offset="100%" stopColor="#8F6022" />
                </linearGradient>
              </defs>
              <path d="M0 40 C -44 12, -50 -20, -26 -36 C -11 -45, 0 -32, 0 -20 C 0 -32, 11 -45, 26 -36 C 50 -20, 44 12, 0 40 Z" fill="url(#lkt-g)" stroke="#FFF5D6" strokeWidth="2" />
            </svg>
            <div ref={sealRing} className="relative z-10 flex flex-col items-center px-6 pt-2 text-[#2E1A0B]">
              <p className="text-[10px] font-semibold tracking-wider opacity-80">{kicker}</p>
              <h1 className="mt-1 text-lg leading-[1.55] font-semibold" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
              {guestLine ? <p className="mt-1 max-w-[160px] truncate text-[11px] leading-[1.8]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
            </div>
          </button>
          <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-4 rounded-full px-8 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}>
            {button}
          </button>
          <button type="button" onClick={skip} className="mt-2 text-xs underline underline-offset-4 opacity-75 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>{skipLabel}</button>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 9. ROYAL FOLDING SILK FAN */
  if (styleKind === "fan") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[360px] flex-col items-center text-center">
        <div ref={centerCard} className="relative flex w-full flex-col items-center will-change-transform">
          <div
            ref={sealRing}
            className="relative flex h-[220px] w-full flex-col items-center justify-end overflow-hidden rounded-t-[200px] border-2 border-[#D4A446] pb-6 shadow-[0_24px_55px_-12px_rgba(45,25,10,0.45)]"
            style={{ background: "repeating-conic-gradient(from -90deg at 50% 100%, #FAF1DF 0deg 10deg, #E8D2A9 10deg 20deg)" }}
          >
            <div className="relative z-10 rounded-xl bg-white/88 px-5 py-3 shadow-sm backdrop-blur-sm">
              <p className="text-[11px] font-medium text-[#7A4A2E]">{kicker}</p>
              <h1 className="mt-0.5 text-xl leading-[1.6] text-[#3B2310]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            </div>
          </div>
          <div className="-mt-3 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#FCE7A8] bg-[#6E4523] text-[10px] text-[#FCE7A8] shadow-md">✦</div>
          {guestLine ? <p className="mt-3 max-w-[260px] truncate rounded-full border border-[#D4A446]/50 bg-white/90 px-5 py-1 text-xs leading-[1.9] text-[#3B2310] shadow-xs" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-5 w-full max-w-[215px] rounded-full px-8 py-2.5 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, #7A4A2E, #C6934B)", fontFamily: "var(--inv-body)" }}>
            {button}
          </button>
          <button type="button" onClick={skip} className="mt-2 text-xs underline underline-offset-4 opacity-75 hover:opacity-100" style={{ color: "var(--inv-muted)" }}>{skipLabel}</button>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 10. CINEMATIC CAMERA APERTURE / IRIS REVEAL */
  if (styleKind === "iris") {
    return (
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center bg-[#0D0B0A] px-5 text-center text-white">
        <div ref={centerCard} className="relative flex flex-col items-center will-change-transform">
          <div ref={sealRing} onClick={open} className="group relative flex h-64 w-64 cursor-pointer items-center justify-center rounded-full border-[6px] border-[#D4A446]/80 p-2 shadow-[0_0_60px_rgba(212,164,70,0.3)] transition-transform duration-300 hover:scale-105">
            <div className="h-full w-full overflow-hidden rounded-full"><CoverPhoto photo={photo} names={names} /></div>
          </div>
          <p className="mt-6 text-xs tracking-[0.25em] uppercase text-[#EBC77C]">{kicker}</p>
          <h1 className="mt-1.5 text-2xl leading-[1.65] text-white sm:text-3xl" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
          {guestLine ? <p className="mt-2 max-w-[260px] truncate text-xs leading-[1.9] text-white/80" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
          <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-5 rounded-full border border-[#EBC77C] bg-[#EBC77C]/15 px-9 py-2.5 text-sm font-medium text-[#FCE7A8] backdrop-blur-sm transition-colors hover:bg-[#EBC77C]/25" style={{ fontFamily: "var(--inv-body)" }}>
            {button}
          </button>
          <button type="button" onClick={skip} className="mt-2.5 text-xs text-white/60 underline underline-offset-4 hover:text-white">{skipLabel}</button>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 11. SAVE-THE-DATE TEAR-OFF CALENDAR PAGE */
  if (styleKind === "calendar") {
    return (
      <div className="relative z-10 mx-4 flex w-full max-w-[330px] flex-col items-center">
        <div ref={centerCard} className="relative w-full overflow-hidden rounded-2xl bg-[#FFFDF9] text-center shadow-[0_32px_70px_-16px_rgba(30,18,8,0.48)] ring-1 ring-[#D4A446]/55 will-change-transform">
          {/* Calendar Top Binding Header */}
          <div ref={sealRing} className="flex items-center justify-between px-6 py-4 text-white" style={{ background: "linear-gradient(135deg, var(--inv-primary), color-mix(in oklab, var(--inv-primary) 75%, black))" }}>
            <span className="h-3 w-3 rounded-full bg-[#FCE7A8] shadow-inner" />
            <span className="text-xs font-semibold tracking-[0.2em] uppercase">SAVE THE DATE</span>
            <span className="h-3 w-3 rounded-full bg-[#FCE7A8] shadow-inner" />
          </div>
          <div className="px-6 py-7">
            <p className="text-xs font-medium text-[#7A4A2E]">{kicker}</p>
            <h1 className="mt-2 text-2xl leading-[1.65] text-[#2D221A]" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
            <div className="mx-auto my-4 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed border-[#D4A446] bg-[#FAF4EA] text-2xl font-bold text-[#8B572A]">
              ♥
            </div>
            {guestLine ? <p className="max-w-full truncate text-xs leading-[1.9] text-[#5C3D22]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
            <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-5 w-full rounded-full px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.03]" style={{ background: "linear-gradient(135deg, var(--inv-primary), var(--inv-accent))", fontFamily: "var(--inv-body)" }}>
              {button}
            </button>
            <button type="button" onClick={skip} className="mt-2 text-xs text-[#7A4A2E]/75 underline underline-offset-4 hover:opacity-100">{skipLabel}</button>
          </div>
        </div>
        <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
      </div>
    );
  }

  /* 12. MODERN LUXURY MIDNIGHT GOLD GLOW (NEON) */
  return (
    <div className="relative z-10 flex h-full w-full flex-col items-center justify-center bg-[#09090B] px-5 text-center text-white">
      <div
        ref={centerCard}
        className="relative flex w-full max-w-[340px] flex-col items-center rounded-3xl border border-[#F6D68B]/60 bg-white/[0.04] px-7 py-10 backdrop-blur-xl will-change-transform"
        style={{ boxShadow: "0 0 35px rgba(246,214,139,0.22), inset 0 0 24px rgba(246,214,139,0.08)" }}
      >
        <div ref={sealRing} className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-[#F6D68B] text-lg font-semibold text-[#FCE7A8] shadow-[0_0_22px_rgba(246,214,139,0.45)]" style={{ fontFamily: "var(--inv-latin)" }}>
          {initials || "✦"}
        </div>
        <p className="text-xs tracking-[0.25em] uppercase text-[#F6D68B]/85">{kicker}</p>
        <h1 className="mt-2 text-2xl leading-[1.7] text-white drop-shadow-[0_0_14px_rgba(246,214,139,0.45)] sm:text-3xl" style={{ fontFamily: "var(--inv-display)" }}>{names}</h1>
        {guestLine ? <p className="mt-3 max-w-full truncate rounded-full border border-[#F6D68B]/40 bg-[#F6D68B]/10 px-4 py-1 text-xs leading-[1.9] text-[#FCE7A8]" style={{ fontFamily: "var(--inv-display)" }}>{guestLine}</p> : null}
        <button ref={btn} type="button" disabled={opening} onClick={open} className="mt-6 w-full max-w-[220px] rounded-full px-8 py-3 text-sm font-semibold text-[#09090B] shadow-[0_0_26px_rgba(246,214,139,0.5)] transition-transform hover:scale-[1.04]" style={{ background: "linear-gradient(135deg, #FFF0BE, #D4A446)", fontFamily: "var(--inv-body)" }}>
          {button}
        </button>
        <button type="button" onClick={skip} className="mt-2.5 text-xs text-white/65 underline underline-offset-4 hover:text-white">{skipLabel}</button>
      </div>
      <div ref={leftDoor} className="hidden" /><div ref={rightDoor} className="hidden" />
    </div>
  );
}
