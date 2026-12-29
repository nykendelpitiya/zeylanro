'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  TRAVELER_TYPES,
  type CustomerDirectoryItemDto,
  type CustomerProfile360Dto,
  type TravelerType,
} from '@zeylanro/shared';
import {
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  Plus,
  RefreshCw,
  Save,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import {
  createAdminCustomer,
  fetchAdminCustomers,
  fetchCustomer360,
  updateAdminCustomer,
} from '@/lib/crm-api';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 20;

export function AdminCustomersManager() {
  const [customers, setCustomers] = useState<CustomerDirectoryItemDto[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [profile, setProfile] = useState<CustomerProfile360Dto | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);

  // Edit profile + internal notes state
  const [editName, setEditName] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editCountry, setEditCountry] = useState('');
  const [editTravelerType, setEditTravelerType] = useState<TravelerType>('FOREIGN_NATIONAL');
  const [editNotes, setEditNotes] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Add Customer panel
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newWhatsapp, setNewWhatsapp] = useState('');
  const [newCountry, setNewCountry] = useState('');
  const [newTravelerType, setNewTravelerType] = useState<TravelerType>('FOREIGN_NATIONAL');
  const [newNotes, setNewNotes] = useState('');
  const [creating, setCreating] = useState(false);

  const loadDirectory = useCallback(async () => {
    setLoadingList(true);
    setError(null);
    try {
      const data = await fetchAdminCustomers({
        search: activeSearch,
        limit: PAGE_SIZE,
        offset,
      });
      setCustomers(data.items);
      setTotal(data.total);
      setSelectedId((prev) => {
        if (prev && data.items.some((c) => c.id === prev)) return prev;
        return data.items[0]?.id ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer directory.');
    } finally {
      setLoadingList(false);
    }
  }, [activeSearch, offset]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const loadProfile360 = useCallback(async (id: string) => {
    setLoadingProfile(true);
    setSaveSuccess(false);
    try {
      const data = await fetchCustomer360(id);
      setProfile(data);
      setEditName(data.fullName);
      setEditWhatsapp(data.whatsappNumber ?? '');
      setEditCountry(data.country ?? '');
      setEditTravelerType(data.travelerType);
      setEditNotes(data.internalNotes ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load customer 360° profile.');
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (!selectedId) {
      setProfile(null);
      return;
    }
    void loadProfile360(selectedId);
  }, [selectedId, loadProfile360]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOffset(0);
    setActiveSearch(searchInput.trim());
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    setError(null);
    setSaveSuccess(false);
    try {
      const updated = await updateAdminCustomer(profile.id, {
        fullName: editName,
        whatsappNumber: editWhatsapp,
        country: editCountry,
        travelerType: editTravelerType,
        internalNotes: editNotes,
      });
      setProfile(updated);
      setSaveSuccess(true);
      await loadDirectory();
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update customer profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      const created = await createAdminCustomer({
        fullName: newName,
        email: newEmail,
        whatsappNumber: newWhatsapp,
        country: newCountry,
        travelerType: newTravelerType,
        internalNotes: newNotes,
      });
      setShowAddForm(false);
      setNewName('');
      setNewEmail('');
      setNewWhatsapp('');
      setNewCountry('');
      setNewNotes('');
      setOffset(0);
      await loadDirectory();
      setSelectedId(created.id);
      setProfile(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save customer.');
    } finally {
      setCreating(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;

  return (
    <div className="space-y-6">
      {/* Header & Search Bar */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Customer CRM</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Deduplicated traveler profiles with 360° inquiry, quotation, booking history, and private staff notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="flex items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search name, email, WhatsApp..."
                className="w-56 border border-border bg-background py-2 pl-8 pr-3 text-xs text-foreground focus:border-brand focus:outline-none sm:w-64"
              />
            </div>
            <button
              type="submit"
              className="cursor-pointer border border-l-0 border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
            >
              Search
            </button>
          </form>

          <button
            type="button"
            onClick={() => void loadDirectory()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
          >
            <RefreshCw className={cn('size-3.5', loadingList && 'animate-spin')} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
          >
            {showAddForm ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
            {showAddForm ? 'Close' : 'Add Customer'}
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Add / Upsert Customer Form */}
      {showAddForm && (
        <form onSubmit={handleCreateCustomer} className="border border-brand/40 bg-card p-5">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="font-serif text-lg font-bold text-foreground">
              Add Customer Profile (Auto-Deduplicated by Email)
            </h2>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={newWhatsapp}
                onChange={(e) => setNewWhatsapp(e.target.value)}
                placeholder="+44 7700 900123"
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Country
              </label>
              <input
                type="text"
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                placeholder="United Kingdom"
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Traveler Type
              </label>
              <select
                value={newTravelerType}
                onChange={(e) => setNewTravelerType(e.target.value as TravelerType)}
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                {TRAVELER_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t === 'FOREIGN_NATIONAL' ? 'Foreign National' : 'Local Resident'}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Private Staff Notes
              </label>
              <input
                type="text"
                value={newNotes}
                onChange={(e) => setNewNotes(e.target.value)}
                placeholder="VIP client, prefers quiet chauffeur..."
                className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="cursor-pointer border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="cursor-pointer bg-brand px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
            >
              {creating ? 'Saving...' : 'Save Customer'}
            </button>
          </div>
        </form>
      )}

      {/* Split Master-Detail CRM Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 4 Cols: Paginated Customer Directory */}
        <div className="border border-border bg-card lg:col-span-4">
          <div className="flex items-center justify-between border-b border-border px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <span>Travelers ({total})</span>
            {activeSearch && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setActiveSearch('');
                  setOffset(0);
                }}
                className="cursor-pointer text-[10px] text-brand hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          {loadingList ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading customers...
            </div>
          ) : customers.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No customers found. Profiles are automatically created when travelers submit inquiries or bookings.
            </div>
          ) : (
            <>
              <ul className="max-h-[620px] divide-y divide-border overflow-y-auto">
                {customers.map((c) => {
                  const isSelected = c.id === selectedId;
                  return (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(c.id)}
                        className={cn(
                          'w-full cursor-pointer px-4 py-3.5 text-left transition-colors',
                          isSelected ? 'bg-brand/[0.06]' : 'hover:bg-muted/40'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold text-foreground">{c.fullName}</p>
                          <span className="shrink-0 font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                            {c.currency} {c.totalLifetimeSpend.toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">{c.email}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                          <span>{c.totalInquiries} Inquiries</span>
                          <span>·</span>
                          <span>{c.confirmedBookings} Bookings</span>
                          {c.country && (
                            <>
                              <span>·</span>
                              <span>{c.country}</span>
                            </>
                          )}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>

              {total > PAGE_SIZE && (
                <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-xs">
                  <span className="text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={offset === 0}
                      onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
                      className="inline-flex cursor-pointer items-center border border-border px-2 py-1 text-xs disabled:opacity-40"
                    >
                      <ChevronLeft className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={offset + PAGE_SIZE >= total}
                      onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
                      className="inline-flex cursor-pointer items-center border border-border px-2 py-1 text-xs disabled:opacity-40"
                    >
                      <ChevronRight className="size-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right 8 Cols: Single-Query Customer 360° Profile */}
        <div className="space-y-6 lg:col-span-8">
          {loadingProfile ? (
            <div className="flex items-center justify-center gap-2 border border-border bg-card py-16 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading 360° customer history...
            </div>
          ) : !profile ? (
            <div className="border border-border bg-card p-12 text-center text-sm text-muted-foreground">
              Select a customer from the directory to view their 360° trip history and private notes.
            </div>
          ) : (
            <>
              {/* Profile Header + Lifetime KPI Strip */}
              <div className="border border-border bg-card p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        <UserCheck className="size-3" />
                        {profile.travelerType === 'FOREIGN_NATIONAL'
                          ? 'Foreign National'
                          : 'Local Resident'}
                      </span>
                    </div>
                    <h2 className="mt-1.5 font-serif text-2xl font-bold text-foreground">
                      {profile.fullName}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="size-3.5" />
                        {profile.email}
                      </span>
                      {profile.whatsappNumber && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3.5" />
                          {profile.whatsappNumber}
                        </span>
                      )}
                      {profile.country && (
                        <span className="inline-flex items-center gap-1">
                          <Globe className="size-3.5" />
                          {profile.country}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Computed SQL Lifetime Metrics */}
                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="border border-border bg-background/60 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Total Inquiries
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-foreground">
                      {profile.totalInquiries}
                    </p>
                  </div>
                  <div className="border border-border bg-background/60 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Confirmed Bookings
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-foreground">
                      {profile.confirmedBookings}
                    </p>
                  </div>
                  <div className="border border-border bg-background/60 p-4">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                      Completed Lifetime Spend
                    </p>
                    <p className="mt-1 font-serif text-2xl font-bold text-brand dark:text-[#f5c542]">
                      {profile.currency} {profile.totalLifetimeSpend.toLocaleString()}
                    </p>
                  </div>
                </div>

                {/* Editable Contact Details & Private Staff Notes (Audit Logged) */}
                <form onSubmit={handleSaveProfile} className="mt-6 border-t border-border pt-5">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                      Contact Details &amp; Private Staff Notes (Staff-Only)
                    </p>
                    {saveSuccess && (
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        Saved &amp; recorded in audit log
                      </span>
                    )}
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-foreground">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-foreground">
                        WhatsApp / Phone
                      </label>
                      <input
                        type="text"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-foreground">
                        Country
                      </label>
                      <input
                        type="text"
                        value={editCountry}
                        onChange={(e) => setEditCountry(e.target.value)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-foreground">
                        Traveler Type
                      </label>
                      <select
                        value={editTravelerType}
                        onChange={(e) => setEditTravelerType(e.target.value as TravelerType)}
                        className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                      >
                        {TRAVELER_TYPES.map((t) => (
                          <option key={t} value={t}>
                            {t === 'FOREIGN_NATIONAL' ? 'Foreign National' : 'Local Resident'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label className="block text-[11px] font-semibold text-foreground">
                      Internal Staff Notes (Never exposed publicly)
                    </label>
                    <textarea
                      rows={3}
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="e.g. Returning VIP guest, prefers boutique tea bungalows and quiet chauffeur..."
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="mt-3 flex justify-end">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                    >
                      <Save className="size-3.5" />
                      {savingProfile ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Chronological 360° Timeline */}
              <div className="border border-border bg-card p-6">
                <h3 className="font-serif text-lg font-bold text-foreground">
                  360° Chronological Activity ({profile.timeline.length})
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  All inquiries, private quotations, and confirmed bookings ordered newest first.
                </p>

                {profile.timeline.length === 0 ? (
                  <p className="mt-5 text-xs text-muted-foreground">
                    No recorded trip interactions yet.
                  </p>
                ) : (
                  <div className="mt-4 space-y-2.5">
                    {profile.timeline.map((event) => (
                      <div
                        key={`${event.type}-${event.id}`}
                        className="flex flex-wrap items-center justify-between gap-3 border border-border bg-background/60 px-4 py-3 text-xs"
                      >
                        <div className="flex items-start gap-3">
                          <div className="mt-0.5 shrink-0 text-brand dark:text-[#f5c542]">
                            {event.type === 'BOOKING' ? (
                              <CalendarCheck2 className="size-4" />
                            ) : event.type === 'QUOTATION' ? (
                              <FileText className="size-4" />
                            ) : (
                              <MessageSquare className="size-4" />
                            )}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                                {event.reference}
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                {event.type}
                              </span>
                            </div>
                            <p className="mt-0.5 font-semibold text-foreground">{event.title}</p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              {new Date(event.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          {event.amount !== null && event.currency && (
                            <span className="font-mono font-bold text-foreground">
                              {event.currency} {event.amount.toLocaleString()}
                            </span>
                          )}
                          <span className="border border-border bg-card px-2 py-0.5 text-[10px] font-bold uppercase">
                            {event.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
