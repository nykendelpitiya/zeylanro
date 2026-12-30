'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  SUPPORTED_CURRENCIES,
  USER_ROLES,
  type AgencySettingsDto,
  type AuditLogsResponseDto,
  type AuthUserProfile,
  type StaffUserDto,
  type SupportedCurrency,
  type UserRole,
} from '@zeylanro/shared';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  ScrollText,
  ShieldCheck,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  createAdminUser,
  fetchAdminUsers,
  fetchAgencySettings,
  fetchAuditLogs,
  updateAdminUser,
  updateAgencySettings,
} from '@/lib/admin-api';
import { cn } from '@/lib/utils';

const AUDIT_PAGE_SIZE = 25;

interface AdminGovernanceManagerProps {
  currentUser: AuthUserProfile;
  initialTab?: 'staff' | 'settings' | 'audit';
}

export function AdminGovernanceManager({
  currentUser,
  initialTab = 'staff',
}: AdminGovernanceManagerProps) {
  const [activeTab, setActiveTab] = useState<'staff' | 'settings' | 'audit'>(initialTab);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Staff Users state
  const [users, setUsers] = useState<StaffUserDto[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [busyUserId, setBusyUserId] = useState<string | null>(null);
  const [showAddUser, setShowAddUser] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('STAFF');
  const [creatingUser, setCreatingUser] = useState(false);

  // Agency Settings state
  const [settings, setSettings] = useState<AgencySettingsDto | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [agencyName, setAgencyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [defaultCurrency, setDefaultCurrency] = useState<SupportedCurrency>('USD');
  const [savingSettings, setSavingSettings] = useState(false);

  // Audit Logs state
  const [auditData, setAuditData] = useState<AuditLogsResponseDto | null>(null);
  const [loadingAudit, setLoadingAudit] = useState(true);
  const [actionFilter, setActionFilter] = useState('ALL');
  const [entityFilter, setEntityFilter] = useState('ALL');
  const [startDateFilter, setStartDateFilter] = useState('');
  const [endDateFilter, setEndDateFilter] = useState('');
  const [auditOffset, setAuditOffset] = useState(0);

  const assignableRoles: readonly UserRole[] =
    currentUser.role === 'SUPER_ADMIN'
      ? USER_ROLES
      : USER_ROLES.filter((r) => r !== 'SUPER_ADMIN');

  const flashSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    setError(null);
    try {
      const data = await fetchAdminUsers();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load staff accounts.');
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    setLoadingSettings(true);
    setError(null);
    try {
      const data = await fetchAgencySettings();
      setSettings(data);
      setAgencyName(data.name);
      setContactEmail(data.contactEmail);
      setWhatsappNumber(data.whatsappNumber ?? '');
      setDefaultCurrency(data.defaultCurrency);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agency settings.');
    } finally {
      setLoadingSettings(false);
    }
  }, []);

  const loadAuditLogs = useCallback(async () => {
    setLoadingAudit(true);
    setError(null);
    try {
      const data = await fetchAuditLogs({
        action: actionFilter,
        entityType: entityFilter,
        startDate: startDateFilter || undefined,
        endDate: endDateFilter || undefined,
        limit: AUDIT_PAGE_SIZE,
        offset: auditOffset,
      });
      setAuditData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit logs.');
    } finally {
      setLoadingAudit(false);
    }
  }, [actionFilter, entityFilter, startDateFilter, endDateFilter, auditOffset]);

  useEffect(() => {
    if (activeTab === 'staff') void loadUsers();
    if (activeTab === 'settings') void loadSettings();
    if (activeTab === 'audit') void loadAuditLogs();
  }, [activeTab, loadUsers, loadSettings, loadAuditLogs]);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    setError(null);
    try {
      await createAdminUser({
        fullName: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
      });
      setShowAddUser(false);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setNewRole('STAFF');
      flashSuccess('Staff account created and recorded in audit logs.');
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create staff account.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (user: StaffUserDto, role: UserRole) => {
    setBusyUserId(user.id);
    setError(null);
    try {
      const updated = await updateAdminUser(user.id, { role });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      flashSuccess(`Updated ${updated.fullName}'s role to ${updated.role}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to change role.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleToggleActive = async (user: StaffUserDto) => {
    const nextState = !user.isActive;
    if (
      !nextState &&
      !window.confirm(
        `Deactivate ${user.fullName}? Their active session will be invalidated immediately.`
      )
    ) {
      return;
    }
    setBusyUserId(user.id);
    setError(null);
    try {
      const updated = await updateAdminUser(user.id, { isActive: nextState });
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      flashSuccess(
        nextState
          ? `Reactivated ${updated.fullName}.`
          : `Deactivated ${updated.fullName} — active sessions revoked immediately.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update account status.');
    } finally {
      setBusyUserId(null);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setError(null);
    try {
      const updated = await updateAgencySettings({
        name: agencyName,
        contactEmail,
        whatsappNumber,
        defaultCurrency,
      });
      setSettings(updated);
      setWhatsappNumber(updated.whatsappNumber ?? '');
      flashSuccess('Agency settings updated and logged in audit trail.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update agency settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const previewWhatsappDigits = whatsappNumber.replace(/[\s+\-()]/g, '').trim();
  const auditTotal = auditData?.total ?? 0;
  const auditPages = Math.max(1, Math.ceil(auditTotal / AUDIT_PAGE_SIZE));
  const currentAuditPage = Math.floor(auditOffset / AUDIT_PAGE_SIZE) + 1;

  return (
    <div className="space-y-6">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">
            Staff, Settings &amp; Audit Governance
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Admin-only access controls with anti-privilege escalation, live session enforcement, and immutable audit logs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('staff')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'staff'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
            )}
          >
            <Users className="size-3.5" />
            Staff Accounts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'settings'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
            )}
          >
            <Building2 className="size-3.5" />
            Agency Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 border px-3.5 py-2 text-xs font-semibold uppercase tracking-wider',
              activeTab === 'audit'
                ? 'border-brand bg-brand text-white'
                : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
            )}
          >
            <ScrollText className="size-3.5" />
            Audit Logs
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="border border-emerald-600/30 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          {successMsg}
        </div>
      )}

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* TAB 1: STAFF ACCOUNTS */}
      {activeTab === 'staff' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
            <p className="text-xs text-muted-foreground">
              Deactivating a staff account or downgrading their role takes effect immediately on their next request.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => void loadUsers()}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground"
              >
                <RefreshCw className={cn('size-3.5', loadingUsers && 'animate-spin')} />
                Refresh
              </button>
              <button
                type="button"
                onClick={() => setShowAddUser((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white"
              >
                {showAddUser ? <X className="size-3.5" /> : <Plus className="size-3.5" />}
                {showAddUser ? 'Close' : 'Add Staff Account'}
              </button>
            </div>
          </div>

          {showAddUser && (
            <form onSubmit={handleCreateUser} className="border border-brand/40 bg-card p-5">
              <h2 className="border-b border-border pb-3 font-serif text-lg font-bold text-foreground">
                Create New Staff Account
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Kasun Perera"
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Work Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="kasun@zeylanro.com"
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Initial Password (8+ chars) *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Role *
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    {assignableRoles.map((r) => (
                      <option key={r} value={r}>
                        {r.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUser(false)}
                  className="cursor-pointer border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="cursor-pointer bg-brand px-5 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  {creatingUser ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-border bg-card">
            {loadingUsers ? (
              <div className="flex items-center justify-center gap-2 py-14 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                Loading staff accounts...
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border bg-muted/30 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-4 py-3">Staff Member</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Last Login</th>
                    <th className="px-4 py-3 text-right">Access</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    const isProtectedSuper =
                      u.role === 'SUPER_ADMIN' && currentUser.role !== 'SUPER_ADMIN';
                    const isBusy = busyUserId === u.id;

                    return (
                      <tr key={u.id} className="hover:bg-muted/20">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-foreground">{u.fullName}</span>
                            {isSelf && (
                              <span className="border border-brand/30 bg-brand/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-brand dark:text-[#f5c542]">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">{u.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={u.role}
                            disabled={isSelf || isProtectedSuper || isBusy}
                            onChange={(e) => void handleRoleChange(u, e.target.value as UserRole)}
                            className="border border-border bg-background px-2.5 py-1.5 text-xs font-semibold text-foreground disabled:opacity-50"
                          >
                            {u.role === 'SUPER_ADMIN' && currentUser.role !== 'SUPER_ADMIN' && (
                              <option value="SUPER_ADMIN">SUPER ADMIN</option>
                            )}
                            {assignableRoles.map((r) => (
                              <option key={r} value={r}>
                                {r.replace('_', ' ')}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1 border px-2 py-0.5 text-[10px] font-bold uppercase',
                              u.isActive
                                ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'border-rose-500/40 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                            )}
                          >
                            {u.isActive ? (
                              <UserCheck className="size-3" />
                            ) : (
                              <UserX className="size-3" />
                            )}
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-[11px] text-muted-foreground">
                          {u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : 'Never'}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right">
                          <button
                            type="button"
                            disabled={isSelf || isProtectedSuper || isBusy}
                            onClick={() => void handleToggleActive(u)}
                            className={cn(
                              'cursor-pointer border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider disabled:cursor-not-allowed disabled:opacity-40',
                              u.isActive
                                ? 'border-rose-500/40 text-rose-700 hover:bg-rose-50 dark:text-rose-300'
                                : 'border-emerald-600/40 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-300'
                            )}
                          >
                            {u.isActive ? 'Deactivate' : 'Activate'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AGENCY SETTINGS */}
      {activeTab === 'settings' && (
        <div className="border border-border bg-card p-6">
          {loadingSettings ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading agency settings...
            </div>
          ) : (
            <form onSubmit={handleSaveSettings} className="max-w-2xl space-y-5">
              <div className="border-b border-border pb-3">
                <h2 className="font-serif text-xl font-bold text-foreground">
                  Agency Profile &amp; Defaults
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Agency Slug: <span className="font-mono font-semibold text-foreground">{settings?.slug}</span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Agency Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Operations Contact Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    WhatsApp Number (Sanitized for wa.me)
                  </label>
                  <input
                    type="text"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="94771234567"
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  />
                  {previewWhatsappDigits && (
                    <p className="mt-1 font-mono text-[10px] text-muted-foreground">
                      Link preview: https://wa.me/{previewWhatsappDigits}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Default Currency *
                  </label>
                  <select
                    value={defaultCurrency}
                    onChange={(e) => setDefaultCurrency(e.target.value as SupportedCurrency)}
                    className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                >
                  <Save className="size-3.5" />
                  {savingSettings ? 'Saving...' : 'Save Agency Settings'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: IMMUTABLE AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-card p-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setAuditOffset(0);
                }}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                <option value="ALL">All Actions</option>
                {(auditData?.availableActions ?? []).map((act) => (
                  <option key={act} value={act}>
                    {act}
                  </option>
                ))}
              </select>

              <select
                value={entityFilter}
                onChange={(e) => {
                  setEntityFilter(e.target.value);
                  setAuditOffset(0);
                }}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
              >
                <option value="ALL">All Entities</option>
                {(auditData?.availableEntityTypes ?? []).map((ent) => (
                  <option key={ent} value={ent}>
                    {ent}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={startDateFilter}
                onChange={(e) => {
                  setStartDateFilter(e.target.value);
                  setAuditOffset(0);
                }}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
                aria-label="Audit start date"
              />
              <input
                type="date"
                value={endDateFilter}
                onChange={(e) => {
                  setEndDateFilter(e.target.value);
                  setAuditOffset(0);
                }}
                className="border border-border bg-background px-3 py-2 text-xs text-foreground"
                aria-label="Audit end date"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground">
                <ShieldCheck className="size-3.5 text-brand dark:text-[#f5c542]" />
                Append-Only ({auditTotal} records)
              </span>
              <button
                type="button"
                onClick={() => void loadAuditLogs()}
                className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground"
              >
                <RefreshCw className={cn('size-3.5', loadingAudit && 'animate-spin')} />
                Refresh
              </button>
            </div>
          </div>

          <div className="overflow-x-auto border border-border bg-card">
            {loadingAudit ? (
              <div className="flex items-center justify-center gap-2 py-14 text-xs text-muted-foreground">
                <Loader2 className="size-4 animate-spin text-brand" />
                Loading immutable audit trail...
              </div>
            ) : !auditData || auditData.items.length === 0 ? (
              <div className="p-12 text-center text-xs text-muted-foreground">
                No audit log entries match the selected filters.
              </div>
            ) : (
              <>
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border bg-muted/30 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th className="px-4 py-3">Timestamp</th>
                      <th className="px-4 py-3">Actor</th>
                      <th className="px-4 py-3">Action &amp; Entity</th>
                      <th className="px-4 py-3">Change Metadata (JSONB)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {auditData.items.map((log) => (
                      <tr key={log.id} className="hover:bg-muted/20">
                        <td className="whitespace-nowrap px-4 py-3 align-top text-[11px] text-muted-foreground">
                          <p>{new Date(log.createdAt).toLocaleString()}</p>
                          {log.ipAddress && (
                            <p className="mt-0.5 font-mono text-[10px]">IP: {log.ipAddress}</p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <p className="font-semibold text-foreground">
                            {log.actorName || 'System'}
                          </p>
                          {log.actorEmail && (
                            <p className="text-[11px] text-muted-foreground">{log.actorEmail}</p>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 align-top">
                          <span className="border border-border bg-background px-2 py-0.5 font-mono text-[10px] font-bold text-brand dark:text-[#f5c542]">
                            {log.action}
                          </span>
                          <p className="mt-1 text-[11px] text-muted-foreground">
                            {log.entityType}
                            {log.entityId ? ` · ${log.entityId.slice(0, 8)}...` : ''}
                          </p>
                        </td>
                        <td className="max-w-md px-4 py-3 align-top">
                          <pre className="overflow-x-auto whitespace-pre-wrap break-words bg-muted/40 p-2 font-mono text-[10px] text-foreground">
                            {JSON.stringify(log.metadata, null, 2)}
                          </pre>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {auditTotal > AUDIT_PAGE_SIZE && (
                  <div className="flex items-center justify-between border-t border-border px-4 py-3 text-xs">
                    <span className="text-muted-foreground">
                      Page {currentAuditPage} of {auditPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={auditOffset === 0}
                        onClick={() => setAuditOffset((p) => Math.max(0, p - AUDIT_PAGE_SIZE))}
                        className="inline-flex cursor-pointer items-center border border-border px-2.5 py-1 disabled:opacity-40"
                      >
                        <ChevronLeft className="size-3.5" />
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={auditOffset + AUDIT_PAGE_SIZE >= auditTotal}
                        onClick={() => setAuditOffset((p) => p + AUDIT_PAGE_SIZE)}
                        className="inline-flex cursor-pointer items-center border border-border px-2.5 py-1 disabled:opacity-40"
                      >
                        Next
                        <ChevronRight className="size-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
