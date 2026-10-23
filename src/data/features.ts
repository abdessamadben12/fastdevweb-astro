/* On/off switches read from .env (set to "true" to enable) */
export const features = {
  /* /login and the /admin dashboard: when off, both redirect to the home page */
  login: import.meta.env.PUBLIC_LOGIN_ENABLED === "true",
  /* "Réalisations" section on the home page and its menu links */
  realisations: import.meta.env.PUBLIC_SHOW_REALISATIONS === "true",
};
