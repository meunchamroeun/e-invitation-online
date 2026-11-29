"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { getTemplate, sampleDoc, sampleEvent } from "@/features/templates/registry";
import { dictionaries } from "@/i18n/dictionaries";
import { FAMILIES, themeStyle } from "@/components/invitation/theme";
import { RenderSection, useTx, type Ctx } from "@/components/invitation/sections";
import { InvitationRenderer } from "@/components/invitation/renderer";
import { cn } from "@/lib/utils";

/** Renders a template's real hero at phone size, scaled down. No iframe, no network. */
export function TemplateThumb({ slug, locale = "km", width = 240, className, section = "hero" }: { slug: string; locale?: "km" | "en"; width?: number; className?: string; section?: "hero" | "invitation" }) {
  const t = getTemplate(slug)!;
  const doc = useMemo(() => sampleDoc(t), [t]);
  const tx = useTx(locale);
  const ev = useMemo(() => ({ ...sampleEvent(t), rsvpDeadline: null, publicUrl: null }), [t]);
  const ctx: Ctx = { t, fam: FAMILIES[t.family], locale, d: dictionaries[locale].invite,
    event: ev.previewVenueName ? { ...ev, venueName: tx(ev.previewVenueName) || ev.venueName } : ev,
    guest: null, mode: "preview", khNum: true, tx, slots: {} };
  const s = doc.sections.find((x) => x.type === section)!;
  const scale = width / 390;
  return (
    <div className={cn("inv-thumb relative overflow-hidden", className)} style={{ width, height: 780 * scale }} aria-hidden>
      <div lang={locale} style={{ ...themeStyle(t, doc), width: 390, height: 780, transform: `scale(${scale})`, transformOrigin: "top left", position: "absolute", inset: 0 }}>
        <RenderSection s={s} ctx={ctx} />
      </div>
    </div>
  );
}

export function FluidThumb({ slug, locale }: { slug: string; locale: "km" | "en" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(200);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative aspect-[1/2] w-full overflow-hidden">
      <TemplateThumb slug={slug} locale={locale} width={w} />
    </div>
  );
}

/** Full scrollable live preview inside a phone device frame. */
export function ScrollableTemplatePreview({ slug, locale = "km" }: { slug: string; locale?: "km" | "en" }) {
  const t = getTemplate(slug)!;
  const doc = useMemo(() => sampleDoc(t), [t]);
  const tx = useTx(locale);
  const ev = useMemo(() => {
    const sample = sampleEvent(t);
    return {
      ...sample,
      venueName: sample.previewVenueName ? tx(sample.previewVenueName) || sample.venueName : sample.venueName,
      rsvpDeadline: null,
      publicUrl: null,
    };
  }, [t, tx]);

  return (
    <div
      lang={locale}
      className="inv-thumb h-full w-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      <InvitationRenderer
        template={t}
        doc={doc}
        event={ev}
        mode="preview"
        locale={locale}
        showEnvelope={false}
        contained
      />
    </div>
  );
}

/** Fluid-width scrollable live preview for showcase cards. */
export function FluidScrollPreview({ slug, locale = "km" }: { slug: string; locale?: "km" | "en" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(180);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(120, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const t = getTemplate(slug)!;
  const doc = useMemo(() => sampleDoc(t), [t]);
  const tx = useTx(locale);
  const ev = useMemo(() => {
    const sample = sampleEvent(t);
    return {
      ...sample,
      venueName: sample.previewVenueName ? tx(sample.previewVenueName) || sample.venueName : sample.venueName,
      rsvpDeadline: null,
      publicUrl: null,
    };
  }, [t, tx]);

  return (
    <div
      ref={ref}
      lang={locale}
      className="inv-thumb relative aspect-[1/2] w-full overflow-y-auto overflow-x-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      style={{ WebkitOverflowScrolling: "touch" }}
    >
      <div style={{ width: 390, zoom: w / 390 }}>
        <InvitationRenderer
          template={t}
          doc={doc}
          event={ev}
          mode="preview"
          locale={locale}
          showEnvelope={false}
          contained
        />
      </div>
    </div>
  );
}
