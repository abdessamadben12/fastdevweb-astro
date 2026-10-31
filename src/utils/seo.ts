/*
  Structured data (schema.org JSON-LD) helpers.
  Every page gets Organization + WebSite; pages add their own nodes
  (Service, FAQPage, BreadcrumbList, BlogPosting...) through the `jsonLd` prop.
*/
import siteData from "../data/siteData.json";
import { contact } from "../data/contact";
import type { Lang } from "../i18n/ui";

export type JsonLd = Record<string, unknown>;

export const SITE = siteData.url;
export const abs = (path: string) => new URL(path, SITE).toString();

const ORG_ID = `${SITE}/#organization`;
const WEBSITE_ID = `${SITE}/#website`;

export function organization(): JsonLd {
  return {
    "@type": ["Organization", "ProfessionalService"],
    "@id": ORG_ID,
    name: siteData.name,
    url: SITE,
    logo: abs(siteData.logo),
    image: abs(siteData.image.src),
    description: siteData.description,
    telephone: contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Maarif",
      addressLocality: siteData.address.locality,
      addressRegion: siteData.address.region,
      addressCountry: siteData.address.country,
    },
    areaServed: ["MA", "FR", "BE", "Worldwide"],
    knowsLanguage: ["en", "fr"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "sales",
      telephone: contact.phone,
      availableLanguage: ["English", "French"],
    },
    sameAs: Object.values(contact.socials),
  };
}

export function website(lang: Lang): JsonLd {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: SITE,
    name: siteData.name,
    inLanguage: lang,
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): JsonLd {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function service(opts: {
  name: string;
  description: string;
  path: string;
  image: string;
  serviceType: string;
  lang: Lang;
}): JsonLd {
  return {
    "@type": "Service",
    "@id": `${abs(opts.path)}#service`,
    name: opts.name,
    serviceType: opts.serviceType,
    description: opts.description,
    url: abs(opts.path),
    image: abs(opts.image),
    inLanguage: opts.lang,
    provider: { "@id": ORG_ID },
    areaServed: "Worldwide",
  };
}

export function faqPage(faq: { q: string; a: string }[]): JsonLd {
  return {
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

export function blogPosting(opts: {
  title: string;
  description: string;
  path: string;
  image: string;
  date: string;
  updated?: string;
  author: string;
  lang: Lang;
}): JsonLd {
  return {
    "@type": "BlogPosting",
    headline: opts.title,
    description: opts.description,
    image: abs(opts.image),
    datePublished: opts.date,
    dateModified: opts.updated ?? opts.date,
    inLanguage: opts.lang,
    mainEntityOfPage: abs(opts.path),
    author: { "@type": "Organization", name: opts.author, url: SITE },
    publisher: { "@id": ORG_ID },
  };
}

/* One <script type="application/ld+json"> with a @graph, safe against "</script>" */
export function renderJsonLd(nodes: JsonLd[]): string {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": nodes });
  return json.replace(/</g, "\\u003c");
}
