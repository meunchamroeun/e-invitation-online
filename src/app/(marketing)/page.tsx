import Link from "next/link";
import { ArrowRight, BellRing, Check, Gift, Languages, Link2, QrCode, Table2, Users, MousePointerClick } from "lucide-react";
import { getI18n } from "@/i18n/server";
import { buttonClass } from "@/components/ui";
import { FluidScrollPreview, ScrollableTemplatePreview } from "@/components/marketing/template-thumb";
import { StaticDevice } from "@/components/ui/device-frame";
import { EVENT_TYPES, getTemplate } from "@/features/templates/registry";
import { listMarketTemplates } from "@/features/templates/queries";
import { PersonalDemo } from "@/components/marketing/personal-demo";
import { ChanFlower, KbachCorner, KbachDivider, Lotus, PrasatSilhouette, WeaveBand } from "@/components/invitation/ornaments";
import { toKhmerDigits } from "@/i18n/format";
import { FaqList } from "@/components/marketing/faq";
import { PricingCards } from "@/components/marketing/pricing-cards";
import { GsapStaggerSection, HomeHeroMotion, LuxuryMarquee, MotionReveal } from "@/components/marketing/home-motion";
import { ThreeWorldBackdrop, Tilt3DCard } from "@/components/marketing/three-card";

export default async function HomePage() {
  const [{ t, locale }, templates] = await Promise.all([getI18n(), listMarketTemplates()]);
  const h = t.home;
  const featured = [...templates].sort((a, b) => Number(b.featured) - Number(a.featured) || b.popularity - a.popularity).slice(0, 6);
  const n = (x: number) => (locale === "km" ? toKhmerDigits(x) : String(x));

  return (
    <div className="relative">
      <ThreeWorldBackdrop />
      {/* HERO */}
      <section className="relative z-10 overflow-hidden">
        <div className="paper-grain pointer-events-none absolute inset-0 opacity-55" />
        <HomeHeroMotion>
          <div className="container-x relative grid items-center gap-12 pb-20 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pb-28 lg:pt-16">
            <div>
              <p className="hero-stagger eyebrow flex items-center gap-2"><ChanFlower size={14} className="text-gold" />{t.hero.eyebrow}</p>
              <h1 className="hero-stagger mt-5 text-[2.35rem] font-bold leading-[1.45] tracking-tight sm:text-[3.4rem] sm:leading-[1.35]">
                {t.hero.title1}
                <br />
                <span className="relative inline-block font-[family-name:var(--font-moul)] font-normal text-maroon" style={{ fontSize: "0.82em" }}>
                  {t.hero.title2}
                  <svg aria-hidden viewBox="0 0 300 12" className="absolute -bottom-1 left-0 w-full text-gold" preserveAspectRatio="none"><path d="M2 8 C 80 2, 220 2, 298 8" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" /></svg>
                </span>
                <br />
                <span className="text-ink-2">{t.hero.title3}</span>
              </h1>
              <p className="hero-stagger mt-3 text-sm italic text-muted" lang={locale === "km" ? "en" : "km"}>{t.hero.en}</p>
              <p className="hero-stagger mt-6 max-w-xl text-[16px] leading-8 text-ink-2">{t.hero.body}</p>
              <div className="hero-stagger mt-8 flex flex-wrap gap-3">
                <Link href="/register" className={buttonClass("primary", "lg")}>{t.hero.cta}<ArrowRight className="h-4 w-4" /></Link>
                <Link href="/templates" className={buttonClass("outline", "lg")}>{t.hero.cta2}</Link>
              </div>
              <ul className="hero-stagger mt-8 flex flex-col gap-2.5 text-sm text-ink-2 sm:flex-row sm:flex-wrap sm:gap-x-6">
                {[t.hero.trust1, t.hero.trust2, t.hero.trust3].map((x) => (
                  <li key={x} className="flex items-center gap-2"><Check className="h-4 w-4 text-success" />{x}</li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto h-[520px] w-full max-w-[520px] sm:h-[600px]">
              <div className="absolute inset-x-6 bottom-0 top-16 rounded-[3rem] bg-gradient-to-b from-[#F3EAD9] to-[#EADCC2]" />
              <div className="absolute inset-x-6 bottom-0 flex justify-center text-[#D9C49C]"><PrasatSilhouette width={460} /></div>
              <div className="hero-phone absolute left-0 top-24 hidden -rotate-[7deg] transition-transform duration-500 hover:scale-[1.03] sm:block">
                <Phone slug="slek-rith" scale={0.4} finish="glacier"><ScrollableTemplatePreview slug="slek-rith" locale={locale} /></Phone>
              </div>
              <div className="hero-phone absolute right-0 top-28 hidden rotate-[7deg] transition-transform duration-500 hover:scale-[1.03] sm:block">
                <Phone slug="angkor-twilight" scale={0.4} finish="black"><ScrollableTemplatePreview slug="angkor-twilight" locale={locale} /></Phone>
              </div>
              <div className="hero-phone absolute left-1/2 top-0 z-10 -translate-x-1/2">
                <Phone slug="royal-khmer" scale={0.55} finish="burgundy"><ScrollableTemplatePreview slug="royal-khmer" locale={locale} /></Phone>
              </div>
              <div className="hero-phone absolute bottom-10 left-2 z-20 flex items-center gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-lift sm:left-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-success/10 text-success"><Check className="h-4 w-4" /></span>
                <div className="text-xs">
                  <p className="font-semibold">{locale === "km" ? "RSVP ថ្មី · ឧទាហរណ៍" : "New RSVP · example"}</p>
                  <p className="text-muted">{locale === "km" ? "លោក សុខា — ចូលរួម ២ នាក់" : "Mr. Sokha — attending, 2 guests"}</p>
                </div>
              </div>
            </div>
          </div>
        </HomeHeroMotion>
      </section>

      {/* CATEGORIES strip */}
      <section className="relative z-10 border-y border-line/70 bg-white/80 backdrop-blur-md">
        <div className="container-x flex items-center gap-2 overflow-x-auto py-4 [scrollbar-width:none]">
          <span className="mr-2 shrink-0 text-xs font-medium text-muted">{h.categoriesTitle}</span>
          {EVENT_TYPES.filter((e) => e.value !== "custom").map((e) => (
            <Link key={e.value} href={`/templates?type=${e.value}`} className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-sm text-ink-2 hover:border-gold hover:text-gold-2">
              {locale === "km" ? e.label.km : e.label.en}
            </Link>
          ))}
        </div>
      </section>

      {/* SHOWCASE */}
      <section className="container-x relative z-10 py-20 sm:py-28">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow">{t.nav.templates} · {n(templates.length)}</p>
            <h2 className="mt-3 text-3xl font-bold leading-[1.5] sm:text-4xl">{h.showcaseTitle}</h2>
            <p className="mt-3 text-ink-2">{h.showcaseBody}</p>
          </div>
          <Link href="/templates" className={buttonClass("outline", "md")}>{h.viewAll}<ArrowRight className="h-4 w-4" /></Link>
        </div>
        <GsapStaggerSection selector=".showcase-card" className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-6">
          {featured.map((tpl, i) => {
            const { slug } = tpl;
            return (
              <div key={slug} className={`showcase-card group ${i % 2 ? "lg:translate-y-10" : ""}`}>
                <Tilt3DCard maxTilt={6} className="overflow-hidden rounded-[1.4rem] border border-line bg-white p-1.5 shadow-soft transition-shadow duration-500 group-hover:shadow-lift">
                  <div className="overflow-hidden rounded-[1.05rem]"><FluidScrollPreview slug={slug} locale={locale} /></div>
                </Tilt3DCard>
                <Link href={`/templates/${slug}`} className="mt-3 block hover:text-gold-2">
                  <p className="text-sm font-semibold">{locale === "km" ? tpl.name.km : tpl.name.en}</p>
                  <p className="text-xs text-muted">{locale === "km" ? tpl.name.en : tpl.name.km}</p>
                </Link>
              </div>
            );
          })}
        </GsapStaggerSection>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="relative z-10 overflow-hidden border-y border-[#e3d7c3]/70 bg-[#F3EEE5]/82 py-20 backdrop-blur-md sm:py-28">
        <div className="absolute -right-10 -top-10 text-gold/20"><KbachCorner size={260} /></div>
        <div className="container-x relative">
          <MotionReveal>
            <h2 className="max-w-2xl text-3xl font-bold leading-[1.5] sm:text-4xl">{h.stepsTitle}</h2>
          </MotionReveal>
          <GsapStaggerSection selector=".how-step">
            <ol className="mt-12 grid gap-6 md:grid-cols-3">
              {[[h.step1, h.step1b], [h.step2, h.step2b], [h.step3, h.step3b]].map(([title, body], i) => (
                <li key={i} className="how-step">
                  <Tilt3DCard maxTilt={5} className="h-full rounded-3xl border border-[#e3d7c3]/80 bg-white/80 p-7 shadow-xs backdrop-blur-md">
                    <span className="font-[family-name:var(--font-moul)] text-5xl leading-none text-gold">{toKhmerDigits(i + 1)}</span>
                    <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                    <p className="mt-2 text-[15px] leading-7 text-ink-2">{body}</p>
                  </Tilt3DCard>
                </li>
              ))}
            </ol>
          </GsapStaggerSection>
        </div>
      </section>

      <LuxuryMarquee
        items={[
          locale === "km" ? "រចនា 3D & ចលនារលូន" : "3D Interactive Motion",
          locale === "km" ? "តំណភ្ជាប់ផ្ទាល់ខ្លួន" : "Personal Guest Links",
          "RSVP Real-Time",
          "QR Check-In",
          "Telegram Alerts",
          locale === "km" ? "ជំនួយការ AI ២ ភាសា" : "Bilingual AI Assistant",
          locale === "km" ? "ផែនទី និងភ្លេងផ្ទៃខាងក្រោយ" : "Maps & Background Music",
          locale === "km" ? "គ្រប់គ្រងតុ និងថវិកា" : "Seating & Finance",
        ]}
      />

      {/* PERSONAL DEMO */}
      <section className="container-x relative z-10 grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-2">
        <MotionReveal>
          <p className="eyebrow">{h.f1}</p>
          <h2 className="mt-3 text-3xl font-bold leading-[1.5] sm:text-4xl">{h.personalTitle}</h2>
          <p className="mt-4 max-w-lg text-ink-2">{h.personalBody}</p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 font-mono text-[13px] text-ink-2">
            <Link2 className="h-4 w-4 text-gold" /> theab.online/i/<span className="text-gold-2">x7Kp2…QmW</span>
          </div>
        </MotionReveal>
        <MotionReveal delay={0.1}>
          <PersonalDemo locale={locale} />
        </MotionReveal>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative z-10 bg-[#1B1512]/92 py-20 text-[#EFE7DA] backdrop-blur-md sm:py-28">
        <div className="container-x">
          <MotionReveal>
            <div className="flex justify-center text-gold"><KbachDivider width={240} /></div>
            <h2 className="mx-auto mt-6 max-w-3xl text-center text-3xl font-bold leading-[1.5] text-white sm:text-4xl">{h.featuresTitle}</h2>
          </MotionReveal>
          <GsapStaggerSection selector=".feature-tile" className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [MousePointerClick, h.f1, h.f1b], [Check, h.f2, h.f2b], [Users, h.f3, h.f3b], [Table2, h.f4, h.f4b],
              [QrCode, h.f5, h.f5b], [Gift, h.f6, h.f6b], [BellRing, h.f7, h.f7b], [Languages, h.f8, h.f8b],
            ].map(([Icon, title, body], i) => {
              const I = Icon as typeof Check;
              return (
                <div key={i} className="feature-tile bg-[#1B1512] p-6 transition-colors hover:bg-[#231b17]">
                  <I className="h-5 w-5 text-gold" />
                  <h3 className="mt-4 font-semibold text-white">{title as string}</h3>
                  <p className="mt-1.5 text-sm leading-7 text-[#bfb5a6]">{body as string}</p>
                </div>
              );
            })}
          </GsapStaggerSection>
        </div>
      </section>

      {/* PRICING */}
      <section className="container-x relative z-10 py-20 sm:py-28">
        <MotionReveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold leading-[1.5] sm:text-4xl">{t.pricing.title}</h2>
          <p className="mt-3 text-ink-2">{t.pricing.subtitle}</p>
        </MotionReveal>
        <MotionReveal delay={0.1} className="mt-12"><PricingCards /></MotionReveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-x relative z-10 grid gap-10 pb-10 lg:grid-cols-[1fr_1.6fr]">
        <MotionReveal>
          <div className="text-gold"><Lotus size={48} /></div>
          <h2 className="mt-4 text-3xl font-bold leading-[1.5]">{t.faq.title}</h2>
        </MotionReveal>
        <MotionReveal delay={0.1}><FaqList t={t.faq} /></MotionReveal>
      </section>

      {/* 3D PORTAL WINDOW */}
      <section className="container-x relative z-10 pt-10">
        <MotionReveal>
          <div className="relative flex min-h-[260px] flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-[#e3d2b4]/70 bg-white/15 px-6 py-14 text-center shadow-soft backdrop-blur-[2px] sm:min-h-[320px]">
            <p className="eyebrow">{locale === "km" ? "បច្ចេកវិទ្យា 3D WEBGL" : "INTERACTIVE 3D EXPERIENCE"}</p>
            <h2 className="mt-3 max-w-2xl text-2xl font-bold leading-[1.5] text-ink sm:text-4xl">
              {locale === "km" ? "បង្កើតធៀបឌីជីថលដ៏ប្រណីតក្នុងរយៈពេលប៉ុន្មាននាទី" : "Craft unforgettable digital invitations in minutes"}
            </h2>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/templates" className={buttonClass("primary", "md")}>
                {h.viewAll}<ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/register" className={buttonClass("outline", "md")}>
                {t.hero.cta}
              </Link>
            </div>
          </div>
        </MotionReveal>
      </section>

      {/* FINAL CTA */}
      <section className="container-x relative z-10 pt-16">
        <MotionReveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-maroon/92 px-6 py-16 text-center text-[#F6E7C8] backdrop-blur-md sm:px-12 sm:py-20">
            <div className="absolute inset-x-0 top-0 text-[#D4A64A]/60"><WeaveBand height={14} /></div>
            <div className="absolute left-4 top-6 text-[#D4A64A]/50"><KbachCorner size={90} /></div>
            <div className="absolute bottom-4 right-4 rotate-180 text-[#D4A64A]/50"><KbachCorner size={90} /></div>
            <h2 className="relative font-[family-name:var(--font-moul)] text-2xl leading-[1.8] text-[#F1D592] sm:text-4xl">{h.finalTitle}</h2>
            <p className="relative mx-auto mt-4 max-w-lg text-[#F6E7C8]/80">{h.finalBody}</p>
            <Link href="/register" className="relative mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-[#F1D592] px-7 font-semibold text-[#3A0A0D] hover:bg-white">
              {t.hero.cta}<ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </MotionReveal>
      </section>
    </div>
  );
}

function Phone({ children, slug, scale, finish }: { children: React.ReactNode; slug: string; scale: number; finish: "black" | "silver" | "glacier" | "burgundy" }) {
  const bg = getTemplate(slug)?.palette.bg ?? "#fff";
  const dark = parseInt(bg.slice(1, 3), 16) * 0.3 + parseInt(bg.slice(3, 5), 16) * 0.59 + parseInt(bg.slice(5, 7), 16) * 0.11 < 128;
  return <StaticDevice scale={scale} finish={finish} statusBg={bg} darkStatus={dark}>{children}</StaticDevice>;
}
