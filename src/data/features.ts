/* On/off switches read from .env (set to "true" to enable) */
export const features = {
  /* Admin of the blog and SEO (separate Laravel app); /login and /admin redirect to it */
  adminUrl: (import.meta.env.PUBLIC_ADMIN_URL ?? "").trim() || "https://admin.fastdevweb.com",
  /* "Réalisations" section on the home page and its menu links */
  realisations: import.meta.env.PUBLIC_SHOW_REALISATIONS === "true",
};
