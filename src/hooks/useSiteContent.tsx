import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { facts, images, org } from "@/content/site";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { mediaUrl, type CmsPage } from "@/lib/cms";

export type HeroContent = {
  eyebrow: string;
  title: string;
  lead: string;
  imageUrl: string;
  imageAlt: string;
  imageCaption: string;
  whoWeAreEyebrow: string;
  whoWeAreTitle: string;
  whoWeAreLead: string;
  whoWeAreParagraphs: string[];
  whoWeSupportImageUrl: string;
  whoWeSupportImageAlt: string;
  whoWeSupportEyebrow: string;
  whoWeSupportTitle: string;
  whoWeSupportLead: string;
  whoWeSupportBullets: string[];
  whoWeSupportQuote: string;
  closingCtaTitle: string;
  closingCtaDescription: string;
};

export type AboutContent = {
  eyebrow: string;
  title: string;
  lead: string;
  storyEyebrow: string;
  storyTitle: string;
  storyParagraphs: string[];
  campusImageUrl: string;
  campusImageAlt: string;
  mission: string;
  vision: string;
  philosophy: string;
};

export type StatItem = {
  value: string;
  label: string;
};

export type StatsContent = {
  items: StatItem[];
};

export type DonateDetailsContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  upiId: string | null;
  upiQrUrl: string | null;
  accountName: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  branch: string;
  societyPan: string | null;
  corporateEmail: string;
  popupEnabled: boolean;
  popupTitle: string;
  popupDescription: string;
};

export type ContactInfoContent = {
  heroEyebrow: string;
  heroTitle: string;
  heroLead: string;
  orgName: string;
  shortName: string;
  legalName: string;
  summary: string;
  headerTagline: string;
  societyRegistration: string;
  phones: string[];
  niramayaPhone: string;
  whatsapp: string;
  emails: string[];
  headerEmails: string[];
  addressLine1: string;
  addressLine2: string;
  region: string;
  postalCode: string;
  country: string;
  hours: string | null;
  mapQuery: string;
  facebook: string;
  twitter: string;
  instagram: string;
  youtube: string;
};

export type SiteContentMap = {
  hero: HeroContent;
  about: AboutContent;
  stats: StatsContent;
  donate_details: DonateDetailsContent;
  contact_info: ContactInfoContent;
};

export type SiteSectionKey = keyof SiteContentMap;

export const defaultSiteContent: SiteContentMap = {
  hero: {
    eyebrow: "Narmadapuram, Madhya Pradesh · Since 2002",
    title: "Creating opportunities to learn, work and live with dignity.",
    lead: "Dr. Annie Besant Special School supports children and young people with intellectual disabilities through special education, residential care, rehabilitation and real vocational skills — the kind that lead to work, income and a place in community life.",
    imageUrl: "",
    imageAlt: "Hands weaving strips of recycled sari fabric into a colourful rug on a wooden handloom",
    imageCaption:
      "Our handloom project turns discarded cloth into bedsheets, mats and covers that people buy — training that becomes earning.",
    whoWeAreEyebrow: "Who we are",
    whoWeAreTitle: "A registered institution, not a campaign.",
    whoWeAreLead: org.summary,
    whoWeAreParagraphs: [
      "The organisation's roots go back to 1985. In 2002 it began a new journey for children with intellectual disabilities, and in 2003 was registered with the Department of Social Justice, Government of Madhya Pradesh.",
      "Since 2001 the team has carried out door-to-door surveys in interior villages every year, because many families were never told that education was an option. The special school and the residential facility are partially funded by the state government; the rest is met by donors.",
    ],
    whoWeSupportImageUrl: "",
    whoWeSupportImageAlt:
      "A special-education classroom with low tables, picture cards, wooden blocks and an abacus",
    whoWeSupportEyebrow: "Who we support",
    whoWeSupportTitle: "Supporting every individual's potential.",
    whoWeSupportLead:
      "Children and young people with intellectual and developmental disabilities, primarily from lower-income families and weaker sections of society in and around Narmadapuram.",
    whoWeSupportBullets: [
      "A sanctioned intake of 75 learners — 50 day scholars and 25 residential places.",
      "Most day scholars travel from nearby villages in a modified van run by the school.",
      "Families are involved throughout: health evaluation, awareness camps and Niramaya insurance support.",
      "Learners with and without disabilities study together at the Sangeet Academy.",
    ],
    whoWeSupportQuote:
      "Every individual is different. Our approach begins with understanding each person's abilities, needs and potential.",
    closingCtaTitle: "There is ability here. Support helps create the conditions in which it grows.",
    closingCtaDescription:
      "Your contribution goes towards teaching, care, vocational materials and the transport that gets learners through the gate each morning.",
  },
  about: {
    eyebrow: "About us",
    title: "Four decades of education, two decades of inclusion.",
    lead: org.summary,
    storyEyebrow: "Our story",
    storyTitle: "It began with a school, and a challenge nobody expected.",
    storyParagraphs: [
      "The institution's journey began with Pritish Chandra Dutta — known locally as a father to the poor and a freedom fighter — and his wife, the social worker Smt. Arti Dutta. Together they founded Dr. Annie Besant Hr. Sec. School in 1985, named for Annie Besant, who though foreign-born devoted herself to Indian society.",
      "The school was started to educate children from middle-class families. Seeing the children's interest in music and dance, the Dr. Annie Besant Sangeet Academy followed in 2000, affiliated to Prayag Sangeet Samiti, Allahabad. Cultural programmes since then have given students a stage and a live audience.",
      "Then some children with significant intellectual disabilities came to the school to study. The institution treated it as a challenge rather than a problem, and in 2002 began a new journey for the welfare of children with intellectual disabilities. Finding those children in the surrounding society turned out to be the hardest part.",
      "From 2001, door-to-door surveys began in interior villages — and they have continued every year since. In 2003 the organisation received affiliation from the Department of Social Justice and was registered as a special school. The first learners were Ruchita Bareley, Roshni Sharma, Priyanka Parey and Sheelu Sarathe; their parents, as the organisation puts it, jolted a society that had been taught to hide disability.",
      "The purpose has not changed since: to help learners become self-dependent, to bring them into the mainstream of social life, and to provide rehabilitation — work the organisation describes as going on round the clock.",
    ],
    campusImageUrl: "",
    campusImageAlt: "The organisation's campus building with a ramped, accessible entrance and courtyard",
    mission:
      "The all-round development and rehabilitation of children and young people with intellectual and developmental disabilities — through education, skill training and awareness — so that they can join the mainstream of society.",
    vision:
      "A community in which every individual with an intellectual disability is identified early, taught well, skilled for work, and included as a contributor.",
    philosophy:
      "Begin with what a person can do. Build from there — patiently, with the family alongside.",
  },
  stats: {
    items: facts.map((f) => ({ value: f.value, label: f.label })),
  },
  donate_details: {
    heroEyebrow: "Give with purpose",
    heroTitle: "Help create opportunities, skills and independence.",
    heroLead:
      "Your contribution supports special education, residential care, rehabilitation and the vocational workshop where training turns into earning.",
    upiId: org.bank.upiId,
    upiQrUrl: null,
    accountName: org.bank.accountName,
    bankName: org.bank.bankName,
    accountNumber: org.bank.accountNumber,
    ifsc: org.bank.ifsc,
    branch: org.bank.branch,
    societyPan: org.bank.societyPan,
    corporateEmail: org.corporateEmail,
    popupEnabled: true,
    popupTitle: "Help children learn, work & live with dignity",
    popupDescription: `Every contribution funds special education, residential care and vocational training at ${org.shortName}.`,
  },
  contact_info: {
    heroEyebrow: "Contact",
    heroTitle: "Talk to the people who run the school.",
    heroLead:
      "Families, donors, partners and volunteers all reach the same office. Call, message on WhatsApp, write, or simply come and see the campus.",
    orgName: org.name,
    shortName: org.shortName,
    legalName: org.legalName,
    summary: org.summary,
    headerTagline: org.headerTagline,
    societyRegistration: org.societyRegistration,
    phones: [...org.phones],
    niramayaPhone: org.niramayaPhone,
    whatsapp: org.whatsapp,
    emails: [...org.emails],
    headerEmails: [...org.headerEmails],
    addressLine1: org.address.line1,
    addressLine2: org.address.line2,
    region: org.address.region,
    postalCode: org.address.postalCode,
    country: org.address.country,
    hours: org.hours,
    mapQuery: org.mapQuery,
    facebook: org.social.facebook,
    twitter: org.social.twitter,
    instagram: "",
    youtube: "",
  },
};

function mergeSection<T extends Record<string, unknown>>(defaults: T, raw: unknown): T {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return defaults;
  const record = raw as Record<string, unknown>;
  const merged: Record<string, unknown> = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (key in record && record[key] !== undefined) {
      merged[key] = record[key];
    }
  }
  return merged as T;
}

export function resolveSiteImage(storedUrl: string | null | undefined, fallback: string): string {
  if (!storedUrl) return fallback;
  return mediaUrl(storedUrl) ?? fallback;
}

export async function fetchSiteContent(): Promise<SiteContentMap> {
  try {
    const { data, error } = await supabase
      .from("site_content")
      .select("section_key, content");

    if (error || !data) {
      return defaultSiteContent;
    }

    const byKey = new Map<string, unknown>();
    for (const row of data) {
      byKey.set(row.section_key, row.content);
    }

    return {
      hero: mergeSection(defaultSiteContent.hero, byKey.get("hero")),
      about: mergeSection(defaultSiteContent.about, byKey.get("about")),
      stats: mergeSection(defaultSiteContent.stats, byKey.get("stats")),
      donate_details: mergeSection(defaultSiteContent.donate_details, byKey.get("donate_details")),
      contact_info: mergeSection(defaultSiteContent.contact_info, byKey.get("contact_info")),
    };
  } catch {
    return defaultSiteContent;
  }
}

export async function saveSiteContentSection<K extends SiteSectionKey>(
  sectionKey: K,
  content: SiteContentMap[K],
  updatedBy?: string,
): Promise<void> {
  const { error } = await supabase.from("site_content").upsert(
    {
      section_key: sectionKey,
      content: content as unknown as NonNullable<Json>,
      updated_by: updatedBy ?? null,
    },
    { onConflict: "section_key" },
  );
  if (error) {
    throw new Error(error.message);
  }
}

export async function uploadSiteAsset(file: File, folder = "general"): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `${folder}/${crypto.randomUUID()}-${safeName}`;

  const { error } = await supabase.storage
    .from("site-assets")
    .upload(path, file, { upsert: false });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
  return data.publicUrl;
}

type SiteContentContextValue = {
  content: SiteContentMap;
  isLoading: boolean;
  isFromDatabase: boolean;
  refresh: () => Promise<void>;
  heroImage: string;
  whoWeSupportImage: string;
  campusImage: string;
  upiQrImage: string | null;
  primaryPhone: string;
  primaryPhoneHref: string;
  mapsEmbedUrl: string;
  mapsLinkUrl: string;
  whatsappUrl: (message?: string) => string;
  cmsPages: Record<string, CmsPage>;
};

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

function buildDerivedValue(
  content: SiteContentMap,
  isLoading: boolean,
  isFromDatabase: boolean,
  refresh: () => Promise<void>,
  cmsPages: Record<string, CmsPage> = {},
): SiteContentContextValue {
  const phones = content.contact_info.phones.filter(Boolean);
  const primaryPhone = phones[0] ?? org.phones[0] ?? "";
  const primaryPhoneHref = `tel:${primaryPhone.replace(/\s/g, "")}`;
  const mapQuery = content.contact_info.mapQuery || org.mapQuery;
  const whatsappNumber = (content.contact_info.whatsapp || org.whatsapp).replace(/[^0-9]/g, "");

  return {
    content,
    isLoading,
    isFromDatabase,
    refresh,
    heroImage: resolveSiteImage(content.hero.imageUrl, images.heroHandloom),
    whoWeSupportImage: resolveSiteImage(content.hero.whoWeSupportImageUrl, images.classroom),
    campusImage: resolveSiteImage(content.about.campusImageUrl, images.campus),
    upiQrImage: content.donate_details.upiQrUrl
      ? (mediaUrl(content.donate_details.upiQrUrl) ?? content.donate_details.upiQrUrl)
      : org.bank.upiQrUrl,
    primaryPhone,
    primaryPhoneHref,
    mapsEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`,
    mapsLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`,
    whatsappUrl: (
      msg = "Hello, I would like to know more about Dr. Annie Besant Special School.",
    ) => `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg)}`,
    cmsPages,
  };
}

export function SiteContentProvider({
  children,
  initialCmsPages = {},
}: {
  children: ReactNode;
  initialCmsPages?: Record<string, CmsPage>;
}) {
  const queryClient = useQueryClient();
  const { data, isLoading, isFetched } = useQuery({
    queryKey: ["site-content"],
    queryFn: fetchSiteContent,
    staleTime: 60_000,
    retry: false,
  });

  const value = useMemo(
    () =>
      buildDerivedValue(
        data ?? defaultSiteContent,
        isLoading,
        isFetched && Boolean(data),
        async () => {
          await queryClient.invalidateQueries({ queryKey: ["site-content"] });
        },
        initialCmsPages,
      ),
    [data, initialCmsPages, isFetched, isLoading, queryClient],
  );

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (ctx) return ctx;
  return buildDerivedValue(defaultSiteContent, false, false, async () => {});
}
