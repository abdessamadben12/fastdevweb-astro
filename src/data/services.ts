import type { Lang } from "../i18n/ui";

import webHero from "../assets/services/web-development-hero.jpg";
import webIcon from "../assets/services/web-development-icon.png";
import uxHero from "../assets/services/ui-ux-design-hero.jpg";
import uxIcon from "../assets/services/ui-ux-design-icon.png";
import shopHero from "../assets/services/ecommerce-hero.jpg";
import shopIcon from "../assets/services/ecommerce-icon.png";
import seoHero from "../assets/services/seo-hero.jpg";
import seoIcon from "../assets/services/seo-icon.png";
import mobileHero from "../assets/services/mobile-apps-hero.jpg";
import mobileIcon from "../assets/services/mobile-apps-icon.png";
import socialHero from "../assets/services/social-media-hero.jpg";
import socialIcon from "../assets/services/social-media-icon.png";
import hostHero from "../assets/services/maintenance-hosting-hero.jpg";
import hostIcon from "../assets/services/maintenance-hosting-icon.png";
import standHero from "../assets/services/exhibition-stands-hero.jpg";
import standIcon from "../assets/services/exhibition-stands-icon.png";

/* Visuals generated with ElevenLabs (GPT Image 2.5) in the FastDevWeb palette;
   exhibition stand visual rendered in 3D (three.js) in the same style */

type ServiceText = {
  /* Two-line title, same shape as the service cards */
  title: [string, string];
  /* <title> and meta description, tuned for search */
  seoTitle: string;
  seoDescription: string;
  tagline: string;
  intro: string;
  features: { title: string; text: string }[];
  deliverables: string[];
  faq: { q: string; a: string }[];
};

type ServiceEntry = {
  slug: string;
  hero: ImageMetadata;
  icon: ImageMetadata;
  /* Same list in every language, or one list per language */
  tech: string[] | Record<Lang, string[]>;
} & Record<Lang, ServiceText>;

export type Service = Omit<ServiceEntry, Lang | "tech"> & ServiceText & { tech: string[] };

const entries: ServiceEntry[] = [
  {
    slug: "web-development",
    hero: webHero,
    icon: webIcon,
    tech: ["Astro", "Next.js", "React", "Laravel", "Node.js", "Tailwind CSS"],
    en: {
      title: ["Web", "Development"],
      seoTitle: "Custom Website Development Services | FastDevWeb",
      seoDescription:
        "Fast, secure custom websites and web apps built with Astro, Next.js and Laravel. SEO-ready, responsive and easy to manage. Free quote from FastDevWeb.",
      tagline: "Fast, secure websites built on clean, modern code.",
      intro:
        "We design and build showcase sites, corporate websites and web applications that load in a blink, rank well on Google and are easy for your team to update. Every line of code is written to last.",
      features: [
        {
          title: "Performance first",
          text: "Static generation, optimized images and minimal JavaScript for Lighthouse scores in the green.",
        },
        {
          title: "Custom features",
          text: "Booking, quote forms, client areas, dashboards: we build the features your business actually needs.",
        },
        {
          title: "Easy to manage",
          text: "A simple CMS so you can edit pages, news and photos without touching any code.",
        },
        {
          title: "Responsive by default",
          text: "Pixel-perfect on phones, tablets and large screens, tested on real devices.",
        },
      ],
      deliverables: [
        "Technical specification & sitemap",
        "Responsive front-end and back-end",
        "CMS setup and training",
        "Analytics and contact forms",
        "Deployment on fast hosting",
      ],
      faq: [
        {
          q: "How long does a website take?",
          a: "A landing page takes about one week, a showcase site of 5–8 pages two to four weeks, and a web application depends on its scope.",
        },
        {
          q: "Will I be able to update the site myself?",
          a: "Yes. We connect a CMS and show you how to edit text, images and pages on your own.",
        },
      ],
    },
    fr: {
      title: ["Développement", "web"],
      seoTitle: "Création de site web sur mesure au Maroc | FastDevWeb",
      seoDescription:
        "Création de sites web et applications sur mesure : rapides, sécurisés, responsive et optimisés SEO. Agence web à Casablanca. Devis gratuit en 24 h.",
      tagline: "Des sites rapides et sécurisés, construits avec un code propre et moderne.",
      intro:
        "Nous concevons et développons des sites vitrines, sites d'entreprise et applications web qui se chargent en un clin d'œil, se positionnent bien sur Google et restent faciles à mettre à jour. Chaque ligne de code est pensée pour durer.",
      features: [
        {
          title: "Performance avant tout",
          text: "Génération statique, images optimisées et JavaScript minimal pour des scores Lighthouse au vert.",
        },
        {
          title: "Fonctionnalités sur mesure",
          text: "Réservation, demande de devis, espace client, tableau de bord : nous créons ce dont votre activité a vraiment besoin.",
        },
        {
          title: "Facile à gérer",
          text: "Un CMS simple pour modifier vos pages, actualités et photos sans toucher au code.",
        },
        {
          title: "Responsive par défaut",
          text: "Parfait sur mobile, tablette et grand écran, testé sur de vrais appareils.",
        },
      ],
      deliverables: [
        "Cahier des charges & arborescence",
        "Front-end et back-end responsive",
        "Installation du CMS et formation",
        "Statistiques et formulaires de contact",
        "Mise en ligne sur un hébergement rapide",
      ],
      faq: [
        {
          q: "Combien de temps faut-il pour créer un site ?",
          a: "Environ une semaine pour une page d'atterrissage, deux à quatre semaines pour un site vitrine de 5 à 8 pages ; une application web dépend de son périmètre.",
        },
        {
          q: "Pourrai-je modifier le site moi-même ?",
          a: "Oui. Nous installons un CMS et vous montrons comment modifier textes, images et pages en toute autonomie.",
        },
      ],
    },
  },
  {
    slug: "ui-ux-design",
    hero: uxHero,
    icon: uxIcon,
    tech: ["Figma", "FigJam", "Design systems", "Prototyping", "User testing"],
    en: {
      title: ["UI/UX", "Design"],
      seoTitle: "UI/UX Design Agency for Websites & Apps | FastDevWeb",
      seoDescription:
        "User research, wireframes, Figma prototypes and design systems for websites and mobile apps. Interfaces people love that turn visitors into clients.",
      tagline: "Interfaces people enjoy using — and that convert.",
      intro:
        "We turn your ideas into clear, beautiful interfaces. From wireframes to a complete design system, every screen is designed around your users and your business goals.",
      features: [
        {
          title: "User research",
          text: "We understand your audience and their journey before drawing a single pixel.",
        },
        {
          title: "Wireframes & prototypes",
          text: "Clickable Figma prototypes to validate ideas quickly, before development starts.",
        },
        {
          title: "Visual identity",
          text: "Colours, typography and components that make your brand instantly recognizable.",
        },
        {
          title: "Design system",
          text: "Reusable components and tokens so every new page stays consistent.",
        },
      ],
      deliverables: [
        "User journeys and wireframes",
        "High-fidelity mockups (desktop & mobile)",
        "Interactive Figma prototype",
        "Component library / design system",
        "Developer-ready handoff",
      ],
      faq: [
        {
          q: "Can you redesign my existing website?",
          a: "Yes. We audit your current site, identify friction points and propose a modern redesign that keeps what already works.",
        },
        {
          q: "Do I get the source files?",
          a: "Of course. You receive the full Figma file with all screens and components.",
        },
      ],
    },
    fr: {
      title: ["Design", "UI/UX"],
      seoTitle: "Agence design UI/UX – sites et applications | FastDevWeb",
      seoDescription:
        "Recherche utilisateur, wireframes, prototypes Figma et design system pour sites web et applications. Des interfaces qui transforment vos visiteurs en clients.",
      tagline: "Des interfaces agréables à utiliser — et qui convertissent.",
      intro:
        "Nous transformons vos idées en interfaces claires et élégantes. Des wireframes au design system complet, chaque écran est pensé pour vos utilisateurs et vos objectifs.",
      features: [
        {
          title: "Recherche utilisateur",
          text: "Nous comprenons votre public et son parcours avant de dessiner le moindre pixel.",
        },
        {
          title: "Wireframes & prototypes",
          text: "Des prototypes Figma cliquables pour valider vos idées rapidement, avant le développement.",
        },
        {
          title: "Identité visuelle",
          text: "Couleurs, typographies et composants qui rendent votre marque reconnaissable au premier coup d'œil.",
        },
        {
          title: "Design system",
          text: "Des composants réutilisables pour que chaque nouvelle page reste cohérente.",
        },
      ],
      deliverables: [
        "Parcours utilisateurs et wireframes",
        "Maquettes haute fidélité (desktop & mobile)",
        "Prototype Figma interactif",
        "Bibliothèque de composants / design system",
        "Livraison prête pour les développeurs",
      ],
      faq: [
        {
          q: "Pouvez-vous refaire le design de mon site actuel ?",
          a: "Oui. Nous auditons votre site, repérons les points de friction et proposons une refonte moderne qui garde ce qui fonctionne déjà.",
        },
        {
          q: "Est-ce que je récupère les fichiers sources ?",
          a: "Bien sûr. Vous recevez le fichier Figma complet avec tous les écrans et composants.",
        },
      ],
    },
  },
  {
    slug: "ecommerce",
    hero: shopHero,
    icon: shopIcon,
    tech: ["Shopify", "WooCommerce", "Stripe", "CMI", "PayPal", "Headless commerce"],
    en: {
      title: ["E-commerce", "Solutions"],
      seoTitle: "E-commerce Website Development | FastDevWeb",
      seoDescription:
        "Online stores on Shopify, WooCommerce or custom stacks: smooth checkout, secure payments and catalogue management. Launch a store that sells 24/7.",
      tagline: "Online stores that sell, day and night.",
      intro:
        "We build online stores that are fast, secure and simple to manage — from a small catalogue to thousands of products, with payments, shipping and stock all connected.",
      features: [
        {
          title: "Smooth checkout",
          text: "A short, reassuring checkout that reduces abandoned carts.",
        },
        {
          title: "Secure payments",
          text: "Card payments, cash on delivery and local gateways, configured and tested.",
        },
        {
          title: "Catalogue management",
          text: "Products, variants, stock and promotions managed from one simple back-office.",
        },
        {
          title: "Marketing ready",
          text: "Meta Pixel, Google Analytics and product feeds set up from day one.",
        },
      ],
      deliverables: [
        "Store design and product pages",
        "Payment and shipping configuration",
        "Product import and categories",
        "Order and stock notifications",
        "Back-office training",
      ],
      faq: [
        {
          q: "Which platform should I choose?",
          a: "It depends on your catalogue and budget. We advise you honestly between Shopify, WooCommerce or a custom solution.",
        },
        {
          q: "Can you migrate my existing store?",
          a: "Yes, we migrate products, customers and orders while preserving your SEO.",
        },
      ],
    },
    fr: {
      title: ["Solutions", "e-commerce"],
      seoTitle: "Création de site e-commerce au Maroc | FastDevWeb",
      seoDescription:
        "Boutiques en ligne Shopify, WooCommerce ou sur mesure : paiement sécurisé (CMI, carte, livraison), gestion du catalogue et tunnel d'achat fluide.",
      tagline: "Des boutiques en ligne qui vendent, jour et nuit.",
      intro:
        "Nous créons des boutiques en ligne rapides, sécurisées et simples à gérer — d'un petit catalogue à des milliers de produits, avec paiement, livraison et stock connectés.",
      features: [
        {
          title: "Tunnel d'achat fluide",
          text: "Un paiement court et rassurant qui réduit les paniers abandonnés.",
        },
        {
          title: "Paiements sécurisés",
          text: "Carte bancaire, paiement à la livraison et passerelles locales, configurés et testés.",
        },
        {
          title: "Gestion du catalogue",
          text: "Produits, variantes, stock et promotions depuis un back-office simple.",
        },
        {
          title: "Prêt pour le marketing",
          text: "Meta Pixel, Google Analytics et flux produits installés dès le premier jour.",
        },
      ],
      deliverables: [
        "Design de la boutique et fiches produits",
        "Configuration du paiement et de la livraison",
        "Import des produits et catégories",
        "Notifications de commandes et de stock",
        "Formation au back-office",
      ],
      faq: [
        {
          q: "Quelle plateforme choisir ?",
          a: "Cela dépend de votre catalogue et de votre budget. Nous vous conseillons honnêtement entre Shopify, WooCommerce ou une solution sur mesure.",
        },
        {
          q: "Pouvez-vous migrer ma boutique actuelle ?",
          a: "Oui, nous migrons produits, clients et commandes en préservant votre référencement.",
        },
      ],
    },
  },
  {
    slug: "seo",
    hero: seoHero,
    icon: seoIcon,
    tech: ["Google Search Console", "GA4", "Schema.org", "Core Web Vitals", "Local SEO"],
    en: {
      title: ["Search Engine", "Optimization"],
      seoTitle: "SEO Services – Rank Higher on Google | FastDevWeb",
      seoDescription:
        "Technical SEO audits, keyword strategy, content optimization and local SEO to bring steady organic traffic. Transparent monthly reports, no fake promises.",
      tagline: "Be found by the customers already searching for you.",
      intro:
        "We optimize your site so Google understands it, trusts it and shows it to the right people. Technical SEO, content and local search work together to bring you steady, free traffic.",
      features: [
        {
          title: "Technical audit",
          text: "Speed, indexing, structure and errors: we fix what holds your rankings back.",
        },
        {
          title: "Keyword strategy",
          text: "We target the searches that bring real customers, not just visitors.",
        },
        {
          title: "Content optimization",
          text: "Titles, descriptions and pages rewritten to rank and to convert.",
        },
        {
          title: "Local SEO",
          text: "Google Business Profile and local signals to win your city's searches.",
        },
      ],
      deliverables: [
        "Full SEO audit report",
        "Keyword map per page",
        "On-page and technical fixes",
        "Google Business Profile optimization",
        "Monthly ranking report",
      ],
      faq: [
        {
          q: "How fast will I see results?",
          a: "Technical fixes help within weeks; solid ranking gains usually take three to six months depending on competition.",
        },
        {
          q: "Do you guarantee first place on Google?",
          a: "Nobody can honestly guarantee a position. We commit to a clear method, transparent reports and measurable progress.",
        },
      ],
    },
    fr: {
      title: ["Référencement", "naturel (SEO)"],
      seoTitle: "Agence SEO – Référencement naturel au Maroc | FastDevWeb",
      seoDescription:
        "Audit SEO technique, stratégie de mots-clés, optimisation du contenu et SEO local pour un trafic Google régulier. Rapports mensuels transparents.",
      tagline: "Soyez trouvé par les clients qui vous cherchent déjà.",
      intro:
        "Nous optimisons votre site pour que Google le comprenne, lui fasse confiance et le montre aux bonnes personnes. SEO technique, contenu et référencement local travaillent ensemble pour un trafic gratuit et régulier.",
      features: [
        {
          title: "Audit technique",
          text: "Vitesse, indexation, structure et erreurs : nous corrigeons ce qui freine votre positionnement.",
        },
        {
          title: "Stratégie de mots-clés",
          text: "Nous ciblons les recherches qui amènent de vrais clients, pas seulement des visiteurs.",
        },
        {
          title: "Optimisation du contenu",
          text: "Titres, descriptions et pages réécrits pour se positionner et convertir.",
        },
        {
          title: "SEO local",
          text: "Fiche Google Business et signaux locaux pour gagner les recherches de votre ville.",
        },
      ],
      deliverables: [
        "Rapport d'audit SEO complet",
        "Plan de mots-clés par page",
        "Corrections techniques et on-page",
        "Optimisation de la fiche Google Business",
        "Rapport de positionnement mensuel",
      ],
      faq: [
        {
          q: "En combien de temps verrai-je des résultats ?",
          a: "Les corrections techniques aident en quelques semaines ; des gains solides prennent généralement trois à six mois selon la concurrence.",
        },
        {
          q: "Garantissez-vous la première place sur Google ?",
          a: "Personne ne peut honnêtement garantir une position. Nous nous engageons sur une méthode claire, des rapports transparents et des progrès mesurables.",
        },
      ],
    },
  },
  {
    slug: "mobile-apps",
    hero: mobileHero,
    icon: mobileIcon,
    tech: ["React Native", "Flutter", "PWA", "Firebase", "App Store", "Google Play"],
    en: {
      title: ["Mobile", "Applications"],
      seoTitle: "Mobile App Development (iOS & Android) | FastDevWeb",
      seoDescription:
        "Cross-platform iOS and Android apps and PWAs with React Native or Flutter: native feel, push notifications, APIs and store publication included.",
      tagline: "Your business in your customers' pockets.",
      intro:
        "We build iOS and Android apps — or progressive web apps — that are fast, intuitive and connected to your existing tools. From idea to store publication, we handle everything.",
      features: [
        {
          title: "One code, two platforms",
          text: "Cross-platform development to launch on iOS and Android at the same time.",
        },
        {
          title: "Native feel",
          text: "Smooth animations, offline mode and push notifications.",
        },
        {
          title: "Connected",
          text: "APIs, payments, maps and your back-office, all integrated.",
        },
        {
          title: "Store publication",
          text: "We prepare and publish your app on the App Store and Google Play.",
        },
      ],
      deliverables: [
        "App UX/UI design",
        "iOS and Android builds",
        "Admin panel / API",
        "Push notifications setup",
        "Store listing and publication",
      ],
      faq: [
        {
          q: "Do I need an app or a website?",
          a: "If your customers use your service often, an app makes sense. Otherwise a fast mobile website or a PWA is often enough — we will tell you honestly.",
        },
        {
          q: "Who owns the app?",
          a: "You do. The source code and store accounts belong to you.",
        },
      ],
    },
    fr: {
      title: ["Applications", "mobiles"],
      seoTitle: "Création d'application mobile iOS & Android | FastDevWeb",
      seoDescription:
        "Applications iOS et Android ou PWA avec React Native ou Flutter : sensation native, notifications push, API et publication sur les stores incluses.",
      tagline: "Votre entreprise dans la poche de vos clients.",
      intro:
        "Nous créons des applications iOS et Android — ou des applications web progressives — rapides, intuitives et connectées à vos outils. De l'idée à la publication sur les stores, nous gérons tout.",
      features: [
        {
          title: "Un code, deux plateformes",
          text: "Développement multiplateforme pour lancer sur iOS et Android en même temps.",
        },
        {
          title: "Sensation native",
          text: "Animations fluides, mode hors ligne et notifications push.",
        },
        {
          title: "Connectée",
          text: "API, paiements, cartes et votre back-office, tout est intégré.",
        },
        {
          title: "Publication sur les stores",
          text: "Nous préparons et publions votre application sur l'App Store et Google Play.",
        },
      ],
      deliverables: [
        "Design UX/UI de l'application",
        "Versions iOS et Android",
        "Panneau d'administration / API",
        "Mise en place des notifications push",
        "Fiche store et publication",
      ],
      faq: [
        {
          q: "Ai-je besoin d'une application ou d'un site ?",
          a: "Si vos clients utilisent souvent votre service, une application a du sens. Sinon, un site mobile rapide ou une PWA suffit souvent — nous vous le dirons franchement.",
        },
        {
          q: "À qui appartient l'application ?",
          a: "À vous. Le code source et les comptes stores vous appartiennent.",
        },
      ],
    },
  },
  {
    slug: "social-media",
    hero: socialHero,
    icon: socialIcon,
    tech: ["Instagram", "Facebook", "TikTok", "LinkedIn", "Meta Business Suite", "Canva", "CapCut"],
    en: {
      title: ["Social Media", "Management"],
      seoTitle: "Social Media Management Agency | FastDevWeb",
      seoDescription:
        "Strategy, creative content, community management and Meta & TikTok ads for Instagram, Facebook, TikTok and LinkedIn. Grow your community every month.",
      tagline: "Content and campaigns that grow your community.",
      intro:
        "We manage your social networks from A to Z: strategy, content creation, publishing, community management and ads. Your brand stays active, consistent and engaging — while you focus on your business.",
      features: [
        {
          title: "Content strategy",
          text: "An editorial line and monthly calendar built around your goals and your audience.",
        },
        {
          title: "Creative content",
          text: "Posts, carousels, stories and short videos designed in your brand style.",
        },
        {
          title: "Community management",
          text: "We publish, reply to comments and messages, and keep your community engaged.",
        },
        {
          title: "Paid campaigns",
          text: "Targeted Meta and TikTok ads to reach new customers and generate leads.",
        },
      ],
      deliverables: [
        "Social media audit and strategy",
        "Monthly content calendar",
        "Designed posts, stories and reels",
        "Publishing and community management",
        "Monthly performance report",
      ],
      faq: [
        {
          q: "Which networks do you manage?",
          a: "Instagram, Facebook, TikTok and LinkedIn. We recommend the ones where your customers actually are.",
        },
        {
          q: "Do I need to provide photos and videos?",
          a: "Your own photos help, but we can create visuals and short videos for you.",
        },
      ],
    },
    fr: {
      title: ["Gestion des", "réseaux sociaux"],
      seoTitle: "Agence de gestion des réseaux sociaux | FastDevWeb",
      seoDescription:
        "Stratégie, contenus créatifs, community management et publicités Meta et TikTok pour Instagram, Facebook, TikTok et LinkedIn. Faites grandir votre communauté.",
      tagline: "Du contenu et des campagnes qui font grandir votre communauté.",
      intro:
        "Nous gérons vos réseaux sociaux de A à Z : stratégie, création de contenu, publication, animation de communauté et publicité. Votre marque reste active, cohérente et engageante — pendant que vous vous concentrez sur votre activité.",
      features: [
        {
          title: "Stratégie de contenu",
          text: "Une ligne éditoriale et un calendrier mensuel construits autour de vos objectifs et de votre public.",
        },
        {
          title: "Contenu créatif",
          text: "Publications, carrousels, stories et vidéos courtes conçus à l'image de votre marque.",
        },
        {
          title: "Community management",
          text: "Nous publions, répondons aux commentaires et messages, et animons votre communauté.",
        },
        {
          title: "Campagnes sponsorisées",
          text: "Publicités Meta et TikTok ciblées pour toucher de nouveaux clients et générer des prospects.",
        },
      ],
      deliverables: [
        "Audit et stratégie réseaux sociaux",
        "Calendrier éditorial mensuel",
        "Publications, stories et reels designés",
        "Publication et animation de communauté",
        "Rapport de performance mensuel",
      ],
      faq: [
        {
          q: "Quels réseaux gérez-vous ?",
          a: "Instagram, Facebook, TikTok et LinkedIn. Nous vous conseillons ceux où se trouvent vraiment vos clients.",
        },
        {
          q: "Dois-je fournir des photos et vidéos ?",
          a: "Vos propres photos sont un plus, mais nous pouvons créer les visuels et vidéos courtes pour vous.",
        },
      ],
    },
  },
  {
    slug: "maintenance-hosting",
    hero: hostHero,
    icon: hostIcon,
    tech: ["Cloud hosting", "CDN", "SSL", "Daily backups", "Uptime monitoring"],
    en: {
      title: ["Maintenance", "& Hosting"],
      seoTitle: "Website Maintenance & Hosting Services | FastDevWeb",
      seoDescription:
        "Fast cloud hosting, SSL, daily backups, security updates and 24/7 uptime monitoring. Monthly plans with no commitment, handled by real developers.",
      tagline: "Your site stays fast, safe and online. Always.",
      intro:
        "We host, monitor and maintain your website so you can focus on your business. Updates, backups, security and small changes are handled by our team.",
      features: [
        {
          title: "Fast hosting",
          text: "Modern cloud servers and a global CDN for quick loading everywhere.",
        },
        {
          title: "Security",
          text: "SSL certificate, firewall, updates and malware monitoring.",
        },
        {
          title: "Daily backups",
          text: "Automatic backups and fast restoration if anything goes wrong.",
        },
        {
          title: "Responsive support",
          text: "Small edits and fixes handled quickly by a real developer.",
        },
      ],
      deliverables: [
        "Hosting, domain and SSL management",
        "CMS, plugin and dependency updates",
        "24/7 uptime monitoring",
        "Daily backups",
        "Monthly maintenance report",
      ],
      faq: [
        {
          q: "Can you maintain a site you didn't build?",
          a: "Yes. We start with a quick audit, then take over hosting and maintenance.",
        },
        {
          q: "Is there a long-term commitment?",
          a: "No. Our maintenance plans are monthly and can be stopped at any time.",
        },
      ],
    },
    fr: {
      title: ["Maintenance", "& hébergement"],
      seoTitle: "Maintenance et hébergement de site web | FastDevWeb",
      seoDescription:
        "Hébergement cloud rapide, SSL, sauvegardes quotidiennes, mises à jour de sécurité et surveillance 24/7. Formules mensuelles sans engagement.",
      tagline: "Votre site reste rapide, sécurisé et en ligne. Toujours.",
      intro:
        "Nous hébergeons, surveillons et maintenons votre site pour que vous puissiez vous concentrer sur votre activité. Mises à jour, sauvegardes, sécurité et petites modifications sont gérées par notre équipe.",
      features: [
        {
          title: "Hébergement rapide",
          text: "Serveurs cloud modernes et CDN mondial pour un chargement rapide partout.",
        },
        {
          title: "Sécurité",
          text: "Certificat SSL, pare-feu, mises à jour et surveillance des malwares.",
        },
        {
          title: "Sauvegardes quotidiennes",
          text: "Sauvegardes automatiques et restauration rapide en cas de problème.",
        },
        {
          title: "Support réactif",
          text: "Petites modifications et corrections traitées rapidement par un vrai développeur.",
        },
      ],
      deliverables: [
        "Gestion de l'hébergement, du domaine et du SSL",
        "Mises à jour du CMS, des plugins et dépendances",
        "Surveillance de disponibilité 24/7",
        "Sauvegardes quotidiennes",
        "Rapport de maintenance mensuel",
      ],
      faq: [
        {
          q: "Pouvez-vous maintenir un site que vous n'avez pas créé ?",
          a: "Oui. Nous commençons par un audit rapide, puis nous reprenons l'hébergement et la maintenance.",
        },
        {
          q: "Y a-t-il un engagement de longue durée ?",
          a: "Non. Nos formules de maintenance sont mensuelles et résiliables à tout moment.",
        },
      ],
    },
  },
  {
    slug: "fabrication-stands",
    hero: standHero,
    icon: standIcon,
    tech: {
      fr: ["Conception 3D", "Bois & aluminium", "Impression grand format", "Éclairage LED", "Signalétique", "Montage & démontage"],
      en: ["3D design", "Wood & aluminium", "Large-format printing", "LED lighting", "Signage", "Set-up & dismantling"],
    },
    en: {
      title: ["Exhibition", "Stands"],
      seoTitle: "Exhibition Stand Design & Build in Morocco | FastDevWeb",
      seoDescription:
        "Custom and modular exhibition stands in Casablanca and across Morocco: 3D design, build, printing, lighting, delivery, set-up and dismantling. Free quote.",
      tagline: "A stand that stops visitors, and turns them into leads.",
      intro:
        "From the first 3D view to the last screw on show day, we design and build your exhibition stand: custom or modular, printed in your colours and ready for trade fairs, events and showrooms in Casablanca and across Morocco. Your stand, your website and your digital campaigns tell the same story.",
      features: [
        {
          title: "3D design",
          text: "We draw your stand in 3D from your floor plan and brand, so you see it before it is built.",
        },
        {
          title: "Custom or modular",
          text: "A one-off custom build for maximum impact, or a reusable modular stand for several events a year.",
        },
        {
          title: "Printing & signage",
          text: "Large-format prints, lightboxes, counters, roll-ups and brochures in your exact brand colours.",
        },
        {
          title: "Turnkey on site",
          text: "Delivery, set-up before the opening, follow-up during the show and dismantling at the end.",
        },
      ],
      deliverables: [
        "3D visuals of your stand",
        "Build: walls, counter, furniture and storage",
        "Large-format printing and signage",
        "LED lighting and screens",
        "Delivery, set-up and dismantling",
      ],
      faq: [
        {
          q: "When should I order my stand?",
          a: "As soon as you know the event date and your stand size. The lead time depends on the size and materials, so contact us several weeks before the show.",
        },
        {
          q: "Can the stand be reused for other events?",
          a: "Yes. Modular stands are designed to be dismantled, stored and set up again in different sizes, which lowers the cost per event.",
        },
        {
          q: "Do you work outside Casablanca?",
          a: "Yes. We are based in Casablanca and can handle events in other Moroccan cities. Tell us the city and dates when you ask for a quote.",
        },
      ],
    },
    fr: {
      title: ["Fabrication", "de stands"],
      seoTitle: "Fabrication de stands au Maroc – Casablanca | FastDevWeb",
      seoDescription:
        "Conception et fabrication de stands d'exposition sur mesure ou modulables à Casablanca et partout au Maroc : 3D, impression, éclairage, montage et démontage. Devis gratuit.",
      tagline: "Un stand qui arrête les visiteurs et les transforme en contacts.",
      intro:
        "De la première vue 3D au dernier réglage le jour du salon, nous concevons et fabriquons votre stand d'exposition : sur mesure ou modulable, imprimé à vos couleurs, prêt pour les salons, foires, événements et showrooms à Casablanca et partout au Maroc. Votre stand, votre site web et vos campagnes digitales racontent enfin la même histoire.",
      features: [
        {
          title: "Conception 3D",
          text: "Nous dessinons votre stand en 3D à partir du plan de votre emplacement et de votre identité visuelle : vous le voyez avant sa fabrication.",
        },
        {
          title: "Sur mesure ou modulable",
          text: "Un stand unique pour un maximum d'impact, ou un stand modulable réutilisable pour plusieurs événements dans l'année.",
        },
        {
          title: "Impression & signalétique",
          text: "Impressions grand format, caissons lumineux, comptoirs, roll-ups et supports imprimés aux couleurs exactes de votre marque.",
        },
        {
          title: "Clé en main sur place",
          text: "Livraison, montage avant l'ouverture, suivi pendant le salon et démontage à la fin.",
        },
      ],
      deliverables: [
        "Visuels 3D de votre stand",
        "Fabrication : cloisons, comptoir, mobilier et rangements",
        "Impression grand format et signalétique",
        "Éclairage LED et écrans",
        "Livraison, montage et démontage",
      ],
      faq: [
        {
          q: "Quand faut-il commander son stand ?",
          a: "Dès que vous connaissez la date du salon et la surface de votre emplacement. Le délai dépend de la taille et des matériaux : contactez-nous plusieurs semaines avant l'événement.",
        },
        {
          q: "Le stand peut-il servir pour d'autres salons ?",
          a: "Oui. Les stands modulables se démontent, se stockent et se remontent dans différentes configurations, ce qui réduit le coût par événement.",
        },
        {
          q: "Intervenez-vous en dehors de Casablanca ?",
          a: "Oui. Nous sommes basés à Casablanca et pouvons intervenir dans les autres villes du Maroc. Indiquez la ville et les dates dans votre demande de devis.",
        },
      ],
    },
  },
];

export function getServices(lang: Lang): Service[] {
  return entries.map(({ en, fr, tech, ...rest }) => ({
    ...rest,
    tech: Array.isArray(tech) ? tech : tech[lang],
    ...(lang === "fr" ? fr : en),
  }));
}

export const serviceSlugs = entries.map((e) => e.slug);
