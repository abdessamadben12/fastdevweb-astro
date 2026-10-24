/*
  FastDevWeb packs and prices (MAD). One source for the /devis landing page
  and the pricing section of /services: change a price here and both follow.
*/
import type { Lang } from "../i18n/ui";

export type PackId = "starter" | "pro" | "custom";

export type Pack = {
  id: PackId;
  name: string;
  /* Price in MAD; `from` = "dès / from" before the price */
  price: number;
  from?: boolean;
  tagline: string;
  badge: string;
  features: string[];
  featured?: boolean;
};

const packs: Record<Lang, Pack[]> = {
  fr: [
    {
      id: "starter",
      name: "Starter",
      price: 2490,
      tagline: "Le site métier pour être trouvé et contacté.",
      badge: "Pour démarrer",
      features: [
        "Site de 1 à 3 pages, adapté mobile",
        "Boutons WhatsApp et appel direct",
        "Fiche Google Business offerte",
        "Domaine + hébergement la 1ʳᵉ année",
        "Livré en 5 jours",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      price: 4990,
      tagline: "Pour gagner des clients sur Google.",
      badge: "Recommandé",
      featured: true,
      features: [
        "Tout le pack Starter",
        "Site de 5 à 7 pages",
        "SEO local + Google Maps",
        "Bilingue français + arabe",
        "Formulaire de devis + textes rédigés",
      ],
    },
    {
      id: "custom",
      name: "Sur mesure",
      price: 8900,
      from: true,
      tagline: "Pour les projets qui vont plus loin.",
      badge: "Projets avancés",
      features: [
        "Boutique en ligne",
        "Réservation et prise de rendez-vous",
        "Application web ou mobile",
        "Devis personnalisé",
      ],
    },
  ],
  en: [
    {
      id: "starter",
      name: "Starter",
      price: 2490,
      tagline: "A business website to get found and contacted.",
      badge: "To get started",
      features: [
        "1 to 3 pages, mobile-friendly",
        "WhatsApp and call buttons",
        "Google Business Profile included",
        "Domain + hosting for the 1st year",
        "Delivered in 5 days",
      ],
    },
    {
      id: "pro",
      name: "Pro",
      price: 4990,
      tagline: "To win customers on Google.",
      badge: "Recommended",
      featured: true,
      features: [
        "Everything in Starter",
        "5 to 7 pages",
        "Local SEO + Google Maps",
        "Bilingual French + Arabic",
        "Quote form + copywriting",
      ],
    },
    {
      id: "custom",
      name: "Custom",
      price: 8900,
      from: true,
      tagline: "For projects that go further.",
      badge: "Advanced projects",
      features: [
        "Online store",
        "Booking and appointments",
        "Web or mobile app",
        "Tailored quote",
      ],
    },
  ],
};

export const maintenance = {
  price: 990,
  fr: "Dès la 2ᵉ année : hébergement, mises à jour, sauvegardes et petites modifications.",
  en: "From the 2nd year: hosting, updates, backups and small changes.",
};

export const getPacks = (lang: Lang) => packs[lang];

/* "2 490 DH" / "from 8,900 MAD" */
export const formatPrice = (pack: Pick<Pack, "price" | "from">, lang: Lang) => {
  const n = pack.price.toLocaleString(lang === "fr" ? "fr-FR" : "en-US").replace(/ | /g, " ");
  const prefix = pack.from ? (lang === "fr" ? "dès " : "from ") : "";
  return `${prefix}${n} ${lang === "fr" ? "DH" : "MAD"}`;
};
