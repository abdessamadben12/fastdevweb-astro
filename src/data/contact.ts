/* Company contact details, used in the footer and the WhatsApp button */
export const contact = {
  phone: "+212689592785",
  phoneDisplay: "+212 6 89 59 27 85",
  whatsapp: "212689592785",
  address: {
    en: "Maarif, Casablanca, Morocco",
    fr: "Maârif, Casablanca, Maroc",
  },
  mapUrl: "https://www.google.com/maps/search/?api=1&query=Maarif+Casablanca",
  socials: {
    instagram: "https://www.instagram.com/fastdevweb/",
    facebook: "https://www.facebook.com/profile.php?id=61593223674328",
    linkedin: "https://www.linkedin.com/company/fastdevweb/",
  },
};

export const whatsappUrl = (text = "") =>
  `https://wa.me/${contact.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
