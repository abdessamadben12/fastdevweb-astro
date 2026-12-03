<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Schema;

/**
 * Settings entered in the admin, stored encrypted. Read with Setting::get('github_token').
 * When a key is empty in the database, the matching .env value is used.
 */
class Setting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['key', 'value'];

    /** Setting key => config() fallback */
    public const KEYS = [
        'github_repo' => 'fastdevweb.publish.github_repo',
        'github_token' => 'fastdevweb.publish.github_token',
        'github_event_type' => 'fastdevweb.publish.github_event_type',
        'gsc_property' => 'fastdevweb.seo.gsc_property',
        'gsc_credentials_json' => 'fastdevweb.seo.gsc_credentials_json',
        'pagespeed_api_key' => 'fastdevweb.seo.pagespeed_api_key',
        'seo_report_recipients' => 'fastdevweb.seo.report_recipients',
        'anthropic_api_key' => 'fastdevweb.ai.anthropic_api_key',
        'anthropic_model' => 'fastdevweb.ai.model',
    ];

    public const SECRET_KEYS = ['github_token', 'gsc_credentials_json', 'pagespeed_api_key', 'anthropic_api_key'];

    public static function get(string $key): ?string
    {
        $stored = Cache::remember("setting.$key", 300, function () use ($key) {
            if (! Schema::hasTable('settings')) {
                return null;
            }
            $raw = static::query()->find($key)?->value;

            return $raw === null ? null : Crypt::decryptString($raw);
        });

        if ($stored !== null && $stored !== '') {
            return $stored;
        }
        $fallback = self::KEYS[$key] ?? null;

        return $fallback ? (config($fallback) ?: null) : null;
    }

    public static function put(string $key, ?string $value): void
    {
        if ($value === null || $value === '') {
            static::query()->whereKey($key)->delete();
        } else {
            static::query()->updateOrCreate(['key' => $key], ['value' => Crypt::encryptString($value)]);
        }
        Cache::forget("setting.$key");
    }

    public static function has(string $key): bool
    {
        return static::get($key) !== null;
    }
}
