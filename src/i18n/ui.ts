export const languages = {
  fr: "Français",
  en: "English",
};

/* French is served at the root (/), English under /en/ */
export const defaultLang = "fr";

export type Lang = keyof typeof languages;

const en = {
  meta: {
    homeTitle: "Web Design Agency in Morocco – Websites from 2,490 MAD",
    homeDescription:
      "FastDevWeb builds fast, SEO-ready websites, online stores and mobile apps for businesses in Morocco and worldwide. Based in Casablanca. Free quote in 24h.",
    servicesTitle: "Web Design, Development & SEO Services | FastDevWeb",
    servicesDescription:
      "Web development, UI/UX design, e-commerce, SEO, mobile apps, social media, hosting and exhibition stands — one team for your whole brand presence. Free consultation.",
    blogTitle: "Web Development, Design & SEO Blog | FastDevWeb",
    blogDescription:
      "Practical guides on web development, UI/UX design, SEO and website performance from the FastDevWeb team to help your business grow online.",
    loginTitle: "Login | FastDevWeb",
    loginDescription: "Sign in to your FastDevWeb client area.",
    aboutTitle: "About FastDevWeb – Creative Web Studio in Casablanca",
    aboutDescription:
      "Meet FastDevWeb, a creative web studio in Casablanca, Morocco, building fast websites, online stores and apps for clients worldwide. Watch our services film.",
  },
  nav: {
    home: "Home",
    services: "Services",
    about: "About",
    blog: "Blog",
    cases: "Use cases",
    contact: "Contact",
    login: "Login",
    quote: "Request a quote",
    language: "Language",
  },
  hero: {
    title: "Web design agency in Morocco for growing businesses",
    text: "FastDevWeb designs and builds fast, SEO-ready websites, online stores and mobile apps for businesses in Morocco and worldwide — from the first idea to launch, SEO and social media.",
    cta: "Book a free consultation",
  },
  services: {
    title: "Services",
    description:
      "From custom website development to SEO and social media, FastDevWeb covers your whole digital presence. Explore our services:",
    info: "Service Info",
    cards: [
      ["Search Engine", "Optimization"],
      ["Pay-per-click", "advertising"],
      ["Social Media", "Marketing"],
      ["Email", "Marketing"],
      ["Content", "Creation"],
      ["Analytics and", "Tracking"],
    ],
  },
  proposal: {
    title: "Let's make things happen",
    text: "Tell us about your project today and get a free proposal for a fast website, online store or app that helps your business grow online.",
    cta: "Get your free proposal",
  },
  cases: {
    title: "Case Studies",
    description:
      "Explore Real-Life Examples of Our Proven Digital Marketing Success through Our Case Studies",
    info: "Case Info",
  },
  process: {
    title: "Our Working Process",
    description: "Step-by-Step Guide to Achieving Your Business Goals",
    steps: [
      "Consultation",
      "Research and Strategy",
      "Design",
      "Development",
      "Testing and Launch",
      "Support and Improvement",
    ],
    stepText:
      "During the initial consultation, we will discuss your business goals and objectives, target audience, and current marketing efforts. This will allow us to understand your needs and tailor our services to best fit your requirements.",
    /* One text per step (same order as `steps`) */
    stepTexts: [
      "A first call, by video, phone or WhatsApp: your business, your customers, your goals and your budget. You leave with a clear recommendation, even if you don't work with us.",
      "We study your competitors and what your customers search on Google, then set the site structure, the target keywords and the content of each page. Quote and timeline are agreed before we start.",
      "We design the key pages for mobile and desktop, in your brand colours. You approve the mock-up before development: no surprises on delivery day.",
      "We build a fast, secure website with SEO basics built in: titles, tags, structured data, loading speed and WhatsApp or call buttons.",
      "We test the site on phone, tablet and desktop, connect the domain, HTTPS, Google Search Console and your Google Business Profile, then put it live.",
      "After delivery we stay available: fixes, small changes, traffic and ranking follow-up. Yearly maintenance keeps your site updated and backed up.",
    ],
  },
  team: {
    title: "Team",
    description:
      "Meet the skilled and experienced team behind our successful digital marketing strategies",
    memberText:
      "3+ years of experience in paid search advertising. Skilled in campaign management and performance analysis",
    cta: "See all team",
  },
  testimonials: {
    title: "Testimonials",
    description:
      "Hear from Our Satisfied Clients: Read Our Testimonials to Learn More about Our Digital Marketing Services",
    reviews: [
      {
        role: "Founder, travel agency in Marrakech",
        quote:
          "\"FastDevWeb rebuilt our website in just a few weeks. It is fast, beautiful and our online bookings have doubled since the launch. A reliable team that listens.\"",
      },
      {
        role: "CEO, e-commerce store in Casablanca",
        quote:
          "\"Our new online store is smooth on mobile and payments work perfectly. Sales went up 40% in three months. I highly recommend FastDevWeb.\"",
      },
      {
        role: "Director, real estate company in Rabat",
        quote:
          "\"Professional, responsive and always available. They understood our needs from the first meeting and delivered a modern site that our clients love.\"",
      },
      {
        role: "Marketing manager, startup in Lyon",
        quote:
          "\"The team delivered our web app on time and on budget. The code is clean, the design is clear and our users noticed the difference right away.\"",
      },
      {
        role: "Owner, restaurant in Paris",
        quote:
          "\"Thanks to our new website and better SEO, we get far more reservations from Google. Simple, efficient and great follow-up after launch.\"",
      },
    ],
  },
  contact: {
    title: "Contact Us",
    description: "Let's talk about your website, store or app project",
    sayHi: "Say Hi",
    getQuote: "Get a Quote",
    name: "Name",
    email: "Email",
    message: "Message",
    send: "Send",
    quoteMessage: "We're interested in your services! Please contact us",
    phone: "Phone",
    company: "Company",
    service: "Service needed",
    budget: "Estimated budget",
    deadline: "Desired deadline",
    choose: "Select...",
    other: "Other",
    budgets: ["Less than 3,000 MAD (≈ €280)", "3,000 – 5,000 MAD (≈ €280 – €460)", "5,000 – 10,000 MAD (≈ €460 – €920)", "More than 10,000 MAD (≈ €920)"],
    deadlines: ["As soon as possible", "Within 1 month", "1 to 3 months", "Flexible"],
    sending: "Sending...",
    success: "Thank you! Your message has been sent. We will reply within 24 hours.",
    error: "Sorry, the message could not be sent. Please try again later.",
    required: "Please fill in your name, a valid email and your message.",
    errors: {
      fix: "Please correct the highlighted fields.",
      name: "Please enter your name (at least 2 characters).",
      email: "Please enter a valid email address, e.g. name@example.com.",
      phone: "Please enter a valid phone number, e.g. +212 6 00 00 00 00.",
      message: "Your message must contain at least 10 characters.",
      offline: "You seem to be offline. Check your internet connection and try again.",
      timeout: "The server is taking too long to respond. Please try again in a moment.",
      notConfigured: "The form is not configured yet. Please contact us by WhatsApp or phone.",
      notActivated: "The form is not activated yet. Please contact us by WhatsApp or phone.",
      tooMany: "Too many messages sent. Please wait a few minutes before trying again.",
      cooldown: "Your message has already been sent. Please wait a moment before sending another one.",
      fallback: "You can also reach us directly on WhatsApp",
    },
  },
  footer: {
    testimonials: "Testimonials",
    contactUs: "Contact us:",
    phone: "Phone",
    address: "Address",
    whatsappMessage: "Hello FastDevWeb, I would like information about your services.",
    talk: "Talk with us",
    madeWith: "Made With",
    credit: "Credit (Olga Skuja)",
    licence: "Licence",
  },
  servicesPage: {
    heroBefore: "We build",
    heroHighlight: "fast",
    heroAfter: "websites that grow your business",
    heroText:
      "Our team designs and develops high performance websites and applications with clean code, modern technologies and a strong focus on results.",
    heroCta: "Start your project",
    listTitle: "Our Services",
    listDescription:
      "From the first idea to launch and beyond, FastDevWeb builds fast, modern and scalable digital products for your business.",
    cards: [
      ["Web", "Development"],
      ["UI/UX", "Design"],
      ["E-commerce", "Solutions"],
      ["Search Engine", "Optimization"],
      ["Mobile", "Applications"],
      ["Maintenance", "& Hosting"],
    ],
    pricingTitle: "Pricing",
    pricingDescription:
      "Simple and transparent plans. Every project starts with a free consultation.",
    custom: "Custom",
    getStarted: "Get started",
    plans: [
      ["Landing page", "Responsive design", "Basic SEO", "1 month support"],
      [
        "Up to 8 pages",
        "Custom UI/UX design",
        "Blog / CMS",
        "Advanced SEO",
        "3 months support",
      ],
      [
        "Web application",
        "E-commerce & payments",
        "API integrations",
        "Dedicated team",
        "12 months support",
      ],
    ],
  },
  blog: {
    title: "Blog",
    description:
      "Tips, guides and news about web development, design and digital growth from the FastDevWeb team.",
    read: "read",
    back: "← Back to blog",
    ctaTitle: "Need a fast website for your business?",
    ctaButton: "Contact us",
    related: "Related articles",
    relatedServices: "Related services",
  },
  login: {
    welcome: "Welcome back",
    subtitle: "Sign in to access your client area",
    email: "Email",
    password: "Password",
    show: "Show",
    hide: "Hide",
    remember: "Remember me",
    forgot: "Forgot password?",
    submit: "Sign in",
    noAccount: "Don't have an account?",
    contact: "Contact us",
    invalidEmail: "Please enter a valid email.",
    shortPassword: "Password must be at least 6 characters.",
    signingIn: "Signing in...",
    invalidCredentials: "Incorrect email or password.",
    notConfigured: "Admin login is not configured. Run: npm run set-admin",
  },
  serviceDetail: {
    label: "Service",
    cta: "Get a free quote",
    allServices: "← All services",
    included: "What's included",
    includedDescription:
      "Everything you need to launch with confidence, handled by one team.",
    deliverables: "What you get",
    tech: "Tools & technologies",
    faq: "Frequently asked questions",
    others: "Other services",
    othersDescription: "Combine services for a complete digital presence.",
    discover: "Discover",
    ctaTitle: "Ready to start your project?",
    ctaText: "Tell us about your idea — we reply within 24 hours with a free proposal.",
  },
  aboutPage: {
    heroBefore: "A creative studio that builds",
    heroHighlight: "fast",
    heroAfter: "digital products",
    heroText:
      "FastDevWeb designs and develops websites, online stores and mobile apps for ambitious businesses. We combine creative design, clean code and a strong focus on performance.",
    cta: "Work with us",
    videoTitle: "FastDevWeb in motion",
    videoSoon: "Our brand film is coming soon.",
    videoCaption: "Watch: all FastDevWeb services in 44 seconds (English voiceover).",
    missionTitle: "Our mission",
    missionText:
      "Help every business get a website that is fast, beautiful and actually brings customers — without the complexity. We explain every step in plain words and deliver on time.",
    valuesTitle: "What drives us",
    valuesDescription: "Four principles behind every project we deliver.",
    values: [
      ["Speed", "Fast websites and fast delivery. Performance is part of the design, not an afterthought."],
      ["Creativity", "Distinctive visuals and interfaces that make your brand stand out."],
      ["Clean code", "Modern, maintainable technologies so your product grows with you."],
      ["Results", "We measure success by your leads, sales and visibility."],
    ],
    servicesTitle: "What we do",
    servicesDescription:
      "Eight services that cover your whole brand presence, online and at trade shows, from the first sketch to daily maintenance.",
  },
  homeVideo: {
    title: "Fast, creative, built to grow",
    text: "From web development and UI/UX design to e-commerce, SEO, mobile apps, social media, hosting and exhibition stands — FastDevWeb brings your project to life.",
    cta: "Discover our studio",
  },
};

export type UI = typeof en;

const fr: UI = {
  meta: {
    homeTitle: "Création Site Web Maroc : Agence Web dès 2 490 DH en 2026",
    homeDescription:
      "Agence de création de site web au Maroc et pour la France : site pro dès 2 490 DH, livré en 5 jours, rapide et visible sur Google. Devis gratuit en 24 h.",
    servicesTitle: "Agence Web Maroc : Création de Site, SEO, E-commerce & Apps",
    servicesDescription:
      "Création de site web, design UI/UX, e-commerce, SEO, applications mobiles, réseaux sociaux, hébergement et fabrication de stands : une seule équipe pour votre image.",
    blogTitle: "Blog Création Site Web & SEO au Maroc : Guides 2026",
    blogDescription:
      "Conseils pratiques sur la création de site web, le design UI/UX, le SEO et la performance pour faire grandir votre entreprise en ligne.",
    loginTitle: "Connexion | FastDevWeb",
    loginDescription: "Connectez-vous à votre espace client FastDevWeb.",
    aboutTitle: "Agence Web à Casablanca, Maroc : Qui Est FastDevWeb ?",
    aboutDescription:
      "Studio web créatif à Casablanca, FastDevWeb conçoit des sites rapides, des boutiques en ligne et des applications pour des clients au Maroc et dans le monde.",
  },
  nav: {
    home: "Accueil",
    services: "Services",
    about: "À propos",
    blog: "Blog",
    cases: "Réalisations",
    contact: "Contact",
    login: "Connexion",
    quote: "Demander un devis",
    language: "Langue",
  },
  hero: {
    title: "Création de sites web au Maroc pour les entreprises ambitieuses",
    text: "FastDevWeb conçoit des sites web rapides et optimisés SEO, des boutiques en ligne et des applications mobiles pour les entreprises au Maroc et à l'international — de l'idée au lancement, au référencement et aux réseaux sociaux.",
    cta: "Réserver une consultation gratuite",
  },
  services: {
    title: "Services",
    description:
      "De la création de site web sur mesure au SEO et aux réseaux sociaux, FastDevWeb couvre toute votre présence digitale. Découvrez nos services :",
    info: "En savoir plus",
    cards: [
      ["Référencement", "naturel (SEO)"],
      ["Publicité", "au clic"],
      ["Marketing", "réseaux sociaux"],
      ["Marketing", "par e-mail"],
      ["Création", "de contenu"],
      ["Analyse et", "suivi"],
    ],
  },
  proposal: {
    title: "Concrétisons vos projets",
    text: "Parlez-nous de votre projet dès aujourd'hui et recevez une proposition gratuite pour un site, une boutique en ligne ou une application qui fait grandir votre entreprise.",
    cta: "Obtenir une proposition gratuite",
  },
  cases: {
    title: "Études de cas",
    description:
      "Découvrez des exemples concrets de nos succès en marketing digital à travers nos études de cas",
    info: "Voir le cas",
  },
  process: {
    title: "Notre méthode de travail",
    description: "Un guide étape par étape pour atteindre vos objectifs",
    steps: [
      "Consultation",
      "Recherche et stratégie",
      "Design",
      "Développement",
      "Tests et mise en ligne",
      "Support et amélioration",
    ],
    stepText:
      "Lors de la consultation initiale, nous échangeons sur vos objectifs, votre public cible et vos actions marketing actuelles. Cela nous permet de comprendre vos besoins et d'adapter nos services à vos exigences.",
    /* Un texte par étape (même ordre que `steps`) */
    stepTexts: [
      "Un premier échange, en visio, par téléphone ou sur WhatsApp : votre activité, vos clients, vos objectifs et votre budget. Vous repartez avec une recommandation claire, même si vous ne travaillez pas avec nous.",
      "Nous étudions vos concurrents et les recherches Google de vos clients, puis nous fixons l'arborescence du site, les mots-clés à viser et le contenu de chaque page. Le devis et le délai sont validés avant de commencer.",
      "Nous dessinons les pages clés sur mobile et sur ordinateur, à vos couleurs. Vous validez la maquette avant le développement : pas de surprise à la livraison.",
      "Nous développons un site rapide et sécurisé, avec les bases du SEO intégrées : titres, balises, données structurées, vitesse de chargement et boutons WhatsApp ou appel.",
      "Nous testons le site sur téléphone, tablette et ordinateur, connectons le nom de domaine, le certificat HTTPS, Google Search Console et votre fiche Google Business, puis nous le mettons en ligne.",
      "Après la livraison, nous restons disponibles : corrections, petites évolutions, suivi des visites et du référencement. La maintenance annuelle garde votre site à jour et sauvegardé.",
    ],
  },
  team: {
    title: "Équipe",
    description:
      "Rencontrez l'équipe compétente et expérimentée derrière nos stratégies digitales réussies",
    memberText:
      "Plus de 3 ans d'expérience en publicité sur les moteurs de recherche. Expert en gestion de campagnes et en analyse de performance",
    cta: "Voir toute l'équipe",
  },
  testimonials: {
    title: "Témoignages",
    description:
      "Écoutez nos clients satisfaits : lisez leurs témoignages pour en savoir plus sur nos services",
    reviews: [
      {
        role: "Fondateur, agence de voyage à Marrakech",
        quote:
          "« FastDevWeb a refait notre site en quelques semaines. Il est rapide, élégant et nos réservations en ligne ont doublé depuis le lancement. Une équipe fiable et à l'écoute. »",
      },
      {
        role: "Gérante, boutique en ligne à Casablanca",
        quote:
          "« Notre nouvelle boutique est fluide sur mobile et les paiements fonctionnent parfaitement. Nos ventes ont augmenté de 40 % en trois mois. Je recommande vivement FastDevWeb. »",
      },
      {
        role: "Directeur, agence immobilière à Rabat",
        quote:
          "« Professionnels, réactifs et toujours disponibles. Ils ont compris nos besoins dès le premier rendez-vous et livré un site moderne que nos clients adorent. »",
      },
      {
        role: "Responsable marketing, startup à Lyon",
        quote:
          "« L'équipe a livré notre application web dans les délais et le budget. Le code est propre, le design est clair et nos utilisateurs ont tout de suite vu la différence. »",
      },
      {
        role: "Propriétaire, restaurant à Paris",
        quote:
          "« Grâce à notre nouveau site et à un meilleur référencement, nous recevons beaucoup plus de réservations via Google. Simple, efficace et un excellent suivi après la mise en ligne. »",
      },
    ],
  },
  contact: {
    title: "Contactez-nous",
    description: "Parlons de votre projet de site web, de boutique ou d'application",
    sayHi: "Dire bonjour",
    getQuote: "Obtenir un devis",
    name: "Nom",
    email: "E-mail",
    message: "Message",
    send: "Envoyer",
    quoteMessage: "Vos services nous intéressent ! Merci de nous contacter",
    phone: "Téléphone",
    company: "Entreprise",
    service: "Service souhaité",
    budget: "Budget estimé",
    deadline: "Délai souhaité",
    choose: "Choisir...",
    other: "Autre",
    budgets: ["Moins de 3 000 DH (≈ 280 €)", "3 000 – 5 000 DH (≈ 280 – 460 €)", "5 000 – 10 000 DH (≈ 460 – 920 €)", "Plus de 10 000 DH (≈ 920 €)"],
    deadlines: ["Dès que possible", "Sous 1 mois", "1 à 3 mois", "Flexible"],
    sending: "Envoi en cours...",
    success: "Merci ! Votre message a bien été envoyé. Nous vous répondrons sous 24 heures.",
    error: "Désolé, le message n'a pas pu être envoyé. Veuillez réessayer plus tard.",
    required: "Veuillez indiquer votre nom, un e-mail valide et votre message.",
    errors: {
      fix: "Veuillez corriger les champs signalés.",
      name: "Veuillez indiquer votre nom (au moins 2 caractères).",
      email: "Veuillez saisir une adresse e-mail valide, par ex. nom@exemple.com.",
      phone: "Veuillez saisir un numéro valide, par ex. +212 6 00 00 00 00.",
      message: "Votre message doit contenir au moins 10 caractères.",
      offline: "Vous semblez hors ligne. Vérifiez votre connexion internet puis réessayez.",
      timeout: "Le serveur met trop de temps à répondre. Veuillez réessayer dans un instant.",
      notConfigured: "Le formulaire n'est pas encore configuré. Contactez-nous par WhatsApp ou par téléphone.",
      notActivated: "Le formulaire n'est pas encore activé. Contactez-nous par WhatsApp ou par téléphone.",
      tooMany: "Trop de messages envoyés. Veuillez patienter quelques minutes avant de réessayer.",
      cooldown: "Votre message a déjà été envoyé. Patientez un instant avant d'en envoyer un autre.",
      fallback: "Vous pouvez aussi nous écrire directement sur WhatsApp",
    },
  },
  footer: {
    testimonials: "Témoignages",
    contactUs: "Contactez-nous :",
    phone: "Téléphone",
    address: "Adresse",
    whatsappMessage: "Bonjour FastDevWeb, je souhaite avoir des informations sur vos services.",
    talk: "Discutons",
    madeWith: "Réalisé avec",
    credit: "Crédit (Olga Skuja)",
    licence: "Licence",
  },
  servicesPage: {
    heroBefore: "Nous créons des sites",
    heroHighlight: "rapides",
    heroAfter: "qui font grandir votre entreprise",
    heroText:
      "Notre équipe conçoit et développe des sites et applications performants, avec un code propre, des technologies modernes et une forte orientation résultats.",
    heroCta: "Lancer votre projet",
    listTitle: "Nos services",
    listDescription:
      "De la première idée à la mise en ligne et au-delà, FastDevWeb crée des produits digitaux rapides, modernes et évolutifs pour votre entreprise.",
    cards: [
      ["Développement", "web"],
      ["Design", "UI/UX"],
      ["Solutions", "e-commerce"],
      ["Référencement", "naturel (SEO)"],
      ["Applications", "mobiles"],
      ["Maintenance", "& hébergement"],
    ],
    pricingTitle: "Tarifs",
    pricingDescription:
      "Des formules simples et transparentes. Chaque projet commence par une consultation gratuite.",
    custom: "Sur devis",
    getStarted: "Commencer",
    plans: [
      ["Page d'atterrissage", "Design responsive", "SEO de base", "1 mois de support"],
      [
        "Jusqu'à 8 pages",
        "Design UI/UX sur mesure",
        "Blog / CMS",
        "SEO avancé",
        "3 mois de support",
      ],
      [
        "Application web",
        "E-commerce & paiements",
        "Intégrations API",
        "Équipe dédiée",
        "12 mois de support",
      ],
    ],
  },
  blog: {
    title: "Blog",
    description:
      "Conseils, guides et actualités sur le développement web, le design et la croissance digitale par l'équipe FastDevWeb.",
    read: "de lecture",
    back: "← Retour au blog",
    ctaTitle: "Besoin d'un site rapide pour votre entreprise ?",
    ctaButton: "Contactez-nous",
    related: "Articles similaires",
    relatedServices: "Nos services liés",
  },
  login: {
    welcome: "Bon retour",
    subtitle: "Connectez-vous pour accéder à votre espace client",
    email: "E-mail",
    password: "Mot de passe",
    show: "Afficher",
    hide: "Masquer",
    remember: "Se souvenir de moi",
    forgot: "Mot de passe oublié ?",
    submit: "Se connecter",
    noAccount: "Vous n'avez pas de compte ?",
    contact: "Contactez-nous",
    invalidEmail: "Veuillez saisir un e-mail valide.",
    shortPassword: "Le mot de passe doit contenir au moins 6 caractères.",
    signingIn: "Connexion en cours...",
    invalidCredentials: "E-mail ou mot de passe incorrect.",
    notConfigured: "La connexion admin n'est pas configurée. Lancez : npm run set-admin",
  },
  serviceDetail: {
    label: "Service",
    cta: "Obtenir un devis gratuit",
    allServices: "← Tous les services",
    included: "Ce qui est inclus",
    includedDescription:
      "Tout ce qu'il faut pour lancer votre projet sereinement, géré par une seule équipe.",
    deliverables: "Ce que vous recevez",
    tech: "Outils & technologies",
    faq: "Questions fréquentes",
    others: "Autres services",
    othersDescription: "Combinez nos services pour une présence digitale complète.",
    discover: "Découvrir",
    ctaTitle: "Prêt à lancer votre projet ?",
    ctaText: "Parlez-nous de votre idée — nous répondons sous 24 h avec une proposition gratuite.",
  },
  aboutPage: {
    heroBefore: "Un studio créatif qui construit des produits digitaux",
    heroHighlight: "rapides",
    heroAfter: "",
    heroText:
      "FastDevWeb conçoit et développe des sites web, boutiques en ligne et applications mobiles pour les entreprises ambitieuses. Nous allions design créatif, code propre et obsession de la performance.",
    cta: "Travailler avec nous",
    videoTitle: "FastDevWeb en mouvement",
    videoSoon: "Notre film de marque arrive bientôt.",
    videoCaption: "À voir : tous les services FastDevWeb en 44 secondes (voix off en anglais).",
    missionTitle: "Notre mission",
    missionText:
      "Offrir à chaque entreprise un site rapide, beau et qui rapporte vraiment des clients — sans complexité. Nous expliquons chaque étape simplement et livrons dans les délais.",
    valuesTitle: "Ce qui nous anime",
    valuesDescription: "Quatre principes derrière chaque projet que nous livrons.",
    values: [
      ["Rapidité", "Des sites rapides et des livraisons rapides. La performance fait partie du design."],
      ["Créativité", "Des visuels et des interfaces uniques qui font ressortir votre marque."],
      ["Code propre", "Des technologies modernes et maintenables pour un produit qui grandit avec vous."],
      ["Résultats", "Nous mesurons le succès à vos prospects, vos ventes et votre visibilité."],
    ],
    servicesTitle: "Ce que nous faisons",
    servicesDescription:
      "Huit services qui couvrent toute votre image, en ligne comme sur les salons, du premier croquis à la maintenance quotidienne.",
  },
  homeVideo: {
    title: "Rapide, créatif, pensé pour grandir",
    text: "Développement web, design UI/UX, e-commerce, SEO, applications mobiles, réseaux sociaux, hébergement et fabrication de stands — FastDevWeb donne vie à votre projet.",
    cta: "Découvrir notre studio",
  },
};

export const ui: Record<Lang, UI> = { en, fr };
