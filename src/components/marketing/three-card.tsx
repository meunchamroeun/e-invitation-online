"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const ThreeHeroCanvas = dynamic(
  () => import("./three-hero-canvas").then((m) => m.ThreeHeroCanvas),
  { ssr: false },
);

export function ThreeHeroBackdrop() {
  return <ThreeHeroCanvas />;
}

export function Tilt3DCard({
  children,
  className,
  maxTilt = 7,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / Math.max(r.width, 1);
    const py = (e.clientY - r.top) / Math.max(r.height, 1);
    setStyle({
      rx: (0.5 - py) * maxTilt * 2,
      ry: (px - 0.5) * maxTilt * 2,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const onLeave = () => setStyle({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={cn("relative transition-transform duration-300 ease-out will-change-transform", className)}
      style={{
        transform: `perspective(1000px) rotateX(${style.rx.toFixed(2)}deg) rotateY(${style.ry.toFixed(2)}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {children}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        style={{
          opacity: style.active ? 1 : 0,
          background: `radial-gradient(circle at ${style.gx}% ${style.gy}%, rgba(212, 166, 74, 0.14), transparent 58%)`,
        }}
      />
    </div>
  );
}
