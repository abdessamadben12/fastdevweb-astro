<?php

namespace App\Services\Seo;

use App\Models\PostTranslation;

/** Converts Search Console URLs to site paths and finds the article behind a path */
class Paths
{
    /** "https://www.fastdevweb.com/blog/x/#faq" -> "/blog/x/" */
    public static function fromUrl(string $url): string
    {
        $path = parse_url($url, PHP_URL_PATH) ?: '/';
        $path = '/'.ltrim(rawurldecode($path), '/');

        return mb_substr($path, 0, 500);
    }

    public static function hash(string $value): string
    {
        return md5($value, true);
    }

    public static function queryHash(string $query): string
    {
        return md5(mb_strtolower(trim($query)), true);
    }

    /** @return array{locale: string, slug: string}|null */
    public static function parsePostPath(string $path): ?array
    {
        foreach (config('fastdevweb.post_paths') as $locale => $pattern) {
            $regex = '#^'.str_replace('\{slug\}', '([a-z0-9-]+)', preg_quote($pattern, '#')).'?$#';
            if (preg_match($regex, $path, $m)) {
                return ['locale' => $locale, 'slug' => $m[1]];
            }
        }

        return null;
    }

    public static function translationFor(string $path): ?PostTranslation
    {
        $parsed = self::parsePostPath($path);

        return $parsed ? PostTranslation::with('post')->where('locale', $parsed['locale'])->where('slug', $parsed['slug'])->first() : null;
    }
}
