import { and, eq, isNull } from "drizzle-orm";
import type { Metadata } from "next";
import { cache } from "react";
import { db, schema } from "@/lib/db";
import { InvitationRenderer } from "@/components/invitation/renderer";
import { InviteUnavailable } from "@/components/invitation/unavailable";
import { InvitationDocSchema } from "@/features/invitations/doc";
import { getTemplate } from "@/features/templates/registry";
import { approvedWishes, eventInfo } from "@/features/invitations/load";
import { buildInvitationShareContent, extractHeroNames } from "@/features/invitations/share-text";
import { WishesBlock } from "@/components/invitation/wishes-block";
import { dictionaries } from "@/i18n/dictionaries";

export const dynamic = "force-dynamic";

const loadPublicEvent = cache(async (slug: string) => {
  if (!/^[A-Za-z0-9_-]{6,40}$/.test(slug)) return null;
  const [ev] = await db.select().from(schema.events).where(and(eq(schema.events.publicSlug, slug), eq(schema.events.isPublic, true), eq(schema.events.status, "published"), isNull(schema.events.deletedAt)));
  const doc = InvitationDocSchema.safeParse(ev?.published);
  const tpl = ev ? getTemplate(ev.publishedTemplateSlug ?? ev.templateSlug) : undefined;
  return ev && doc.success && tpl ? { ev, doc: doc.data, tpl } : null;
});

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadPublicEvent(slug);
  if (!data) return {};
  const locale = data.doc.defaultLocale;
  const namesOrTitle = extractHeroNames(data.doc, locale, data.ev.title);
  const share = buildInvitationShareContent({
    locale,
    eventType: data.ev.type,
    namesOrTitle,
    startsAt: data.ev.startsAt,
    timezone: data.ev.timezone,
    venueName: data.ev.venueName,
  });
  const base = (process.env.APP_URL || "https://e-invitation-online.ice-tea.me").replace(/\/$/, "");
  const pageUrl = `${base}/e/${slug}`;
  const coverSec = data.doc.sections.find((s) => s.type === "cover");
  const heroSec = data.doc.sections.find((s) => s.type === "hero");
  const rawImg =
    (data.doc.shareImage && !data.doc.shareImage.startsWith("placeholder:") ? data.doc.shareImage : "") ||
    (coverSec?.type === "cover" && coverSec.data.photo && !coverSec.data.photo.startsWith("placeholder:") ? coverSec.data.photo : "") ||
    (heroSec?.type === "hero" && heroSec.data.photo && !heroSec.data.photo.startsWith("placeholder:") ? heroSec.data.photo : "") ||
    "/templates/champagne-curtains/cover.jpg";
  const absImg = rawImg.startsWith("http") ? rawImg : `${base}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;

  const ogDesc = share.ogDescription.replace(/\s*\n+\s*/g, " · ");
  return {
    title: namesOrTitle,
    description: ogDesc,
    openGraph: {
      type: "website",
      url: pageUrl,
      siteName: "ធៀបអនឡាញ · Theab Online",
      title: share.ogTitle,
      description: ogDesc,
      images: [{ url: absImg, secureUrl: absImg, type: "image/jpeg", alt: share.ogTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: share.ogTitle,
      description: ogDesc,
      images: [absImg],
    },
  };
}

/** Optional public (non-personal) link. Read-only: RSVP requires a personal guest link. */
export default async function PublicEventPage({ params }: { params: Promise<{ slug: string }> }) {
  const data = await loadPublicEvent((await params).slug);
  if (!data) return <InviteUnavailable />;
  const { ev, doc, tpl } = data;
  const wishes = ev.wishesEnabled ? await approvedWishes(ev.id) : [];
  return <InvitationRenderer template={tpl} doc={doc} event={eventInfo(ev)} mode="preview" slots={{ wishes: <WishesBlock token={null} publicSlug={ev.publicSlug} d={dictionaries[doc.defaultLocale].invite} wishes={wishes} /> }} />;
}
