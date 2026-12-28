'use client';

import { useState, type FormEvent } from 'react';
import {
  VEHICLE_CATEGORIES,
  VEHICLE_OWNERSHIP_TYPES,
  VEHICLE_STATUSES,
  type ApiSuccessResponse,
  type VehicleDto,
  type VehicleMaintenanceBlockDto,
  type VehicleOwnershipType,
  type VehicleStatus,
} from '@zeylanro/shared';
import {
  Briefcase,
  CalendarClock,
  Car,
  Loader2,
  Luggage,
  Pencil,
  Plus,
  Trash2,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CmsImageUploadField } from '@/features/catalog/components/CmsImageUploadField';
import { apiFetch } from '@/services/api-client';

interface VehiclesTabProps {
  vehicles: VehicleDto[];
  onVehiclesChange: (next: VehicleDto[]) => void;
}

interface VehicleFormState {
  registrationNumber: string;
  name: string;
  make: string;
  model: string;
  category: string;
  idealFor: string;
  ownershipType: VehicleOwnershipType;
  passengerCapacity: string;
  largeLuggageCap: string;
  mediumLuggageCap: string;
  cabinLuggageCap: string;
  facilitiesText: string;
  imageUrl: string;
  status: VehicleStatus;
  notes: string;
}

const EMPTY_FORM: VehicleFormState = {
  registrationNumber: '',
  name: '',
  make: '',
  model: '',
  category: 'Cars',
  idealFor: '',
  ownershipType: 'AGENCY_OWNED',
  passengerCapacity: '3',
  largeLuggageCap: '2',
  mediumLuggageCap: '1',
  cabinLuggageCap: '2',
  facilitiesText: 'Dual-Zone AC, Wi-Fi Ready, Chauffeur Driven',
  imageUrl: '',
  status: 'AVAILABLE',
  notes: '',
};

function statusBadgeClass(status: VehicleStatus): string {
  if (status === 'AVAILABLE') {
    return 'border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (status === 'MAINTENANCE') {
    return 'border-amber-600/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
  }
  return 'border-border bg-muted text-muted-foreground';
}

export function VehiclesTab({ vehicles, onVehiclesChange }: VehiclesTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<VehicleFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Maintenance Blocker Panel state
  const [maintenanceVehicleId, setMaintenanceVehicleId] = useState<string | null>(null);
  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const [savingBlock, setSavingBlock] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setShowForm(true);
  };

  const openEditForm = (v: VehicleDto) => {
    setEditingId(v.id);
    setForm({
      registrationNumber: v.registrationNumber,
      name: v.name,
      make: v.make,
      model: v.model,
      category: v.category,
      idealFor: v.idealFor ?? '',
      ownershipType: v.ownershipType,
      passengerCapacity: String(v.passengerCapacity),
      largeLuggageCap: String(v.largeLuggageCap),
      mediumLuggageCap: String(v.mediumLuggageCap),
      cabinLuggageCap: String(v.cabinLuggageCap),
      facilitiesText: v.facilities.join(', '),
      imageUrl: v.images[0] ?? '',
      status: v.status,
      notes: v.notes ?? '',
    });
    setError(null);
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const facilities = form.facilitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        registrationNumber: form.registrationNumber.trim(),
        name: form.name.trim(),
        make: form.make.trim(),
        model: form.model.trim(),
        category: form.category.trim(),
        idealFor: form.idealFor.trim() || null,
        ownershipType: form.ownershipType,
        passengerCapacity: Number(form.passengerCapacity) || 1,
        largeLuggageCap: Number(form.largeLuggageCap) || 0,
        mediumLuggageCap: Number(form.mediumLuggageCap) || 0,
        cabinLuggageCap: Number(form.cabinLuggageCap) || 0,
        facilities,
        images: form.imageUrl ? [form.imageUrl] : [],
        status: form.status,
        notes: form.notes.trim() || null,
      };

      if (editingId) {
        const res = await apiFetch<ApiSuccessResponse<VehicleDto>>(
          `/admin/fleet/${editingId}`,
          {
            method: 'PATCH',
            body: JSON.stringify(payload),
          }
        );
        onVehiclesChange(
          vehicles.map((v) =>
            v.id === editingId
              ? { ...res.data, activeMaintenanceBlocks: v.activeMaintenanceBlocks }
              : v
          )
        );
      } else {
        const res = await apiFetch<ApiSuccessResponse<VehicleDto>>('/admin/fleet', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        onVehiclesChange([{ ...res.data, activeMaintenanceBlocks: [] }, ...vehicles]);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVehicle = async (vehicle: VehicleDto) => {
    if (!window.confirm(`Delete vehicle "${vehicle.name} (${vehicle.registrationNumber})"?`)) {
      return;
    }
    try {
      await apiFetch(`/admin/fleet/${vehicle.id}`, { method: 'DELETE' });
      onVehiclesChange(vehicles.filter((v) => v.id !== vehicle.id));
      if (maintenanceVehicleId === vehicle.id) setMaintenanceVehicleId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete vehicle.');
    }
  };

  const handleAddMaintenanceBlock = async (e: FormEvent, vehicleId: string) => {
    e.preventDefault();
    setSavingBlock(true);
    setBlockError(null);
    try {
      const res = await apiFetch<ApiSuccessResponse<VehicleMaintenanceBlockDto>>(
        `/admin/fleet/${vehicleId}/maintenance`,
        {
          method: 'POST',
          body: JSON.stringify({
            startDate: blockStart,
            endDate: blockEnd,
            reason: blockReason.trim(),
          }),
        }
      );

      onVehiclesChange(
        vehicles.map((v) =>
          v.id === vehicleId
            ? {
                ...v,
                activeMaintenanceBlocks: [
                  ...(v.activeMaintenanceBlocks ?? []),
                  res.data,
                ].sort((a, b) => a.startDate.localeCompare(b.startDate)),
              }
            : v
        )
      );
      setBlockStart('');
      setBlockEnd('');
      setBlockReason('');
    } catch (err) {
      setBlockError(err instanceof Error ? err.message : 'Could not add maintenance block.');
    } finally {
      setSavingBlock(false);
    }
  };

  const handleDeleteBlock = async (vehicleId: string, blockId: string) => {
    try {
      await apiFetch(`/admin/fleet/maintenance/${blockId}`, { method: 'DELETE' });
      onVehiclesChange(
        vehicles.map((v) =>
          v.id === vehicleId
            ? {
                ...v,
                activeMaintenanceBlocks: (v.activeMaintenanceBlocks ?? []).filter(
                  (b) => b.id !== blockId
                ),
              }
            : v
        )
      );
    } catch (err) {
      setBlockError(err instanceof Error ? err.message : 'Could not remove maintenance block.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-bold text-foreground">
            Vehicle Fleet &amp; Maintenance Blocks
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage passenger/luggage capacities, vehicle photos, and scheduled service date blocks.
          </p>
        </div>
        <Button
          type="button"
          onClick={openCreateForm}
          className="cursor-pointer rounded-none bg-brand text-xs font-semibold uppercase tracking-wider text-white hover:bg-brand/90"
        >
          <Plus className="mr-1.5 size-4" />
          Add Vehicle
        </Button>
      </div>

      {error && (
        <div className="border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-destructive">
          {error}
        </div>
      )}

      {/* Create / Edit Vehicle Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 border border-border bg-card p-5 shadow-xs"
        >
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="font-serif text-lg font-bold text-foreground">
              {editingId ? 'Edit Vehicle' : 'Add New Vehicle'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="cursor-pointer p-1 text-muted-foreground hover:text-foreground"
              aria-label="Close form"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">Registration Number *</label>
              <input
                required
                value={form.registrationNumber}
                onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })}
                placeholder="e.g. WP-KDH-5512"
                className="h-9 w-full border border-input bg-background px-3 text-xs uppercase"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Display Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. KDH High-Roof Van"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Category *</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              >
                {VEHICLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Make *</label>
              <input
                required
                value={form.make}
                onChange={(e) => setForm({ ...form, make: e.target.value })}
                placeholder="e.g. Toyota"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Model *</label>
              <input
                required
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder="e.g. HiAce KDH Super GL"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Ideal For Ribbon</label>
              <input
                value={form.idealFor}
                onChange={(e) => setForm({ ...form, idealFor: e.target.value })}
                placeholder="e.g. Small Groups"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Ownership Type</label>
              <select
                value={form.ownershipType}
                onChange={(e) =>
                  setForm({ ...form, ownershipType: e.target.value as VehicleOwnershipType })
                }
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              >
                {VEHICLE_OWNERSHIP_TYPES.map((o) => (
                  <option key={o} value={o}>
                    {o === 'AGENCY_OWNED' ? 'Agency Owned (In-House)' : 'Verified Partner'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as VehicleStatus })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              >
                {VEHICLE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Passenger Seats *</label>
              <input
                type="number"
                min={1}
                max={60}
                required
                value={form.passengerCapacity}
                onChange={(e) => setForm({ ...form, passengerCapacity: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Large Suitcases</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.largeLuggageCap}
                onChange={(e) => setForm({ ...form, largeLuggageCap: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Medium Suitcases</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.mediumLuggageCap}
                onChange={(e) => setForm({ ...form, mediumLuggageCap: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">Cabin Bags</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.cabinLuggageCap}
                onChange={(e) => setForm({ ...form, cabinLuggageCap: e.target.value })}
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <CmsImageUploadField
              label="Vehicle Photo (900 x 600 recommended)"
              folder="fleet"
              value={form.imageUrl}
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Facilities (comma-separated)
              </label>
              <input
                value={form.facilitiesText}
                onChange={(e) => setForm({ ...form, facilitiesText: e.target.value })}
                placeholder="Dual-Zone AC, Wi-Fi Ready, Cool Box"
                className="h-9 w-full border border-input bg-background px-3 text-xs"
              />
              <label className="mt-3 mb-1 block text-xs font-semibold">Notes</label>
              <textarea
                rows={2}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Short description shown on the public Fleet page..."
                className="w-full border border-input bg-background p-2.5 text-xs"
              />
            </div>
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
              {editingId ? 'Save Changes' : 'Create Vehicle'}
            </Button>
          </div>
        </form>
      )}

      {/* Vehicles List */}
      {vehicles.length === 0 ? (
        <div className="border border-border bg-card p-10 text-center">
          <Car className="mx-auto size-8 text-muted-foreground/60" />
          <p className="mt-3 text-sm font-semibold text-foreground">No vehicles added yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Click &ldquo;Add Vehicle&rdquo; above or run the fleet seed script to populate sample vehicles.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {vehicles.map((v) => {
            const blocks = v.activeMaintenanceBlocks ?? [];
            const isMaintenanceOpen = maintenanceVehicleId === v.id;
            return (
              <div key={v.id} className="border border-border bg-card">
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-16 w-24 shrink-0 overflow-hidden border border-border bg-muted">
                      {v.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={v.images[0]}
                          alt={v.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Car className="size-5 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-base font-bold text-foreground">
                          {v.name}
                        </h3>
                        <span className="border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold">
                          {v.registrationNumber}
                        </span>
                        <Badge
                          variant="outline"
                          className={`rounded-none text-[10px] font-semibold ${statusBadgeClass(v.status)}`}
                        >
                          {v.status}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {v.make} {v.model} &mdash; {v.category} (
                        {v.ownershipType === 'AGENCY_OWNED' ? 'In-House' : 'Partner'})
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3.5 text-brand dark:text-[#f29ea7]" />
                          <strong className="text-foreground">{v.passengerCapacity}</strong> seats
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Luggage className="size-3.5 text-brand dark:text-[#f29ea7]" />
                          <strong className="text-foreground">{v.largeLuggageCap}</strong> Large
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="size-3.5 text-brand dark:text-[#f29ea7]" />
                          <strong className="text-foreground">{v.mediumLuggageCap}</strong> Med /{' '}
                          <strong className="text-foreground">{v.cabinLuggageCap}</strong> Cabin
                        </span>
                        {blocks.length > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-300">
                            <CalendarClock className="size-3.5" />
                            {blocks.length} maintenance {blocks.length === 1 ? 'block' : 'blocks'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row Actions */}
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setMaintenanceVehicleId(isMaintenanceOpen ? null : v.id);
                        setBlockError(null);
                      }}
                      className="h-8 cursor-pointer rounded-none text-xs"
                    >
                      <Wrench className="mr-1.5 size-3.5" />
                      Maintenance ({blocks.length})
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditForm(v)}
                      className="h-8 cursor-pointer rounded-none text-xs"
                    >
                      <Pencil className="mr-1 size-3.5" />
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteVehicle(v)}
                      className="h-8 cursor-pointer rounded-none text-xs text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Expandable Maintenance Date Blocker */}
                {isMaintenanceOpen && (
                  <div className="border-t border-border bg-muted/30 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Scheduled Maintenance &amp; Service Date Blocks
                      </p>
                      <button
                        type="button"
                        onClick={() => setMaintenanceVehicleId(null)}
                        className="cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                      >
                        Close
                      </button>
                    </div>

                    {blockError && (
                      <p className="mb-3 text-xs text-destructive">{blockError}</p>
                    )}

                    {/* Existing Blocks */}
                    {blocks.length > 0 ? (
                      <ul className="mb-4 space-y-2">
                        {blocks.map((b) => (
                          <li
                            key={b.id}
                            className="flex flex-wrap items-center justify-between gap-2 border border-border bg-background px-3 py-2 text-xs"
                          >
                            <div>
                              <span className="font-mono font-semibold text-foreground">
                                {b.startDate} &rarr; {b.endDate}
                              </span>
                              <span className="ml-3 text-muted-foreground">{b.reason}</span>
                            </div>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteBlock(v.id, b.id)}
                              className="h-7 cursor-pointer rounded-none px-2 text-xs text-muted-foreground hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mb-4 text-xs text-muted-foreground">
                        No maintenance dates blocked for this vehicle.
                      </p>
                    )}

                    {/* Add Maintenance Block Form */}
                    <form
                      onSubmit={(e) => handleAddMaintenanceBlock(e, v.id)}
                      className="grid gap-3 sm:grid-cols-4"
                    >
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold">Start Date *</label>
                        <input
                          type="date"
                          required
                          value={blockStart}
                          onChange={(e) => setBlockStart(e.target.value)}
                          className="h-8 w-full border border-input bg-background px-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold">End Date *</label>
                        <input
                          type="date"
                          required
                          value={blockEnd}
                          onChange={(e) => setBlockEnd(e.target.value)}
                          className="h-8 w-full border border-input bg-background px-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold">Reason *</label>
                        <input
                          required
                          value={blockReason}
                          onChange={(e) => setBlockReason(e.target.value)}
                          placeholder="e.g. 50,000 km full service"
                          className="h-8 w-full border border-input bg-background px-2.5 text-xs"
                        />
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="submit"
                          disabled={savingBlock}
                          className="h-8 w-full cursor-pointer rounded-none bg-brand text-xs font-semibold text-white hover:bg-brand/90"
                        >
                          {savingBlock ? (
                            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                          ) : (
                            <Plus className="mr-1 size-3.5" />
                          )}
                          Block Dates
                        </Button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
