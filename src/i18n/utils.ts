import { defaultLang, ui, type Lang } from "./ui";

export function getLang(url: URL): Lang {
  const [, first] = url.pathname.split("/");
  return first in ui ? (first as Lang) : defaultLang;
}

export function useTranslations(lang: Lang) {
  return ui[lang];
}

/* Prefix a root-relative path ("/blog", "/#contact") with the language */
export function localizePath(path: string, lang: Lang) {
  if (lang === defaultLang) return path;
  return path === "/" ? `/${lang}/` : `/${lang}${path}`;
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
