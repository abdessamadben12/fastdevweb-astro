<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Redirect extends Model
{
    protected $fillable = ['from_path', 'to_path', 'status_code'];

    /** "/blog/x" -> "/blog/x/" (canonical form of the site's pages) */
    public static function normalize(string $path): string
    {
        $path = '/'.ltrim(trim($path), '/');
        $path = preg_replace('#/+#', '/', $path);
        if (! str_ends_with($path, '/') && ! preg_match('/\.[a-z0-9]+$/i', $path)) {
            $path .= '/';
        }

        return $path;
    }

    /** Keep one hop: A -> B and B -> C becomes A -> C */
    public static function point(string $from, string $to, int $code = 301): void
    {
        $from = self::normalize($from);
        $to = self::normalize($to);
        if ($from === $to) {
            return;
        }
        static::where('from_path', $to)->delete();          // the new path is a real page again
        static::where('to_path', $from)->update(['to_path' => $to]);
        static::updateOrCreate(['from_path' => $from], ['to_path' => $to, 'status_code' => $code]);
    }
}
