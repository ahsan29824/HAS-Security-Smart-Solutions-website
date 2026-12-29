<?php

namespace App\Models;

use App\Models\Concerns\HasSlug;
use App\Models\Concerns\RefreshesStorefront;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['name', 'slug', 'icon', 'short_description', 'description', 'includes', 'sort_order', 'is_active'])]
class Category extends Model
{
    use HasSlug, RefreshesStorefront;

    /** Icon keys the storefront can draw. */
    public const ICONS = [
        'cctv' => 'CCTV camera',
        'fire' => 'Fire alarm',
        'access' => 'Access control',
        'intercom' => 'Intercom',
        'pos' => 'POS terminal',
        'gate' => 'Gate barrier',
        'network' => 'Networking',
        'building' => 'Smart building',
        'ipcam' => 'IP camera',
        'ptz' => 'PTZ camera',
        'recorder' => 'Recorder',
        'home' => 'Smart home camera',
        'dash' => 'Dashcam',
        'display' => 'Display',
        'speaker' => 'Loudspeaker',
        'conference' => 'Conference microphone',
        'proaudio' => 'Pro audio',
        'shield' => 'Shield',
    ];

    protected static function booted(): void
    {
        // A new category goes to the end of the list, not in front of the others.
        static::creating(fn (self $category) => $category->sort_order ??= (int) static::max('sort_order') + 1);
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    protected function casts(): array
    {
        return ['includes' => 'array', 'is_active' => 'boolean'];
    }
}
