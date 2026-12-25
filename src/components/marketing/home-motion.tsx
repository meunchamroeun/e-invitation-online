"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

export function HomeHeroMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, ease: "power3.out", clearProps: "transform" },
      );
      gsap.fromTo(
        ".hero-phone",
        { y: 28, opacity: 0, scale: 0.96 },
        { y: 0, opacity: 1, scale: 1, duration: 0.75, stagger: 0.1, delay: 0.15, ease: "power3.out", clearProps: "transform" },
      );
    }, ref);
    return () => ctx.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}

export function MotionReveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function GsapStaggerSection({
  children,
  selector,
  className,
}: {
  children: ReactNode;
  selector: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        selector,
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        },
      );
    }, ref);
    return () => ctx.revert();
  }, [selector]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function LuxuryMarquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden border-y border-[#e3d2b4]/50 bg-white/60 py-4 backdrop-blur-md">
      <motion.div
        className="flex w-max items-center gap-3"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        {row.map((label, idx) => (
          <span
            key={`${label}-${idx}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#dfd2bc] bg-white/90 px-4 py-1.5 text-xs font-semibold text-ink-2 shadow-xs"
          >
            <span className="size-1.5 rounded-full bg-gold" aria-hidden="true" />
            {label}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
