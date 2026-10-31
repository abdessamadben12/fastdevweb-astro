import c1 from "../assets/pics/card-pic1.png";
import c2 from "../assets/pics/card-pic2.png";
import c3 from "../assets/pics/card-pic3.png";
import c4 from "../assets/pics/card-pic4.png";
import c5 from "../assets/pics/card-pic5.png";
import c6 from "../assets/pics/card-pic6.png";
import type { Lang } from "../i18n/ui";

import { guides } from "./posts-guides";

/*
  Content blocks (rendered by src/views/BlogPostPage.astro):
  - "## Title"              -> subheading (h2), "### Title" -> h3
  - "- item"                -> bullet list (consecutive items are grouped)
  - "**text**"              -> bold
  - "[text](/services/seo)" -> internal link, the language prefix is added automatically
  Optional: seoTitle (<title>, under 60 characters) and faq (shown + FAQPage schema).
*/
type PostText = {
  title: string;
  seoTitle?: string;
  excerpt: string;
  category: string;
  content: string[];
  faq?: { q: string; a: string }[];
};

export type PostEntry = {
  slug: string;
  date: string;
  /* Last significant update (YYYY-MM-DD), shown and sent to Google as dateModified */
  updated?: string;
  readTime: string;
  author: string;
  img: ImageMetadata;
  /* Service slugs from src/data/services.ts, shown as "Related services" */
  services: string[];
} & Record<Lang, PostText>;

export type Post = Omit<PostEntry, Lang> & PostText;

const legacy: PostEntry[] = [
  {
    slug: "website-cost-morocco",
    date: "2026-10-20",
    readTime: "6 min",
    author: "FastDevWeb Team",
    img: c5,
    services: ["web-development", "ecommerce", "maintenance-hosting"],
    en: {
      title: "How much does a website cost in Morocco in 2026?",
      excerpt:
        "Showcase site, online store or web app: what really drives the price of a website in Morocco, and how to plan your budget.",
      category: "Development",
      content: [
        "It is the first question every business owner in Casablanca, Rabat or Marrakech asks us: how much does a website cost? The honest answer is that it depends on what the site must do. Here are the factors that really make the price.",
        "## 1. The type of website",
        "A one-page landing page, a showcase site of a few pages, an [online store](/services/ecommerce) or a custom web application do not require the same work. The more features and pages, the more design and development time.",
        "## 2. Custom design or template",
        "A template is cheaper but looks like thousands of other sites. A custom [UI/UX design](/services/ui-ux-design) reflects your brand and is built to turn visitors into clients.",
        "## 3. Features and integrations",
        "Online payment, booking, multilingual content (French, English, Arabic), a blog or a connection to your CRM all add development time. Our [web development](/services/web-development) team estimates each feature separately so you only pay for what you need.",
        "## 4. Hosting, maintenance and security",
        "A website is not finished on launch day. Updates, backups and monitoring keep it fast and secure. That is why we offer [maintenance and hosting](/services/maintenance-hosting) plans with every project.",
        "## Our advice",
        "Start with the essentials, launch quickly, then improve the site based on real data. You can compare our packages on the [services page](/services#pricing), or [request a free quote](/#quote): we reply within 24 hours.",
      ],
    },
    fr: {
      title: "Combien coûte un site web au Maroc en 2026 ?",
      excerpt:
        "Site vitrine, boutique en ligne ou application web : ce qui fait vraiment le prix d'un site au Maroc, et comment prévoir votre budget.",
      category: "Développement",
      content: [
        "C'est la première question que nous posent les entrepreneurs de Casablanca, Rabat ou Marrakech : combien coûte un site web ? La réponse honnête : tout dépend de ce que le site doit faire. Voici les éléments qui font réellement le prix.",
        "## 1. Le type de site",
        "Une page d'atterrissage, un site vitrine de quelques pages, une [boutique en ligne](/services/ecommerce) ou une application web sur mesure ne demandent pas le même travail. Plus il y a de pages et de fonctionnalités, plus le temps de design et de développement augmente.",
        "## 2. Design sur mesure ou modèle",
        "Un modèle coûte moins cher mais ressemble à des milliers d'autres sites. Un [design UI/UX](/services/ui-ux-design) sur mesure reflète votre marque et est pensé pour transformer vos visiteurs en clients.",
        "## 3. Fonctionnalités et intégrations",
        "Paiement en ligne, réservation, contenu multilingue (français, anglais, arabe), blog ou connexion à votre CRM : chaque fonctionnalité ajoute du développement. Notre équipe de [développement web](/services/web-development) chiffre chaque fonctionnalité séparément pour que vous ne payiez que ce dont vous avez besoin.",
        "## 4. Hébergement, maintenance et sécurité",
        "Un site n'est pas terminé le jour de sa mise en ligne. Mises à jour, sauvegardes et surveillance le gardent rapide et sécurisé. C'est pourquoi nous proposons des formules de [maintenance et hébergement](/services/maintenance-hosting) avec chaque projet.",
        "## Notre conseil",
        "Commencez par l'essentiel, lancez vite, puis améliorez le site à partir de données réelles. Comparez nos formules sur la [page services](/services#pricing) ou [demandez un devis gratuit](/#quote) : nous répondons sous 24 heures.",
      ],
    },
  },
  {
    slug: "create-online-store-morocco",
    date: "2026-10-16",
    readTime: "7 min",
    author: "FastDevWeb Team",
    img: c2,
    services: ["ecommerce", "seo", "social-media"],
    en: {
      title: "Creating an online store in Morocco: the complete guide",
      excerpt:
        "Payments, delivery, mobile experience and marketing: the steps to launch an online store that sells in Morocco.",
      category: "E-commerce",
      content: [
        "E-commerce is growing fast in Morocco, and more and more customers order directly from their phone. Launching an online store is a great opportunity, as long as it is done right.",
        "## Choose the right platform",
        "Depending on your catalog and budget, a ready-made solution or a custom store can be the best choice. Our [e-commerce solutions](/services/ecommerce) are built around your products, your stock and your way of selling.",
        "## Offer the payments your clients use",
        "Card payment, cash on delivery and bank transfer: Moroccan customers expect choice. Cash on delivery is still very popular and must be handled cleanly in your order process.",
        "## Think mobile first",
        "Most visits come from smartphones. Fast pages, large buttons and a short checkout make the difference. Read why [website speed matters](/blog/why-website-speed-matters) for your sales.",
        "## Get visitors to your store",
        "A store without traffic does not sell. Combine [SEO](/services/seo) to appear on Google with [social media marketing](/services/social-media) on Instagram and Facebook, where your clients already spend their time.",
        "## Ready to sell online?",
        "We support you from the product catalog to the first orders. [Contact us](/#contact) to talk about your project.",
      ],
    },
    fr: {
      title: "Créer une boutique en ligne au Maroc : le guide complet",
      excerpt:
        "Paiement, livraison, expérience mobile et marketing : les étapes pour lancer une boutique en ligne qui vend au Maroc.",
      category: "E-commerce",
      content: [
        "Le e-commerce progresse vite au Maroc et de plus en plus de clients commandent directement depuis leur téléphone. Lancer une boutique en ligne est une belle opportunité, à condition de bien la construire.",
        "## Choisir la bonne plateforme",
        "Selon votre catalogue et votre budget, une solution clé en main ou une boutique sur mesure peut être le meilleur choix. Nos [solutions e-commerce](/services/ecommerce) sont construites autour de vos produits, de votre stock et de votre façon de vendre.",
        "## Proposer les paiements de vos clients",
        "Carte bancaire, paiement à la livraison, virement : les clients marocains veulent le choix. Le paiement à la livraison reste très utilisé et doit être bien géré dans votre processus de commande.",
        "## Penser mobile d'abord",
        "La majorité des visites viennent du smartphone. Des pages rapides, de grands boutons et une commande courte font la différence. Découvrez pourquoi [la vitesse d'un site](/blog/why-website-speed-matters) compte pour vos ventes.",
        "## Attirer des visiteurs",
        "Une boutique sans trafic ne vend pas. Combinez le [référencement SEO](/services/seo) pour apparaître sur Google et le [marketing sur les réseaux sociaux](/services/social-media) sur Instagram et Facebook, là où vos clients passent déjà leur temps.",
        "## Prêt à vendre en ligne ?",
        "Nous vous accompagnons du catalogue produits jusqu'aux premières commandes. [Contactez-nous](/#contact) pour parler de votre projet.",
      ],
    },
  },
  {
    slug: "mobile-app-or-website",
    date: "2026-10-12",
    readTime: "5 min",
    author: "FastDevWeb Team",
    img: c4,
    services: ["mobile-apps", "web-development", "ui-ux-design"],
    en: {
      title: "Mobile app or website: what should your business choose?",
      excerpt:
        "A website, a mobile application or both? Compare cost, reach and use cases to make the right investment.",
      category: "Mobile",
      content: [
        "Many clients ask us whether they need a mobile application or whether a website is enough. Both have strengths: the right choice depends on how your clients will use your product.",
        "## When a website is enough",
        "To present your business, be found on Google and receive contact requests, a fast and responsive website is the best start. It works on every device without installation. See our [web development](/services/web-development) service.",
        "## When a mobile app makes sense",
        "If your clients use your service often (orders, loyalty program, booking, notifications), a [mobile application](/services/mobile-apps) offers a smoother experience and keeps you on their home screen.",
        "## The user experience comes first",
        "Website or app, success depends on a clear and simple interface. That is the role of [UI/UX design](/services/ui-ux-design): understanding your users before writing code. Read our tips on [design that converts](/blog/ui-ux-design-that-converts).",
        "## Our recommendation",
        "Most businesses start with a website, then add an app once usage grows. Not sure? [Ask us](/#contact), we will help you choose honestly.",
      ],
    },
    fr: {
      title: "Application mobile ou site web : que choisir pour votre entreprise ?",
      excerpt:
        "Un site web, une application mobile ou les deux ? Comparez coût, visibilité et usages pour faire le bon investissement.",
      category: "Mobile",
      content: [
        "Beaucoup de clients nous demandent s'ils ont besoin d'une application mobile ou si un site web suffit. Les deux ont leurs atouts : le bon choix dépend de la façon dont vos clients utiliseront votre service.",
        "## Quand un site web suffit",
        "Pour présenter votre activité, être trouvé sur Google et recevoir des demandes de contact, un site rapide et responsive est le meilleur point de départ. Il fonctionne sur tous les appareils, sans installation. Découvrez notre service de [développement web](/services/web-development).",
        "## Quand une application a du sens",
        "Si vos clients utilisent souvent votre service (commandes, fidélité, réservation, notifications), une [application mobile](/services/mobile-apps) offre une expérience plus fluide et vous place sur leur écran d'accueil.",
        "## L'expérience utilisateur avant tout",
        "Site ou application, le succès dépend d'une interface claire et simple. C'est le rôle du [design UI/UX](/services/ui-ux-design) : comprendre vos utilisateurs avant d'écrire du code. Lisez nos conseils pour un [design qui convertit](/blog/ui-ux-design-that-converts).",
        "## Notre recommandation",
        "La plupart des entreprises commencent par un site web, puis ajoutent une application quand l'usage augmente. Vous hésitez ? [Demandez-nous](/#contact), nous vous aiderons à choisir en toute transparence.",
      ],
    },
  },
  {
    slug: "social-media-clients-morocco",
    date: "2026-10-05",
    readTime: "5 min",
    author: "FastDevWeb Team",
    img: c3,
    services: ["social-media", "seo"],
    en: {
      title: "Social media: how to attract clients in Morocco",
      excerpt:
        "Instagram, Facebook, TikTok, WhatsApp: practical tips to turn your social media into a real source of clients.",
      category: "Marketing",
      content: [
        "In Morocco, Instagram, Facebook and WhatsApp are often the first place where clients discover a brand. Being present is not enough: you need a clear strategy.",
        "## Pick the right networks",
        "You do not have to be everywhere. Instagram works well for fashion, food and tourism, LinkedIn for B2B services. Our [social media marketing](/services/social-media) team helps you focus on the networks your clients really use.",
        "## Publish regularly and with quality",
        "A simple calendar, consistent visuals and useful content build trust over time. Short videos usually get the most reach.",
        "## Send traffic to your website",
        "Social media brings attention, your website turns it into sales or contact requests. Make sure every post leads to a fast page with a clear action, and support it with good [SEO](/services/seo).",
        "## Reply quickly",
        "Many clients write on WhatsApp or in private messages before buying. A fast answer often wins the sale. [Talk to us](/#contact) to build your social media plan.",
      ],
    },
    fr: {
      title: "Réseaux sociaux : comment attirer des clients au Maroc",
      excerpt:
        "Instagram, Facebook, TikTok, WhatsApp : des conseils concrets pour faire de vos réseaux sociaux une vraie source de clients.",
      category: "Marketing",
      content: [
        "Au Maroc, Instagram, Facebook et WhatsApp sont souvent le premier endroit où les clients découvrent une marque. Être présent ne suffit pas : il faut une stratégie claire.",
        "## Choisir les bons réseaux",
        "Inutile d'être partout. Instagram fonctionne très bien pour la mode, la restauration et le tourisme, LinkedIn pour les services B2B. Notre équipe [marketing réseaux sociaux](/services/social-media) vous aide à vous concentrer sur les réseaux que vos clients utilisent vraiment.",
        "## Publier régulièrement et avec qualité",
        "Un calendrier simple, des visuels cohérents et du contenu utile créent la confiance dans la durée. Les vidéos courtes obtiennent généralement le plus de portée.",
        "## Diriger le trafic vers votre site",
        "Les réseaux attirent l'attention, votre site la transforme en ventes ou en demandes de contact. Chaque publication doit mener vers une page rapide avec une action claire, soutenue par un bon [référencement SEO](/services/seo).",
        "## Répondre vite",
        "Beaucoup de clients écrivent sur WhatsApp ou en message privé avant d'acheter. Une réponse rapide fait souvent la vente. [Parlons-en](/#contact) pour construire votre plan réseaux sociaux.",
      ],
    },
  },
  {
    slug: "why-website-speed-matters",
    date: "2026-09-30",
    readTime: "5 min",
    author: "FastDevWeb Team",
    img: c6,
    services: ["web-development", "maintenance-hosting"],
    en: {
      title: "Why website speed matters more than ever",
      excerpt:
        "A one second delay can cost you conversions. Here is how we build sites that load almost instantly.",
      category: "Performance",
      content: [
        "Visitors expect pages to load in under two seconds. Every extra second increases the bounce rate and reduces the chance that a visitor becomes a customer.",
        "## How we build fast websites",
        "At FastDevWeb we start every [web development](/services/web-development) project with performance in mind: static generation when possible, optimized images, minimal JavaScript and a global CDN.",
        "## Speed helps your Google ranking",
        "Google uses loading speed (Core Web Vitals) as a ranking signal. A fast site is a strong base for [SEO](/services/seo), as explained in our article on [SEO basics](/blog/seo-basics-for-new-websites).",
        "## Keep it fast over time",
        "New images, plugins and content can slow a site down. Our [maintenance and hosting](/services/maintenance-hosting) plans include regular performance checks so your site stays fast after launch.",
      ],
    },
    fr: {
      title: "Pourquoi la vitesse d'un site compte plus que jamais",
      excerpt:
        "Une seconde de retard peut vous coûter des conversions. Voici comment nous créons des sites qui se chargent presque instantanément.",
      category: "Performance",
      content: [
        "Les visiteurs s'attendent à ce qu'une page se charge en moins de deux secondes. Chaque seconde supplémentaire augmente le taux de rebond et réduit les chances de transformer un visiteur en client.",
        "## Comment nous créons des sites rapides",
        "Chez FastDevWeb, chaque projet de [développement web](/services/web-development) commence par la performance : génération statique quand c'est possible, images optimisées, JavaScript minimal et CDN mondial.",
        "## La vitesse aide votre référencement",
        "Google utilise la vitesse de chargement (Core Web Vitals) comme critère de classement. Un site rapide est une base solide pour le [SEO](/services/seo), comme expliqué dans notre article sur [les bases du SEO](/blog/seo-basics-for-new-websites).",
        "## Rester rapide dans la durée",
        "Nouvelles images, extensions et contenus peuvent ralentir un site. Nos formules de [maintenance et hébergement](/services/maintenance-hosting) incluent des contrôles de performance réguliers pour que votre site reste rapide après sa mise en ligne.",
      ],
    },
  },
  {
    slug: "choosing-the-right-tech-stack",
    date: "2026-09-22",
    readTime: "7 min",
    author: "FastDevWeb Team",
    img: c5,
    services: ["web-development", "mobile-apps"],
    en: {
      title: "Choosing the right tech stack for your project",
      excerpt:
        "Astro, Next.js, Laravel or a headless CMS? We explain how we pick the best tools for each client.",
      category: "Development",
      content: [
        "There is no single best framework. The right stack depends on your content, your budget, your team and how the project will grow.",
        "## Content websites",
        "For content-driven sites we love Astro for its speed: pages are generated in advance and load instantly. It is the stack behind most of our [web development](/services/web-development) projects.",
        "## Web and mobile applications",
        "For complex web apps, React-based frameworks and a solid API layer are often the best fit. The same API can then power a [mobile application](/services/mobile-apps).",
        "## A choice made together",
        "We always discuss these trade-offs with you before writing the first line of code, so the solution stays maintainable for years. Wondering about [the cost of a website](/blog/website-cost-morocco)? Read our guide.",
      ],
    },
    fr: {
      title: "Choisir la bonne stack technique pour votre projet",
      excerpt:
        "Astro, Next.js, Laravel ou un CMS headless ? Nous expliquons comment nous choisissons les meilleurs outils pour chaque client.",
      category: "Développement",
      content: [
        "Il n'existe pas de framework idéal pour tout. La bonne stack dépend de votre contenu, de votre budget, de votre équipe et de l'évolution prévue du projet.",
        "## Sites de contenu",
        "Pour les sites de contenu, nous adorons Astro pour sa rapidité : les pages sont générées à l'avance et s'affichent instantanément. C'est la base de la plupart de nos projets de [développement web](/services/web-development).",
        "## Applications web et mobiles",
        "Pour les applications web complexes, les frameworks basés sur React et une API solide sont souvent le meilleur choix. La même API peut ensuite alimenter une [application mobile](/services/mobile-apps).",
        "## Un choix fait ensemble",
        "Nous discutons toujours de ces compromis avec vous avant d'écrire la première ligne de code, pour que la solution reste maintenable pendant des années. Vous vous demandez [combien coûte un site web](/blog/website-cost-morocco) ? Lisez notre guide.",
      ],
    },
  },
  {
    slug: "seo-basics-for-new-websites",
    date: "2026-09-12",
    readTime: "4 min",
    author: "FastDevWeb Team",
    img: c1,
    services: ["seo", "web-development"],
    en: {
      title: "SEO basics every new website should have",
      excerpt:
        "Meta tags, structured data, sitemaps and clean URLs: the essentials to get found on Google.",
      category: "SEO",
      content: [
        "A beautiful website is useless if nobody can find it. Technical SEO is the foundation that lets search engines understand your pages.",
        "## The technical essentials",
        "Every site we deliver includes descriptive titles, meta descriptions, Open Graph tags, JSON-LD structured data and an XML sitemap. Discover our full [SEO service](/services/seo).",
        "## Local SEO",
        "For a business in Casablanca or anywhere in Morocco, a Google Business Profile and pages targeting your city help you appear in local searches.",
        "## Content and speed",
        "Combined with [fast loading times](/blog/why-website-speed-matters) and quality content, these basics give your business a strong start in search results. [Ask for an SEO audit](/#quote-seo) of your current site.",
      ],
    },
    fr: {
      title: "Les bases du SEO pour tout nouveau site",
      excerpt:
        "Balises meta, données structurées, sitemap et URL propres : l'essentiel pour être trouvé sur Google.",
      category: "SEO",
      content: [
        "Un beau site ne sert à rien si personne ne le trouve. Le SEO technique est la base qui permet aux moteurs de recherche de comprendre vos pages.",
        "## Les essentiels techniques",
        "Chaque site que nous livrons comprend des titres descriptifs, des meta descriptions, des balises Open Graph, des données structurées JSON-LD et un sitemap XML. Découvrez notre [service SEO](/services/seo) complet.",
        "## Le référencement local",
        "Pour une entreprise à Casablanca ou ailleurs au Maroc, une fiche Google Business Profile et des pages ciblant votre ville vous aident à apparaître dans les recherches locales.",
        "## Contenu et vitesse",
        "Associées à un [chargement rapide](/blog/why-website-speed-matters) et à un contenu de qualité, ces bases offrent à votre entreprise un bon départ dans les résultats de recherche. [Demandez un audit SEO](/#quote-seo) de votre site actuel.",
      ],
    },
  },
  {
    slug: "ui-ux-design-that-converts",
    date: "2026-08-30",
    readTime: "6 min",
    author: "FastDevWeb Team",
    img: c3,
    services: ["ui-ux-design", "web-development"],
    en: {
      title: "UI/UX design that turns visitors into clients",
      excerpt:
        "Good design is not only about looks. Learn the principles we use to guide users toward action.",
      category: "Design",
      content: [
        "Great interfaces are clear, consistent and focused on one goal per page. Users should always know where they are and what to do next.",
        "## Test before you build",
        "We prototype key screens early, test them with real users and iterate before development starts. It is at the heart of our [UI/UX design](/services/ui-ux-design) service.",
        "## Small details, big results",
        "Clear calls to action, readable typography and accessible colors make a measurable difference in conversion rates. They are then implemented with care by our [web development](/services/web-development) team.",
        "## Going further",
        "Hesitating between a website and an app? Read our comparison [mobile app or website](/blog/mobile-app-or-website).",
      ],
    },
    fr: {
      title: "Un design UI/UX qui transforme les visiteurs en clients",
      excerpt:
        "Un bon design ne se limite pas à l'esthétique. Découvrez les principes que nous utilisons pour guider les utilisateurs vers l'action.",
      category: "Design",
      content: [
        "Les meilleures interfaces sont claires, cohérentes et centrées sur un seul objectif par page. L'utilisateur doit toujours savoir où il se trouve et quoi faire ensuite.",
        "## Tester avant de développer",
        "Nous prototypons les écrans clés très tôt, les testons avec de vrais utilisateurs et itérons avant de commencer le développement. C'est le cœur de notre service de [design UI/UX](/services/ui-ux-design).",
        "## Petits détails, grands résultats",
        "Des appels à l'action clairs, une typographie lisible et des couleurs accessibles font une différence mesurable sur les taux de conversion. Ils sont ensuite intégrés avec soin par notre équipe de [développement web](/services/web-development).",
        "## Aller plus loin",
        "Vous hésitez entre un site et une application ? Lisez notre comparatif [application mobile ou site web](/blog/mobile-app-or-website).",
      ],
    },
  },
];

/* New guides first; a guide with the slug of an older post replaces it (same URL) */
const entries: PostEntry[] = [
  ...guides.filter((g) => !legacy.some((l) => l.slug === g.slug)),
  ...legacy.map((l) => guides.find((g) => g.slug === l.slug) ?? l),
];

export function getPosts(lang: Lang): Post[] {
  return entries.map(({ en, fr, ...rest }) => ({
    ...rest,
    ...(lang === "fr" ? fr : en),
  }));
}

export const formatDate = (date: string, lang: Lang) =>
  new Date(date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
