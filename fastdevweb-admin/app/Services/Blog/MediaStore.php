<?php

namespace App\Services\Blog;

use App\Models\Media;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;

/** Uploads: resized and converted to WebP (lighter pages, better Core Web Vitals) */
class MediaStore
{
    public function store(UploadedFile $file, ?int $userId = null, ?string $altFr = null, ?string $altEn = null): Media
    {
        [$binary, $width, $height] = $this->toWebp($file->getRealPath(), $file->getMimeType());
        $base = Str::slug(pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME)) ?: 'image';
        $path = 'media/'.now()->format('Y/m').'/'.Str::limit($base, 60, '').'-'.Str::lower(Str::random(6)).'.webp';
        Storage::disk(config('fastdevweb.media.disk'))->put($path, $binary);

        return Media::create([
            'path' => $path,
            'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
            'mime_type' => 'image/webp',
            'size_bytes' => strlen($binary),
            'width' => $width,
            'height' => $height,
            'alt_fr' => $altFr,
            'alt_en' => $altEn,
            'uploaded_by' => $userId,
        ]);
    }

    /** Imports a file from disk (migration of the old articles) */
    public function storeFromPath(string $sourcePath, ?string $altFr = null, ?string $altEn = null): Media
    {
        $file = new UploadedFile($sourcePath, basename($sourcePath), mime_content_type($sourcePath), null, true);

        return $this->store($file, null, $altFr, $altEn);
    }

    /** @return array{0: string, 1: int, 2: int} */
    public function toWebp(string $path, ?string $mime): array
    {
        $image = match ($mime) {
            'image/jpeg' => @imagecreatefromjpeg($path),
            'image/png' => @imagecreatefrompng($path),
            'image/webp' => @imagecreatefromwebp($path),
            'image/gif' => @imagecreatefromgif($path),
            default => false,
        };
        if (! $image) {
            throw new RuntimeException('Format d\'image non pris en charge.');
        }

        // Keep transparency (PNG logos, illustrations)
        imagepalettetotruecolor($image);
        imagealphablending($image, true);
        imagesavealpha($image, true);

        $width = imagesx($image);
        $height = imagesy($image);
        $max = config('fastdevweb.media.max_width');
        if ($width > $max) {
            $newHeight = (int) round($height * $max / $width);
            $resized = imagecreatetruecolor($max, $newHeight);
            imagealphablending($resized, false);
            imagesavealpha($resized, true);
            imagefill($resized, 0, 0, imagecolorallocatealpha($resized, 0, 0, 0, 127));
            imagecopyresampled($resized, $image, 0, 0, 0, 0, $max, $newHeight, $width, $height);
            imagedestroy($image);
            $image = $resized;
            [$width, $height] = [$max, $newHeight];
        }

        ob_start();
        imagewebp($image, null, config('fastdevweb.media.webp_quality'));
        $binary = ob_get_clean();
        imagedestroy($image);

        return [$binary, $width, $height];
    }

    public function delete(Media $media): void
    {
        Storage::disk(config('fastdevweb.media.disk'))->delete($media->path);
        $media->delete();
    }
}
