"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<number | null>(null);
  const safetyRef = useRef<number | null>(null);

  const clearTimers = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (safetyRef.current !== null) {
      window.clearTimeout(safetyRef.current);
      safetyRef.current = null;
    }
  };

  const start = () => {
    clearTimers();
    setActive(true);
    setProgress(18);
    timerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        return Math.min(88, prev + (90 - prev) * 0.18);
      });
    }, 180);
    safetyRef.current = window.setTimeout(() => {
      clearTimers();
      setProgress(100);
      window.setTimeout(() => {
        setActive(false);
        setProgress(0);
      }, 220);
    }, 8000);
  };

  const done = () => {
    clearTimers();
    setProgress(100);
    window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 220);
  };

  // Complete bar whenever route or query params finish changing
  useEffect(() => {
    if (active) {
      done();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams?.toString()]);

  // Intercept internal link clicks & form navigations globally
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (target.target === "_blank" || target.hasAttribute("download")) return;

      try {
        const url = new URL(href, window.location.origin);
        if (url.origin !== window.location.origin) return;
        const current = window.location.pathname + window.location.search;
        const next = url.pathname + url.search;
        if (current === next) return;
        start();
      } catch {
        /* ignore invalid URLs */
      }
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {active ? (
        <motion.div
          key="nav-progress"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] bg-transparent"
        >
          <motion.div
            className="h-full bg-gradient-to-r from-[#86622f] via-[#d4a64a] to-[#7a1a20] shadow-[0_0_8px_rgba(212,166,74,0.6)]"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          />
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
