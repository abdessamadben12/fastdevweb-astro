import { defaultLang, ui, type Lang } from "./ui";

export function getLang(url: URL): Lang {
  const [, first] = url.pathname.split("/");
  return first in ui ? (first as Lang) : defaultLang;
}

export function useTranslations(lang: Lang) {
  return ui[lang];
}

/* "/services" -> "/services/" (the canonical form of every page), keeps "?query" and "#hash" */
function withTrailingSlash(path: string) {
  const [, base, rest] = path.match(/^([^?#]*)(.*)$/) ?? ["", path, ""];
  if (!base || base.endsWith("/") || /\.[a-z0-9]+$/i.test(base)) return path;
  return `${base}/${rest}`;
}

/* Prefix a root-relative path ("/blog", "/#contact") with the language */
export function localizePath(path: string, lang: Lang) {
  const p = withTrailingSlash(path);
  if (lang === defaultLang) return p;
  return p === "/" ? `/${lang}/` : `/${lang}${p}`;
}

/* Same page, other language */
export function switchLangPath(url: URL, lang: Lang) {
  const current = getLang(url);
  const path =
    current === defaultLang
      ? url.pathname
      : url.pathname.replace(new RegExp(`^/${current}`), "") || "/";
  return localizePath(path, lang);
}
