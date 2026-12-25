import { EVENT_TYPES } from "@/features/templates/registry";
import type { InvitationDoc } from "./doc";
import { formatDate } from "@/i18n/format";

export function extractHeroNames(doc: InvitationDoc | null | undefined, locale: "km" | "en", fallbackTitle: string): string {
  const hero = doc?.sections.find((s) => s.type === "hero");
  if (hero && hero.type === "hero") {
    const localized = (hero.data.names[locale] || hero.data.names.km || hero.data.names.en).trim();
    if (localized) return localized;
  }
  return fallbackTitle;
}

export function buildInvitationShareContent(opts: {
  locale: "km" | "en";
  guestLabel?: string | null;
  eventType: string;
  namesOrTitle: string;
  startsAt?: Date | string | null;
  timezone?: string;
  venueName?: string | null;
}) {
  const locale = opts.locale;
  const typeEntry = EVENT_TYPES.find((e) => e.value === opts.eventType);
  const typeLabel = locale === "km" && opts.eventType === "wedding"
    ? "ពិធីអាពាហ៍ពិពាហ៍"
    : typeEntry
      ? typeEntry.label[locale]
      : opts.eventType;
  const names = locale === "km" ? opts.namesOrTitle.replace(/\s*&\s*/g, " និង ") : opts.namesOrTitle;
  const dateText = opts.startsAt ? formatDate(opts.startsAt, locale, opts.timezone || "Asia/Phnom_Penh") : "";
  const guest = opts.guestLabel?.trim();

  if (locale === "km") {
    const inviteLine = guest ? `សូមគោរពអញ្ជើញ ${guest}` : "សូមគោរពអញ្ជើញ";
    const ceremonyLine = `ចូលរួមក្នុង${typeLabel} របស់ ${names}`;
    const ctaLine = "សូមចុចតំណខាងក្រោមដើម្បីមើលលិខិតអញ្ជើញ៖";
    const details = [ceremonyLine, dateText || opts.venueName || null, ctaLine].filter(Boolean).join("\n");
    return {
      ogTitle: inviteLine,
      ogDescription: details,
      fullText: `${inviteLine}\n${details}`,
    };
  }

  const inviteLine = guest ? `We cordially invite ${guest}` : "We cordially invite you";
  const ceremonyLine = `to the ${typeLabel} of ${names}`;
  const ctaLine = "Please click the link below to view the invitation:";
  const details = [ceremonyLine, dateText || opts.venueName || null, ctaLine].filter(Boolean).join("\n");
  return {
    ogTitle: inviteLine,
    ogDescription: details,
    fullText: `${inviteLine}\n${details}`,
  };
}
