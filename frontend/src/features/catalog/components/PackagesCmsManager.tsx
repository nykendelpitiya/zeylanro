'use client';

import { useState, type FormEvent } from 'react';
import {
  CATALOG_CATEGORIES,
  CATALOG_CATEGORY_LABELS,
  type ApiSuccessResponse,
  type CatalogCategory,
  type DestinationDto,
  type TourPackageDto,
} from '@zeylanro/shared';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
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

interface PackagesCmsManagerProps {
  initialPackages: TourPackageDto[];
  destinations: DestinationDto[];
}

interface StopDraft {
  destinationId: string;
  dayNumber: number;
  stopOrder: number;
  notes: string;
}

interface PackageFormState {
  id: string | null;
  title: string;
  slug: string;
  category: CatalogCategory;
  durationDays: string;
  durationNights: string;
  startingPrice: string;
  originalPrice: string;
  summary: string;
  description: string;
  inclusionsText: string;
  exclusionsText: string;
  coverImageUrl: string;
  isFeatured: boolean;
  isPublished: boolean;
  stops: StopDraft[];
}

const EMPTY_FORM: PackageFormState = {
  id: null,
  title: '',
  slug: '',
  category: 'cultural',
  durationDays: '7',
  durationNights: '6',
  startingPrice: '980',
  originalPrice: '',
  summary: '',
  description: '',
  inclusionsText:
    'Private air-conditioned vehicle & fuel\nEnglish-speaking SLTDA chauffeur-guide\nZero-Commission Tourist Detour Guarantee',
  exclusionsText: 'International flights\nPersonal expenses & lunches',
  coverImageUrl: '',
  isFeatured: false,
  isPublished: true,
  stops: [],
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

export function PackagesCmsManager({
  initialPackages,
  destinations,
}: PackagesCmsManagerProps) {
  const [packages, setPackages] = useState<TourPackageDto[]>(initialPackages);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<PackageFormState>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEdit = (pkg: TourPackageDto) => {
    setForm({
      id: pkg.id,
      title: pkg.title,
      slug: pkg.slug,
      category: (CATALOG_CATEGORIES.includes(pkg.category as CatalogCategory)
        ? pkg.category
        : 'cultural') as CatalogCategory,
      durationDays: String(pkg.durationDays),
      durationNights: String(pkg.durationNights),
      startingPrice: String(pkg.startingPrice),
      originalPrice: pkg.originalPrice !== null ? String(pkg.originalPrice) : '',
      summary: pkg.summary,
      description: pkg.description,
      inclusionsText: pkg.inclusions.join('\n'),
      exclusionsText: pkg.exclusions.join('\n'),
      coverImageUrl: pkg.coverImageUrl ?? '',
      isFeatured: pkg.isFeatured,
      isPublished: pkg.isPublished,
      stops: pkg.stops.map((s) => ({
        destinationId: s.destinationId,
        dayNumber: s.dayNumber,
        stopOrder: s.stopOrder,
        notes: s.notes ?? '',
      })),
    });
    setErrorMsg(null);
    setSuccessMsg(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addStop = () => {
    const firstDestId = destinations[0]?.id ?? '';
    if (!firstDestId) return;
    setForm((prev) => ({
      ...prev,
      stops: [
        ...prev.stops,
        {
          destinationId: firstDestId,
          dayNumber: prev.stops.length + 1,
          stopOrder: prev.stops.length + 1,
          notes: '',
        },
      ],
    }));
  };

  const updateStop = (index: number, patch: Partial<StopDraft>) => {
    setForm((prev) => ({
      ...prev,
      stops: prev.stops.map((stop, idx) =>
        idx === index ? { ...stop, ...patch } : stop
      ),
    }));
  };

  const removeStop = (index: number) => {
    setForm((prev) => ({
      ...prev,
      stops: prev.stops.filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim() || slugify(form.title),
      category: form.category,
      durationDays: Number(form.durationDays),
      durationNights: Number(form.durationNights),
      startingPrice: Number(form.startingPrice),
      originalPrice: form.originalPrice.trim() ? Number(form.originalPrice) : null,
      summary: form.summary.trim(),
      description: form.description.trim(),
      inclusions: splitLines(form.inclusionsText),
      exclusions: splitLines(form.exclusionsText),
      coverImageUrl: form.coverImageUrl.trim() || null,
      gallery: [],
      isFeatured: form.isFeatured,
      isPublished: form.isPublished,
      stops: form.stops.map((s, idx) => ({
        destinationId: s.destinationId,
        dayNumber: Number(s.dayNumber),
        stopOrder: idx + 1,
        notes: s.notes.trim() || null,
      })),
    };

    try {
      if (form.id) {
        const res = await apiFetch<ApiSuccessResponse<TourPackageDto>>(
          `/admin/packages/${form.id}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        setPackages((prev) =>
          prev.map((p) => (p.id === res.data.id ? res.data : p))
        );
        setSuccessMsg(`Updated "${res.data.title}" successfully.`);
      } else {
        const res = await apiFetch<ApiSuccessResponse<TourPackageDto>>(
          '/admin/packages',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        setPackages((prev) => [res.data, ...prev]);
        setSuccessMsg(`Created "${res.data.title}" successfully.`);
      }
      setShowForm(false);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to save tour package.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickToggle = async (
    pkg: TourPackageDto,
    field: 'isPublished' | 'isFeatured'
  ) => {
    setBusyId(pkg.id);
    setErrorMsg(null);
    try {
      const res = await apiFetch<ApiSuccessResponse<TourPackageDto>>(
        `/admin/packages/${pkg.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ [field]: !pkg[field] }),
        }
      );
      setPackages((prev) =>
        prev.map((p) => (p.id === res.data.id ? res.data : p))
      );
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to update status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (pkg: TourPackageDto) => {
    if (!window.confirm(`Delete "${pkg.title}"? This cannot be undone.`)) return;
    setBusyId(pkg.id);
    setErrorMsg(null);
    try {
      await apiFetch(`/admin/packages/${pkg.id}`, { method: 'DELETE' });
      setPackages((prev) => prev.filter((p) => p.id !== pkg.id));
      setSuccessMsg(`Deleted "${pkg.title}".`);
    } catch (err) {
      setErrorMsg(
        err instanceof ApiClientError ? err.message : 'Failed to delete package.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground sm:text-3xl">
            Tour Packages CMS
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Create, edit, and publish multi-day Sri Lanka itineraries with day-by-day
            destination stops and USD starting prices.
          </p>
        </div>

        <Button
          type="button"
          onClick={openCreate}
          className="btn-architectural h-10 cursor-pointer rounded-none bg-brand px-4 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
        >
          <Plus className="mr-1.5 size-4" />
          New Tour Package
        </Button>
      </div>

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

      {showForm && (
        <form
          onSubmit={handleSave}
          className="space-y-5 border border-brand/30 bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-serif text-xl font-bold text-foreground">
              {form.id ? 'Edit Tour Package' : 'Create New Tour Package'}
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
              <label className="mb-1 block text-xs font-semibold">Package Title *</label>
              <Input
                required
                value={form.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((p) => ({
                    ...p,
                    title: val,
                    slug: p.id ? p.slug : slugify(val),
                  }));
                }}
                placeholder="Cultural Triangle & Hill Country"
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">URL Slug *</label>
              <Input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((p) => ({ ...p, slug: slugify(e.target.value) }))
                }
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Category *</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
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
              <label className="mb-1 block text-xs font-semibold">Days *</label>
              <Input
                type="number"
                min={1}
                max={60}
                required
                value={form.durationDays}
                onChange={(e) =>
                  setForm((p) => ({ ...p, durationDays: e.target.value }))
                }
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">Nights *</label>
              <Input
                type="number"
                min={0}
                max={59}
                required
                value={form.durationNights}
                onChange={(e) =>
                  setForm((p) => ({ ...p, durationNights: e.target.value }))
                }
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Starting Price (USD) *
              </label>
              <Input
                type="number"
                min={0}
                step="0.01"
                required
                value={form.startingPrice}
                onChange={(e) =>
                  setForm((p) => ({ ...p, startingPrice: e.target.value }))
                }
                className="rounded-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Original Price (USD, optional)
              </label>
              <Input
                type="number"
                min={0}
                step="0.01"
                value={form.originalPrice}
                onChange={(e) =>
                  setForm((p) => ({ ...p, originalPrice: e.target.value }))
                }
                className="rounded-none"
              />
            </div>

            <div className="sm:col-span-2">
              <CmsImageUploadField
                label="Package Cover Image (1200 × 800)"
                hint="Recommended: 1200 × 800 WebP/JPG (max 5 MB)"
                folder="packages"
                value={form.coverImageUrl}
                onChange={(url) => setForm((p) => ({ ...p, coverImageUrl: url }))}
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
                Inclusions (one per line)
              </label>
              <textarea
                rows={4}
                value={form.inclusionsText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, inclusionsText: e.target.value }))
                }
                className="w-full border border-input bg-background px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                Exclusions (one per line)
              </label>
              <textarea
                rows={4}
                value={form.exclusionsText}
                onChange={(e) =>
                  setForm((p) => ({ ...p, exclusionsText: e.target.value }))
                }
                className="w-full border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Ordered Day-by-Day Stops */}
          <div className="space-y-3 border border-border bg-muted/20 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-foreground">
                  Day-by-Day Itinerary Stops
                </h3>
                <p className="text-xs text-muted-foreground">
                  Link destinations to specific days in this package.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={addStop}
                disabled={destinations.length === 0}
                className="h-8 cursor-pointer rounded-none text-xs"
              >
                <Plus className="mr-1 size-3.5" />
                Add Stop
              </Button>
            </div>

            {form.stops.map((stop, idx) => (
              <div
                key={`stop-${idx}`}
                className="grid gap-3 border border-border bg-background p-3 sm:grid-cols-12"
              >
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-semibold">Day #</label>
                  <Input
                    type="number"
                    min={1}
                    max={60}
                    value={stop.dayNumber}
                    onChange={(e) =>
                      updateStop(idx, { dayNumber: Number(e.target.value) })
                    }
                    className="h-8 rounded-none text-xs"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-[11px] font-semibold">
                    Destination
                  </label>
                  <select
                    value={stop.destinationId}
                    onChange={(e) =>
                      updateStop(idx, { destinationId: e.target.value })
                    }
                    className="h-8 w-full border border-input bg-background px-2 text-xs"
                  >
                    {destinations.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-5">
                  <label className="mb-1 block text-[11px] font-semibold">
                    Day Notes
                  </label>
                  <Input
                    value={stop.notes}
                    onChange={(e) => updateStop(idx, { notes: e.target.value })}
                    placeholder="e.g. Climb Sigiriya at sunrise & village lunch."
                    className="h-8 rounded-none text-xs"
                  />
                </div>
                <div className="flex items-end justify-end sm:col-span-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => removeStop(idx)}
                  >
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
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
              Featured Package
            </label>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              disabled={isSaving}
              className="btn-architectural h-10 cursor-pointer rounded-none bg-brand px-6 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-dark"
            >
              {isSaving && <Loader2 className="mr-2 size-3.5 animate-spin" />}
              {form.id ? 'Save Package' : 'Create Package'}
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

      {/* Packages Table */}
      <div className="overflow-x-auto border border-border bg-card">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/40 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Package</th>
              <th className="px-4 py-3">Duration</th>
              <th className="px-4 py-3">Starting USD</th>
              <th className="px-4 py-3">Stops</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {packages.map((pkg) => {
              const isBusy = busyId === pkg.id;
              return (
                <tr key={pkg.id} className="hover:bg-muted/20">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{pkg.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {CATALOG_CATEGORY_LABELS[pkg.category as CatalogCategory] ??
                        pkg.category}{' '}
                      · /{pkg.slug}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {pkg.durationDays}D / {pkg.durationNights}N
                  </td>
                  <td className="px-4 py-3 font-semibold text-foreground">
                    ${pkg.startingPrice.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">
                    {pkg.stops.length} stops
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        variant={pkg.isPublished ? 'default' : 'outline'}
                        className={cn(
                          'rounded-none text-[10px]',
                          pkg.isPublished && 'bg-emerald-600 text-white'
                        )}
                      >
                        {pkg.isPublished ? 'Published' : 'Draft'}
                      </Badge>
                      {pkg.isFeatured && (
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
                        onClick={() => handleQuickToggle(pkg, 'isPublished')}
                      >
                        {pkg.isPublished ? (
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
                        onClick={() => handleQuickToggle(pkg, 'isFeatured')}
                      >
                        <Star
                          className={cn(
                            'size-4',
                            pkg.isFeatured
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
                        onClick={() => openEdit(pkg)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        disabled={isBusy}
                        onClick={() => handleDelete(pkg)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}

            {packages.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                >
                  No tour packages yet. Run <code>npm run db:seed:catalog</code> or click
                  New Tour Package.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
