'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  STAFF_RESOURCE_STATUSES,
  type ApiSuccessResponse,
  type StaffResourceStatus,
  type TourGuideDto,
} from '@zeylanro/shared';
import {
  ArrowRight,
  Award,
  Globe,
  Loader2,
  Pencil,
  Phone,
  Trash2,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CmsImageUploadField } from '@/features/catalog/components/CmsImageUploadField';
import { apiFetch } from '@/services/api-client';

interface GuidesTabProps {
  guides: TourGuideDto[];
  onGuidesChange: (next: TourGuideDto[]) => void;
}

interface GuideFormState {
  fullName: string;
  phone: string;
  licenseNumber: string;
  languagesText: string;
  qualifications: string;
  experienceYears: string;
  photoUrl: string;
  status: StaffResourceStatus;
}

const EMPTY_FORM: GuideFormState = {
  fullName: '',
  phone: '',
  licenseNumber: '',
  languagesText: 'English, Sinhala',
  qualifications: '',
  experienceYears: '6',
  photoUrl: '',
  status: 'ACTIVE',
};

export function GuidesTab({ guides, onGuidesChange }: GuidesTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<GuideFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (g: TourGuideDto) => {
    setEditingId(g.id);
    setForm({
      fullName: g.fullName,
      phone: g.phone,
      licenseNumber: g.licenseNumber ?? '',
      languagesText: g.languages.join(', '),
      qualifications: g.qualifications ?? '',
      experienceYears: String(g.experienceYears),
      photoUrl: g.photoUrl ?? '',
      status: g.status,
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const languages = form.languagesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (languages.length === 0) {
        setError('Please enter at least one spoken language.');
        setSaving(false);
        return;
      }

      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        licenseNumber: form.licenseNumber.trim() || null,
        languages,
        qualifications: form.qualifications.trim() || null,
        experienceYears: Number(form.experienceYears) || 0,
        photoUrl: form.photoUrl.trim() || null,
        status: form.status,
      };

      if (editingId) {
        const res = await apiFetch<ApiSuccessResponse<TourGuideDto>>(
          `/admin/guides/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        onGuidesChange(guides.map((g) => (g.id === editingId ? res.data : g)));
      } else {
        const res = await apiFetch<ApiSuccessResponse<TourGuideDto>>('/admin/guides', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onGuidesChange([res.data, ...guides]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tour guide.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (guide: TourGuideDto) => {
    if (!window.confirm(`Delete tour guide "${guide.fullName}"?`)) return;
    try {
      await apiFetch(`/admin/guides/${guide.id}`, { method: 'DELETE' });
      onGuidesChange(guides.filter((g) => g.id !== guide.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete tour guide.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">
            Licensed Tour Guides
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage SLTDA national guides, chauffeur-guides, spoken languages, and specialties.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="btn-dash-primary"
        >
          <span>Add Tour Guide</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      {error && (
        <div className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="dashboard-panel space-y-4 p-5"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg font-bold text-foreground">
              {editingId ? 'Edit Tour Guide' : 'Add New Tour Guide'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Anura Wickramasinghe"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+94 77 321 9087"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">SLTDA License Number</label>
              <input
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                placeholder="e.g. SLTDA-NG-1482"
                className="h-9 w-full border border-input bg-background px-3 text-xs uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Spoken Languages * (comma-separated)
              </label>
              <input
                required
                value={form.languagesText}
                onChange={(e) => setForm({ ...form, languagesText: e.target.value })}
                placeholder="English, German, Sinhala"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Experience (Years)</label>
              <input
                type="number"
                min={0}
                max={60}
                value={form.experienceYears}
                onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as StaffResourceStatus })
                }
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              >
                {STAFF_RESOURCE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CmsImageUploadField
            label="Tour Guide Portrait Photo"
            hint="Shown on customer quotations (JPG, PNG, or WebP, max 5 MB)."
            folder="guides"
            value={form.photoUrl}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
            compact
          />

          <div>
            <label className="mb-1 block text-xs font-semibold">Qualifications &amp; Specialties</label>
            <textarea
              rows={2}
              value={form.qualifications}
              onChange={(e) => setForm({ ...form, qualifications: e.target.value })}
              placeholder="e.g. SLTDA National Tourist Guide Lecturer — Archaeology & Buddhist Heritage"
              className="w-full border border-input bg-background p-2.5 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowForm(false)}
              className="cursor-pointer rounded-none text-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-none bg-brand text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand/90"
            >
              {saving && <Loader2 className="mr-1.5 size-3.5 animate-spin" />}
              {editingId ? 'Save Changes' : 'Create Tour Guide'}
            </Button>
          </div>
        </form>
      )}

      {guides.length === 0 ? (
        <div className="dashboard-panel p-10 text-center">
          <Award className="mx-auto size-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-semibold text-foreground">No tour guides registered yet</p>
        </div>
      ) : (
        <div className="dashboard-panel divide-y divide-border">
          {guides.map((g) => (
            <div
              key={g.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                {g.photoUrl ? (
                  <Image
                    src={g.photoUrl}
                    alt={g.fullName}
                    width={48}
                    height={48}
                    unoptimized
                    className="size-12 shrink-0 border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center border border-border bg-muted text-muted-foreground">
                    <Award className="size-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-foreground">{g.fullName}</h3>
                    <Badge variant="secondary" className="rounded-none text-[10px] font-semibold">
                      {g.status.replace('_', ' ')}
                    </Badge>
                    {g.licenseNumber && (
                      <span className="border border-border bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold">
                        {g.licenseNumber}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3" />
                      {g.phone}
                    </span>
                    <span>{g.experienceYears} yrs experience</span>
                    <span className="inline-flex items-center gap-1">
                      <Globe className="size-3 text-brand dark:text-[#f29ea7]" />
                      {g.languages.join(', ')}
                    </span>
                  </div>

                  {g.qualifications && (
                    <p className="mt-1.5 text-xs text-muted-foreground">{g.qualifications}</p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditForm(g)}
                  className="h-8 cursor-pointer rounded-none text-xs"
                >
                  <Pencil className="mr-1 size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(g)}
                  className="h-8 cursor-pointer rounded-none text-xs text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
