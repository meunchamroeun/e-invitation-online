import type { Metadata } from "next";
import { after } from "next/server";
import { InvitationRenderer } from "@/components/invitation/renderer";
import { RsvpForm } from "@/components/invitation/rsvp-form";
import { WishesBlock } from "@/components/invitation/wishes-block";
import { CheckinQr } from "@/components/invitation/checkin-qr";
import { approvedWishes, eventInfo, loadGuestInvitation, recordView } from "@/features/invitations/load";
import { buildInvitationShareContent, extractHeroNames } from "@/features/invitations/share-text";
import { dictionaries } from "@/i18n/dictionaries";
import { InviteUnavailable } from "@/components/invitation/unavailable";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const data = await loadGuestInvitation(token);
  if (!data) {
    return { title: "Invitation", robots: { index: false, follow: false }, referrer: "no-referrer" };
  }
  const locale = data.doc.defaultLocale;
  const guestLabel = [data.guest.honorific, data.guest.name].filter(Boolean).join(" ");
  const namesOrTitle = extractHeroNames(data.doc, locale, data.event.title);
  const share = buildInvitationShareContent({
    locale,
    guestLabel,
    eventType: data.event.type,
    namesOrTitle,
    startsAt: data.event.startsAt,
    timezone: data.event.timezone,
    venueName: data.event.venueName,
  });
  const base = (process.env.APP_URL || "https://e-invitation-online.ice-tea.me").replace(/\/$/, "");
  const pageUrl = `${base}/i/${token}`;
  const coverSec = data.doc.sections.find((s) => s.type === "cover");
  const heroSec = data.doc.sections.find((s) => s.type === "hero");
  const rawImg =
    (data.doc.shareImage && !data.doc.shareImage.startsWith("placeholder:") ? data.doc.shareImage : "") ||
    (coverSec?.type === "cover" && coverSec.data.photo && !coverSec.data.photo.startsWith("placeholder:") ? coverSec.data.photo : "") ||
    (heroSec?.type === "hero" && heroSec.data.photo && !heroSec.data.photo.startsWith("placeholder:") ? heroSec.data.photo : "") ||
    "/templates/champagne-curtains/cover.jpg";
  const absImg = rawImg.startsWith("http") ? rawImg : `${base}${rawImg.startsWith("/") ? "" : "/"}${rawImg}`;

  const ogDesc = share.ogDescription.replace(/\s*\n+\s*/g, " · ");
  const cardTitle = `${share.ogTitle} · ${data.event.title}`;
  return {
    title: `${share.ogTitle} · ${namesOrTitle}`,
    description: ogDesc,
    robots: { googleBot: { index: false, follow: false } },
    referrer: "no-referrer",
    openGraph: {
      type: "website",
      url: pageUrl,
      siteName: "ធៀបអនឡាញ · Theab Online",
      title: cardTitle,
      description: ogDesc,
      images: [{ url: absImg, secureUrl: absImg, type: "image/jpeg", alt: cardTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: cardTitle,
      description: ogDesc,
      images: [absImg],
    },
  };
}

export default async function GuestInvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const data = await loadGuestInvitation(token);
  if (!data) return <InviteUnavailable />;
  after(() => recordView(data.event.id, data.guestId));

  const locale = data.doc.defaultLocale;
  const d = dictionaries[locale].invite;
  const wishes = data.event.wishesEnabled ? await approvedWishes(data.event.id) : [];
  const deadlinePassed = !!data.event.rsvpDeadline && new Date() > data.event.rsvpDeadline;

  return (
    <InvitationRenderer
      template={data.template}
      doc={data.doc}
      event={eventInfo(data.event)}
      guest={data.guest}
      mode="live"
      initialLocale={locale}
      slots={{
        rsvp: (
          <RsvpForm token={token} d={d} locale={locale} allowed={data.guest.allowed} allowMaybe={data.event.allowMaybe} deadlinePassed={deadlinePassed}
            initial={{ status: data.guest.rsvpStatus, count: data.guest.attendeeCount, updatedAt: data.guest.updatedAt }} />
        ),
        wishes: <WishesBlock token={token} d={d} wishes={wishes} />,
        checkin: data.guest.rsvpStatus === "attending" ? <CheckinQr token={token} label={d.checkinQr} table={data.guest.table ? `${d.table} ${data.guest.table}` : null} /> : undefined,
      }}
    />
  );
}
