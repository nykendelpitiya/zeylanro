'use client';

import { useState, type FormEvent } from 'react';
import Image from 'next/image';
import {
  STAFF_RESOURCE_STATUSES,
  type ApiSuccessResponse,
  type DriverDto,
  type LicenseExpiryStatus,
  type StaffResourceStatus,
} from '@zeylanro/shared';
import {
  AlertTriangle,
  ArrowRight,
  Loader2,
  Pencil,
  Phone,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CmsImageUploadField } from '@/features/catalog/components/CmsImageUploadField';
import { apiFetch } from '@/services/api-client';

interface DriversTabProps {
  drivers: DriverDto[];
  onDriversChange: (next: DriverDto[]) => void;
}

interface DriverFormState {
  fullName: string;
  phone: string;
  licenseNumber: string;
  licenseExpiryDate: string;
  experienceYears: string;
  photoUrl: string;
  status: StaffResourceStatus;
  notes: string;
}

const EMPTY_FORM: DriverFormState = {
  fullName: '',
  phone: '',
  licenseNumber: '',
  licenseExpiryDate: '',
  experienceYears: '5',
  photoUrl: '',
  status: 'ACTIVE',
  notes: '',
};

function licenseBadge(status: LicenseExpiryStatus, daysUntilExpiry: number) {
  if (status === 'EXPIRED') {
    return (
      <Badge
        variant="outline"
        className="rounded-none border-destructive/40 bg-destructive/10 text-[10px] font-semibold text-destructive"
      >
        <AlertTriangle className="mr-1 size-3" />
        Expired ({Math.abs(daysUntilExpiry)}d ago)
      </Badge>
    );
  }
  if (status === 'EXPIRING_SOON') {
    return (
      <Badge
        variant="outline"
        className="rounded-none border-amber-600/40 bg-amber-500/10 text-[10px] font-semibold text-amber-700 dark:text-amber-300"
      >
        <AlertTriangle className="mr-1 size-3" />
        Expiring in {daysUntilExpiry}d
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="rounded-none border-emerald-600/30 bg-emerald-500/10 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300"
    >
      <ShieldCheck className="mr-1 size-3" />
      Valid
    </Badge>
  );
}

export function DriversTab({ drivers, onDriversChange }: DriversTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<DriverFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const alertDrivers = drivers.filter((d) => d.licenseStatus !== 'VALID');

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (d: DriverDto) => {
    setEditingId(d.id);
    setForm({
      fullName: d.fullName,
      phone: d.phone,
      licenseNumber: d.licenseNumber,
      licenseExpiryDate: d.licenseExpiryDate,
      experienceYears: String(d.experienceYears),
      photoUrl: d.photoUrl ?? '',
      status: d.status,
      notes: d.notes ?? '',
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const payload = {
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        licenseNumber: form.licenseNumber.trim(),
        licenseExpiryDate: form.licenseExpiryDate,
        experienceYears: Number(form.experienceYears) || 0,
        photoUrl: form.photoUrl.trim() || null,
        status: form.status,
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        const res = await apiFetch<ApiSuccessResponse<DriverDto>>(
          `/admin/drivers/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        onDriversChange(drivers.map((d) => (d.id === editingId ? res.data : d)));
      } else {
        const res = await apiFetch<ApiSuccessResponse<DriverDto>>('/admin/drivers', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onDriversChange([res.data, ...drivers]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save driver.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (driver: DriverDto) => {
    if (!window.confirm(`Delete driver "${driver.fullName}"?`)) return;
    try {
      await apiFetch(`/admin/drivers/${driver.id}`, { method: 'DELETE' });
      onDriversChange(drivers.filter((d) => d.id !== driver.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete driver.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">
            Chauffeur &amp; Driver Roster
          </h2>
          <p className="text-xs text-muted-foreground">
            Track licensed drivers, contact numbers, availability status, and automatic license expiry alerts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateForm}
          className="btn-dash-primary"
        >
          <span>Add Driver</span>
          <ArrowRight className="size-3.5" />
        </button>
      </div>

      {/* License Expiry Alert Banner */}
      {alertDrivers.length > 0 && (
        <div className="flex items-start gap-3 border border-amber-600/40 bg-amber-500/10 p-4 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-bold">
              License Renewal Attention Required ({alertDrivers.length}{' '}
              {alertDrivers.length === 1 ? 'driver' : 'drivers'})
            </p>
            <p className="mt-0.5 opacity-90">
              {alertDrivers.map((d) => d.fullName).join(', ')} have licenses that are expired or expiring within 60 days.
            </p>
          </div>
        </div>
      )}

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
              {editingId ? 'Edit Driver' : 'Add New Driver'}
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
                placeholder="e.g. Chaminda Bandara"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Phone Number *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+94 77 412 8890"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">License Number *</label>
              <input
                required
                value={form.licenseNumber}
                onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })}
                placeholder="e.g. B-4489210"
                className="h-9 w-full border border-input bg-background px-3 text-xs uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">License Expiry Date *</label>
              <input
                type="date"
                required
                value={form.licenseExpiryDate}
                onChange={(e) => setForm({ ...form, licenseExpiryDate: e.target.value })}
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
            label="Driver Portrait Photo"
            hint="Shown on customer quotations to build trust (JPG, PNG, or WebP, max 5 MB)."
            folder="drivers"
            value={form.photoUrl}
            onChange={(url) => setForm({ ...form, photoUrl: url })}
            compact
          />

          <div>
            <label className="mb-1 block text-xs font-semibold">Notes &amp; Route Specialties</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="e.g. Senior chauffeur specializing in Hill Country and Cultural Triangle routes."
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
              {editingId ? 'Save Changes' : 'Create Driver'}
            </Button>
          </div>
        </form>
      )}

      {drivers.length === 0 ? (
        <div className="dashboard-panel p-10 text-center">
          <UserCheck className="mx-auto size-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-semibold text-foreground">No drivers registered yet</p>
        </div>
      ) : (
        <div className="dashboard-panel divide-y divide-border">
          {drivers.map((d) => (
            <div
              key={d.id}
              className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                {d.photoUrl ? (
                  <Image
                    src={d.photoUrl}
                    alt={d.fullName}
                    width={48}
                    height={48}
                    unoptimized
                    className="size-12 shrink-0 border border-border object-cover"
                  />
                ) : (
                  <div className="flex size-12 shrink-0 items-center justify-center border border-border bg-muted text-muted-foreground">
                    <UserCheck className="size-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-foreground">{d.fullName}</h3>
                    <Badge variant="secondary" className="rounded-none text-[10px] font-semibold">
                      {d.status.replace('_', ' ')}
                    </Badge>
                    {licenseBadge(d.licenseStatus, d.daysUntilExpiry)}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3" />
                      {d.phone}
                    </span>
                    <span>
                      License: <strong className="font-mono text-foreground">{d.licenseNumber}</strong>
                    </span>
                    <span>
                      Expires: <strong className="font-mono text-foreground">{d.licenseExpiryDate}</strong>
                    </span>
                    <span>{d.experienceYears} yrs experience</span>
                  </div>
                  {d.notes && (
                    <p className="mt-1.5 text-xs text-muted-foreground">{d.notes}</p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEditForm(d)}
                  className="h-8 cursor-pointer rounded-none text-xs"
                >
                  <Pencil className="mr-1 size-3.5" />
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(d)}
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
