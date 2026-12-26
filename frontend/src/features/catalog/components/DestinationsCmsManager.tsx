'use client';

import { useState, type FormEvent } from 'react';
import {
  CATALOG_CATEGORIES,
  CATALOG_CATEGORY_LABELS,
  type ApiSuccessResponse,
  type CatalogCategory,
  type DestinationDto,
  type DestinationRouteDto,
  type NearbyPlaceDto,
} from '@zeylanro/shared';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Route as RouteIcon,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { ApiClientError, apiFetch } from '@/services/api-client';
import { CmsImageUploadField } from './CmsImageUploadField';

interface DestinationsCmsManagerProps {
  initialDestinations: DestinationDto[];
  initialRoutes: DestinationRouteDto[];
}

interface NearbyPlaceDraft {
  name: string;
  distance: string;
  description: string;
  imageUrl: string;
}

interface DestinationFormState {
  id: string | null;
  name: string;
  slug: string;
  category: CatalogCategory;
  region: string;
  driveFromColombo: string;
  bestSeason: string;
  idealStay: string;
  summary: string;
  description: string;
  highlightsText: string;
  attractionsText: string;
  imageUrl: string;
  heroImageUrl: string;
  coordsLabel: string;
  mapPinX: string;
  mapPinY: string;
  nearbyPlaces: NearbyPlaceDraft[];
  isFeatured: boolean;
  isPublished: boolean;
}

const EMPTY_FORM: DestinationFormState = {
  id: null,
  name: '',
  slug: '',
  category: 'cultural',
  region: '',
  driveFromColombo: '',
  bestSeason: '',
  idealStay: '',
  summary: '',
  description: '',
  highlightsText: '',
  attractionsText: '',
  imageUrl: '',
  heroImageUrl: '',
  coordsLabel: '',
  mapPinX: '',
  mapPinY: '',
  nearbyPlaces: [],
  isFeatured: false,
  isPublished: true,
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function DestinationsCmsManager({
  initialDestinations,
  initialRoutes,
}: DestinationsCmsManagerProps) {
  const [activeTab, setActiveTab] = useState<'destinations' | 'routes'>('destinations');
  const [destinations, setDestinations] = useState<DestinationDto[]>(initialDestinations);
  const [routes, setRoutes] = useState<DestinationRouteDto[]>(initialRoutes);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<DestinationFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Route form state
  const [originId, setOriginId] = useState(initialDestinations[0]?.id ?? '');
  const [targetId, setTargetId] = useState(initialDestinations[1]?.id ?? '');
  const [durationMinutes, setDurationMinutes] = useState('150');
  const [distanceKm, setDistanceKm] = useState('95');
  const [routeNotes, setRouteNotes] = useState('');
  const [isSavingRoute, setIsSavingRoute] = useState(false);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (dest: DestinationDto) => {
    setForm({
      id: dest.id,
      name: dest.name,
      slug: dest.slug,
      category: (CATALOG_CATEGORIES.includes(dest.category as CatalogCategory)
        ? dest.category
        : 'cultural') as CatalogCategory,
      region: dest.region,
      driveFromColombo: dest.driveFromColombo ?? '',
      bestSeason: dest.bestSeason ?? '',
      idealStay: dest.idealStay ?? '',
      summary: dest.summary,
      description: dest.description,
      highlightsText: dest.highlights.join('\n'),
      attractionsText: dest.attractions.join('\n'),
      imageUrl: dest.imageUrl ?? '',
      heroImageUrl: dest.heroImageUrl ?? '',
      coordsLabel: dest.coordsLabel ?? '',
      mapPinX: dest.mapPinX !== null ? String(dest.mapPinX) : '',
      mapPinY: dest.mapPinY !== null ? String(dest.mapPinY) : '',
      nearbyPlaces: (dest.nearbyPlaces ?? []).map((p: NearbyPlaceDto) => ({
        name: p.name,
        distance: p.distance,
        description: p.description,
        imageUrl: p.imageUrl ?? '',
      })),
      isFeatured: dest.isFeatured,
      isPublished: dest.isPublished,
    });
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveDestination = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      category: form.category,
      region: form.region.trim(),
      driveFromColombo: form.driveFromColombo.trim() || null,
      bestSeason: form.bestSeason.trim() || null,
      idealStay: form.idealStay.trim() || null,
      summary: form.summary.trim(),
      description: form.description.trim(),
      highlights: splitLines(form.highlightsText),
      attractions: splitLines(form.attractionsText),
      imageUrl: form.imageUrl.trim() || null,
      heroImageUrl: form.heroImageUrl.trim() || null,
      coordsLabel: form.coordsLabel.trim() || null,
      mapPinX: form.mapPinX.trim() !== '' ? Number(form.mapPinX) : null,
      mapPinY: form.mapPinY.trim() !== '' ? Number(form.mapPinY) : null,
      nearbyPlaces: form.nearbyPlaces
        .filter((p) => p.name.trim().length > 0 && p.description.trim().length >= 10)
        .map((p) => ({
          name: p.name.trim(),
          distance: p.distance.trim() || 'Nearby',
          description: p.description.trim(),
          imageUrl: p.imageUrl.trim() || null,
        })),
      gallery: [],
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
    };

    try {
      if (form.id) {
        const res = await apiFetch<ApiSuccessResponse<DestinationDto>>(
          `/admin/destinations/${form.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        setDestinations((prev) =>
          prev.map((d) => (d.id === res.data.id ? res.data : d))
        );
        setSuccessMsg(`Updated "${res.data.name}" successfully.`);
      } else {
        const res = await apiFetch<ApiSuccessResponse<DestinationDto>>(
          '/admin/destinations',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        setDestinations((prev) => [res.data, ...prev]);
        setSuccessMsg(`Created "${res.data.name}" successfully.`);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to save destination.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickToggle = async (
    dest: DestinationDto,
    field: 'isPublished' | 'isFeatured'
  ) => {
    setBusyId(dest.id);
    setErrorMsg(null);
    try {
      const res = await apiFetch<ApiSuccessResponse<DestinationDto>>(
        `/admin/destinations/${dest.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ [field]: !dest[field] }),
        }
      );
      setDestinations((prev) =>
        prev.map((d) => (d.id === res.data.id ? res.data : d))
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Could not update status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteDestination = async (dest: DestinationDto) => {
    if (!window.confirm(`Delete "${dest.name}"? This cannot be undone.`)) return;
    setBusyId(dest.id);
    setErrorMsg(null);
    try {
      await apiFetch(`/admin/destinations/${dest.id}`, { method: 'DELETE' });
      setDestinations((prev) => prev.filter((d) => d.id !== dest.id));
      setRoutes((prev) =>
        prev.filter(
          (r) =>
            r.originDestinationId !== dest.id && r.targetDestinationId !== dest.id
        )
      );
      setSuccessMsg(`Deleted "${dest.name}".`);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError
          ? err.message
          : 'Cannot delete destination while used in a tour package.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveRoute = async (e: FormEvent) => {
    e.preventDefault();
    setIsSavingRoute(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await apiFetch<ApiSuccessResponse<DestinationRouteDto>>(
        '/admin/routes',
        {
          method: 'POST',
          body: JSON.stringify({
            originDestinationId: originId,
            targetDestinationId: targetId,
            durationMinutes: Number(durationMinutes),
            distanceKm: Number(distanceKm),
            notes: routeNotes.trim() || null,
          }),
        }
      );
      setRoutes((prev) => {
        const exists = prev.some((r) => r.id === res.data.id);
        return exists
          ? prev.map((r) => (r.id === res.data.id ? res.data : r))
          : [res.data, ...prev];
      });
      setRouteNotes('');
      setSuccessMsg(
        `Saved route: ${res.data.originName} → ${res.data.targetName}.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to save drive route.'
      );
    } finally {
      setIsSavingRoute(false);
    }
  };

  const handleDeleteRoute = async (routeId: string) => {
    setBusyId(routeId);
    setErrorMsg(null);
    try {
      await apiFetch(`/admin/routes/${routeId}`, { method: 'DELETE' });
      setRoutes((prev) => prev.filter((r) => r.id !== routeId));
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to delete route.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Destinations &amp; Drive Routes CMS
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage Sri Lanka destinations, publish statuses, and predefined inter-city
            drive times.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            onClick={openCreate}
            className="btn-architectural h-10 cursor-pointer rounded-none bg-brand px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
          >
            <Plus className="mr-1.5 size-4" />
            Add Destination
          </Button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab('destinations')}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors',
            activeTab === 'destinations'
              ? 'border-brand text-brand dark:border-[#f5c542] dark:text-[#fce7a2]'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <MapPin className="size-3.5" />
          Destinations ({destinations.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('routes')}
          className={cn(
            'inline-flex cursor-pointer items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors',
            activeTab === 'routes'
              ? 'border-brand text-brand dark:border-[#f5c542] dark:text-[#fce7a2]'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          <RouteIcon className="size-3.5" />
          Predefined Drive Routes ({routes.length})
        </button>
      </div>

      {/* Feedback Alerts */}
      {errorMsg && (
        <div className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMsg}
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-2 border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="size-4 shrink-0" />
          {successMsg}
        </div>
      )}

      {/* Create / Edit Destination Form */}
      {showForm && (
        <form
          onSubmit={handleSaveDestination}
          className="space-y-5 border border-brand/30 bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-serif text-xl font-bold text-foreground">
              {form.id ? 'Edit Destination' : 'Create New Destination'}
            </h2>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Name *</label>
              <Input
                required
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: val,
                    slug: prev.id ? prev.slug : slugify(val),
                  }));
                }}
                placeholder="e.g. Sigiriya Rock Fortress"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">URL Slug *</label>
              <Input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, slug: slugify(e.target.value) }))
                }
                placeholder="sigiriya-rock-fortress"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Category *</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    category: e.target.value as CatalogCategory,
                  }))
                }
                className="h-9 w-full border border-input bg-background px-3 text-sm"
              >
                {CATALOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATALOG_CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Region *</label>
              <Input
                required
                value={form.region}
                onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
                placeholder="Cultural Triangle"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Drive from Colombo</label>
              <Input
                value={form.driveFromColombo}
                onChange={(e) =>
                  setForm((p) => ({ ...p, driveFromColombo: e.target.value }))
                }
                placeholder="3.5 hrs from Colombo"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Best Season</label>
              <Input
                value={form.bestSeason}
                onChange={(e) => setForm((p) => ({ ...p, bestSeason: e.target.value }))}
                placeholder="Jan – Apr & Jul – Sep"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Ideal Stay</label>
              <Input
                value={form.idealStay}
                onChange={(e) => setForm((p) => ({ ...p, idealStay: e.target.value }))}
                placeholder="2 Nights"
                className="rounded-none"
              />
            </div>

            <div className="sm:col-span-2">
              <CmsImageUploadField
                label="Card Image (1200 × 900)"
                hint="Recommended: 1200 × 900 WebP/JPG (max 5 MB)"
                folder="destinations"
                value={form.imageUrl}
                onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <CmsImageUploadField
                label="Hero Banner Image (1920 × 700)"
                hint="Widescreen banner for the destination detail page (max 5 MB)"
                folder="heroes"
                value={form.heroImageUrl}
                onChange={(url) => setForm((p) => ({ ...p, heroImageUrl: url }))}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">GPS Coordinates Label</label>
              <Input
                value={form.coordsLabel}
                onChange={(e) => setForm((p) => ({ ...p, coordsLabel: e.target.value }))}
                placeholder="7.9570° N, 80.7603° E"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Map Pin X (0–100%)</label>
              <Input
                type="number"
                step="0.5"
                min={0}
                max={100}
                value={form.mapPinX}
                onChange={(e) => setForm((p) => ({ ...p, mapPinX: e.target.value }))}
                placeholder="52"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Map Pin Y (0–100%)</label>
              <Input
                type="number"
                step="0.5"
                min={0}
                max={100}
                value={form.mapPinY}
                onChange={(e) => setForm((p) => ({ ...p, mapPinY: e.target.value }))}
                placeholder="46"
                className="rounded-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Short Summary *</label>
            <textarea
              required
              rows={2}
              value={form.summary}
              onChange={(e) => setForm((p) => ({ ...p, summary: e.target.value }))}
              className="w-full border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Full Description *</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full border border-input bg-background px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Highlights (one per line)
              </label>
              <textarea
                rows={4}
                value={form.highlightsText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, highlightsText: e.target.value }))
                }
                placeholder="Sunrise climb&#10;Royal Water Gardens"
                className="w-full border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Nearby Attraction Tags (one per line)
              </label>
              <textarea
                rows={4}
                value={form.attractionsText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, attractionsText: e.target.value }))
                }
                placeholder="Pidurangala Rock&#10;Minneriya Safari"
                className="w-full border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Structured Nearby Places to Visit Editor (3 Cards on Detail Page) */}
          <div className="space-y-3 border border-border bg-muted/20 p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Nearby Places to Visit (Detail Page Cards)
                </h3>
                <p className="text-xs text-muted-foreground">
                  Add up to 3 attractions with distance, description, and image path.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={form.nearbyPlaces.length >= 6}
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    nearbyPlaces: [
                      ...p.nearbyPlaces,
                      {
                        name: '',
                        distance: '15 mins · 5 km',
                        description: '',
                        imageUrl: '',
                      },
                    ],
                  }))
                }
                className="h-8 cursor-pointer rounded-none text-xs"
              >
                <Plus className="mr-1 size-3.5" />
                Add Nearby Place
              </Button>
            </div>

            {form.nearbyPlaces.map((place, idx) => (
              <div
                key={`nearby-${idx}`}
                className="grid gap-3 border border-border bg-background p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold">
                    Attraction Name *
                  </label>
                  <Input
                    value={place.name}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        nearbyPlaces: p.nearbyPlaces.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="e.g. Pidurangala Rock"
                    className="h-8 rounded-none text-xs"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-[11px] font-semibold">
                    Distance *
                  </label>
                  <Input
                    value={place.distance}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        nearbyPlaces: p.nearbyPlaces.map((item, i) =>
                          i === idx ? { ...item, distance: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="10 mins · 2 km"
                    className="h-8 rounded-none text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <CmsImageUploadField
                    label="Attraction Image (800 × 600)"
                    folder="nearby"
                    compact
                    value={place.imageUrl}
                    onChange={(url) =>
                      setForm((p) => ({
                        ...p,
                        nearbyPlaces: p.nearbyPlaces.map((item, i) =>
                          i === idx ? { ...item, imageUrl: url } : item
                        ),
                      }))
                    }
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        nearbyPlaces: p.nearbyPlaces.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
                <div className="sm:col-span-12">
                  <label className="mb-1 block text-[11px] font-semibold">
                    Short Description *
                  </label>
                  <textarea
                    rows={2}
                    value={place.description}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        nearbyPlaces: p.nearbyPlaces.map((item, i) =>
                          i === idx ? { ...item, description: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Concise 1–2 sentence description for tourists..."
                    className="w-full border border-input bg-background px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isPublished: e.target.checked }))
                }
                className="size-4 accent-brand"
              />
              Published on Public Website
            </label>

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                }
                className="size-4 accent-brand"
              />
              Featured Destination
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="btn-architectural h-10 cursor-pointer rounded-none bg-brand px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
            >
              {isSaving && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {form.id ? 'Save Changes' : 'Create Destination'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
              className="h-10 cursor-pointer rounded-none text-xs"
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* TAB 1: DESTINATIONS TABLE */}
      {activeTab === 'destinations' && (
        <div className="overflow-x-auto border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">Region</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {destinations.map((dest) => {
                const isBusy = busyId === dest.id;
                return (
                  <tr key={dest.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-foreground">{dest.name}</p>
                      <p className="text-xs text-muted-foreground">/{dest.slug}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {dest.region}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary" className="rounded-none text-[10px]">
                        {CATALOG_CATEGORY_LABELS[dest.category as CatalogCategory] ??
                          dest.category}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={dest.isPublished ? 'default' : 'outline'}
                          className={cn(
                            'rounded-none text-[10px]',
                            dest.isPublished && 'bg-emerald-600 text-white'
                          )}
                        >
                          {dest.isPublished ? 'Published' : 'Draft'}
                        </Badge>
                        {dest.isFeatured && (
                          <Badge className="rounded-none bg-[#f5c542] text-[10px] text-black">
                            Featured
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={isBusy}
                          title={dest.isPublished ? 'Unpublish' : 'Publish'}
                          onClick={() => handleQuickToggle(dest, 'isPublished')}
                        >
                          {dest.isPublished ? (
                            <Eye className="size-4 text-emerald-600" />
                          ) : (
                            <EyeOff className="size-4 text-muted-foreground" />
                          )}
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={isBusy}
                          title="Toggle Featured"
                          onClick={() => handleQuickToggle(dest, 'isFeatured')}
                        >
                          <Star
                            className={cn(
                              'size-4',
                              dest.isFeatured
                                ? 'fill-[#f5c542] text-[#f5c542]'
                                : 'text-muted-foreground'
                            )}
                          />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={isBusy}
                          title="Edit"
                          onClick={() => openEdit(dest)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          disabled={isBusy}
                          title="Delete"
                          onClick={() => handleDeleteDestination(dest)}
                        >
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {destinations.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    No destinations yet. Run <code>npm run db:seed:catalog</code> or click
                    Add Destination.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: PREDEFINED DRIVE ROUTES */}
      {activeTab === 'routes' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveRoute}
            className="grid gap-4 border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-5"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold">Origin *</label>
              <select
                required
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
                className="h-9 w-full border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Select origin...</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Target *</label>
              <select
                required
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="h-9 w-full border border-input bg-background px-2.5 text-sm"
              >
                <option value="">Select target...</option>
                {destinations.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Drive Time (mins) *</label>
              <Input
                type="number"
                min={10}
                max={1440}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Distance (km) *</label>
              <Input
                type="number"
                step="0.1"
                min={1}
                max={1000}
                required
                value={distanceKm}
                onChange={(e) => setDistanceKm(e.target.value)}
                className="rounded-none"
              />
            </div>

            <div className="flex items-end">
              <Button
                type="submit"
                disabled={isSavingRoute || !originId || !targetId}
                className="btn-architectural h-9 w-full cursor-pointer rounded-none bg-brand text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
              >
                {isSavingRoute ? 'Saving...' : 'Save Route'}
              </Button>
            </div>

            <div className="sm:col-span-2 lg:col-span-5">
              <label className="mb-1 block text-xs font-semibold">Route Notes</label>
              <Input
                value={routeNotes}
                onChange={(e) => setRouteNotes(e.target.value)}
                placeholder="e.g. Scenic drive via Dambulla Cave Temple & Matale spice hills."
                className="rounded-none"
              />
            </div>
          </form>

          <div className="overflow-x-auto border border-border bg-card">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Origin → Target</th>
                  <th className="px-4 py-3">Drive Time</th>
                  <th className="px-4 py-3">Distance</th>
                  <th className="px-4 py-3">Notes</th>
                  <th className="px-4 py-3 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {routes.map((route) => (
                  <tr key={route.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium text-foreground">
                      {route.originName} → {route.targetName}
                    </td>
                    <td className="px-4 py-3 text-xs">{route.durationMinutes} mins</td>
                    <td className="px-4 py-3 text-xs">{route.distanceKm} km</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {route.notes ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={busyId === route.id}
                        onClick={() => handleDeleteRoute(route.id)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}

                {routes.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-sm text-muted-foreground"
                    >
                      No predefined drive routes configured yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
