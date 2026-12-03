<?php

namespace App\Services\Seo;

use App\Models\SeoPageAudit;
use DOMDocument;
use DOMXPath;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Weekly technical audit of the public site: every URL of the sitemap is downloaded and checked
 * (status, title, meta, H1, canonical, hreflang, links), then PageSpeed and URL Inspection
 * for the most important pages.
 */
class SiteAuditor
{
    public function __construct(private GoogleApi $google, private GscStats $stats) {}

    /** @return array{pages: int, issues: int} */
    public function run(?callable $progress = null): array
    {
        $site = config('fastdevweb.site_url');
        $host = parse_url($site, PHP_URL_HOST);
        $urls = array_slice($this->sitemapUrls($site.'/sitemap.xml'), 0, config('fastdevweb.seo.audit_max_pages'));
        $checkedAt = now()->startOfMinute();
        $pages = [];

        foreach ($urls as $i => $url) {
            $progress && $progress('Page '.($i + 1).'/'.count($urls)." : $url");
            $pages[Paths::fromUrl($url)] = $this->checkPage($url, $host);
        }

        // Links between pages: inbound count and broken targets
        $known = array_keys($pages);
        $inbound = array_fill_keys($known, 0);
        $targets = [];
        foreach ($pages as $path => $page) {
            foreach ($page['links'] as $link) {
                if ($link === $path) {
                    continue;
                }
                if (isset($inbound[$link])) {
                    $inbound[$link]++;
                } else {
                    $targets[$link] = true;
                }
            }
        }
        $broken = $this->brokenTargets(array_slice(array_keys($targets), 0, 200), $site);

        // PageSpeed for the pages with the most clicks (+ home), URL Inspection for the others
        [$from, $to] = GscStats::window(28);
        $byClicks = collect($this->stats->clicksByPath($known, $from, $to))->sortByDesc('clicks')->keys()->all();
        $speedPages = array_slice(array_values(array_unique(array_merge(['/'], $byClicks, $known))), 0, config('fastdevweb.seo.audit_pagespeed_pages'));
        $inspectPages = $this->google->isConfigured() ? array_slice($known, 0, config('fastdevweb.seo.audit_inspection_pages')) : [];

        $rows = [];
        $issueCount = 0;
        foreach ($pages as $path => $page) {
            $page['broken_links'] = count(array_intersect($page['links'], $broken));
            if ($page['broken_links'] > 0) {
                $page['issues'][] = 'broken_links';
            }
            if (in_array($path, $speedPages, true)) {
                $progress && $progress("PageSpeed : $path");
                try {
                    $speed = $this->google->pageSpeed($site.$path);
                    $page = array_merge($page, $speed);
                    if (($speed['lcp_ms'] ?? 0) > 2500) {
                        $page['issues'][] = 'slow_lcp';
                    }
                    if (($speed['cls'] ?? 0) > 0.1) {
                        $page['issues'][] = 'layout_shift';
                    }
                } catch (Throwable $e) {
                    Log::warning('PageSpeed '.$path.' : '.$e->getMessage());
                }
            }
            if (in_array($path, $inspectPages, true)) {
                try {
                    $inspection = $this->google->inspect($site.$path);
                    $verdict = $inspection['verdict'] ?? null;
                    $coverage = $inspection['coverageState'] ?? null;
                    // "PASS" when indexed, otherwise Google's explanation ("Crawled - currently not indexed"…)
                    $page['index_status'] = $verdict === 'PASS' ? 'PASS' : ($coverage ? mb_substr($coverage, 0, 80) : $verdict);
                } catch (Throwable $e) {
                    Log::warning('Inspection '.$path.' : '.$e->getMessage());
                }
            }
            $issues = array_values(array_unique($page['issues']));
            $issueCount += count($issues);
            $rows[] = [
                'page_path' => $path,
                'checked_at' => $checkedAt,
                'http_status' => $page['http_status'],
                'index_status' => $page['index_status'] ?? null,
                'title' => $page['title'] !== null ? mb_substr($page['title'], 0, 255) : null,
                'title_length' => $page['title'] !== null ? mb_strlen($page['title']) : null,
                'meta_description_length' => $page['meta_length'],
                'h1_count' => $page['h1_count'],
                'word_count' => $page['word_count'],
                'internal_links_out' => count($page['links']),
                'internal_links_in' => $inbound[$path] ?? 0,
                'broken_links' => $page['broken_links'],
                'lcp_ms' => $page['lcp_ms'] ?? null,
                'inp_ms' => $page['inp_ms'] ?? null,
                'cls' => $page['cls'] ?? null,
                'performance_score' => $page['performance_score'] ?? null,
                'issues' => json_encode($issues),
            ];
        }

        DB::transaction(function () use ($rows, $checkedAt) {
            SeoPageAudit::where('checked_at', $checkedAt)->delete();
            foreach (array_chunk($rows, 200) as $chunk) {
                SeoPageAudit::insert($chunk);
            }
            // Keep 12 weeks of audits
            SeoPageAudit::where('checked_at', '<', now()->subWeeks(12))->delete();
        });

        return ['pages' => count($rows), 'issues' => $issueCount];
    }

    /** @return list<string> */
    public function sitemapUrls(string $sitemapUrl): array
    {
        $response = Http::timeout(30)->get($sitemapUrl);
        if (! $response->successful()) {
            throw new \RuntimeException("Sitemap illisible ($sitemapUrl : {$response->status()})");
        }
        preg_match_all('#<loc>\s*([^<]+?)\s*</loc>#i', $response->body(), $m);

        return array_values(array_unique(array_map('html_entity_decode', $m[1])));
    }

    public function checkPage(string $url, ?string $host): array
    {
        $page = [
            'http_status' => 0, 'title' => null, 'meta_length' => null, 'h1_count' => null, 'word_count' => null,
            'links' => [], 'issues' => [],
        ];
        try {
            $response = Http::timeout(30)->withOptions(['allow_redirects' => false])
                ->withHeaders(['User-Agent' => 'FastDevWebAudit/1.0'])->get($url);
        } catch (Throwable) {
            $page['issues'][] = 'http_error';

            return $page;
        }
        $page['http_status'] = $response->status();
        if ($response->status() !== 200) {
            $page['issues'][] = 'http_error';

            return $page;
        }

        $dom = new DOMDocument;
        libxml_use_internal_errors(true);
        $dom->loadHTML('<?xml encoding="utf-8"?>'.$response->body(), LIBXML_NOWARNING | LIBXML_NOERROR);
        libxml_clear_errors();
        $xpath = new DOMXPath($dom);

        $title = trim($xpath->evaluate('string(//head/title)'));
        $page['title'] = $title !== '' ? $title : null;
        $meta = trim($xpath->evaluate('string(//meta[@name="description"]/@content)'));
        $page['meta_length'] = $meta !== '' ? mb_strlen($meta) : 0;
        $page['h1_count'] = $xpath->query('//h1')->length;
        $canonical = trim($xpath->evaluate('string(//link[@rel="canonical"]/@href)'));
        $robots = strtolower($xpath->evaluate('string(//meta[@name="robots"]/@content)'));
        $hreflangs = $xpath->query('//link[@rel="alternate"][@hreflang]')->length;

        foreach ($xpath->query('//script|//style|//noscript|//template') as $node) {
            $node->parentNode->removeChild($node);
        }
        $main = $xpath->query('//main')->item(0) ?? $xpath->query('//body')->item(0);
        $text = $main ? preg_replace('/\s+/u', ' ', $main->textContent) : '';
        $page['word_count'] = count(preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY));

        $path = Paths::fromUrl($url);
        $links = [];
        foreach ($xpath->query('//a[@href]') as $a) {
            $href = trim($a->getAttribute('href'));
            if ($href === '' || str_starts_with($href, '#') || preg_match('#^(mailto|tel|javascript|whatsapp):#i', $href)) {
                continue;
            }
            $linkHost = parse_url($href, PHP_URL_HOST);
            if ($linkHost && $host && ltrim(strtolower($linkHost), 'w.') !== ltrim(strtolower($host), 'w.')) {
                continue;   // external link
            }
            if (! $linkHost && ! str_starts_with($href, '/')) {
                continue;
            }
            $linkPath = Paths::fromUrl($href);
            if (preg_match('/\.(png|jpe?g|webp|svg|gif|pdf|xml|ico|css|js)$/i', $linkPath)) {
                continue;
            }
            $links[$linkPath] = true;
        }
        $page['links'] = array_keys($links);

        if ($page['title'] === null) {
            $page['issues'][] = 'missing_title';
        } elseif (mb_strlen($page['title']) > 65) {
            $page['issues'][] = 'title_too_long';
        }
        if ($page['meta_length'] === 0) {
            $page['issues'][] = 'missing_meta';
        } elseif ($page['meta_length'] > 160) {
            $page['issues'][] = 'meta_too_long';
        } elseif ($page['meta_length'] < 70) {
            $page['issues'][] = 'meta_too_short';
        }
        if ($page['h1_count'] === 0) {
            $page['issues'][] = 'h1_missing';
        } elseif ($page['h1_count'] > 1) {
            $page['issues'][] = 'h1_multiple';
        }
        if ($canonical !== '' && Paths::fromUrl($canonical) !== $path) {
            $page['issues'][] = 'canonical_mismatch';
        }
        if (str_contains($robots, 'noindex')) {
            $page['issues'][] = 'noindex_in_sitemap';
        }
        if ($hreflangs === 0) {
            $page['issues'][] = 'missing_hreflang';
        }
        if (Paths::parsePostPath($path) && $page['word_count'] < 300) {
            $page['issues'][] = 'thin_content';
        }

        return $page;
    }

    /** @return list<string> internal paths answering 4xx/5xx */
    private function brokenTargets(array $paths, string $site): array
    {
        $broken = [];
        foreach ($paths as $path) {
            try {
                $status = Http::timeout(15)->withHeaders(['User-Agent' => 'FastDevWebAudit/1.0'])->head($site.$path)->status();
                if ($status === 405) {
                    $status = Http::timeout(15)->get($site.$path)->status();
                }
            } catch (Throwable) {
                $status = 0;
            }
            if ($status === 0 || $status >= 400) {
                $broken[] = $path;
            }
        }

        return $broken;
    }
}
