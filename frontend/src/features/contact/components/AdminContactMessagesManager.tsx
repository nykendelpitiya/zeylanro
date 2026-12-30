'use client';

import { useCallback, useEffect, useState } from 'react';
import type { InquiryDto, InquiryReplyDto, RequestStatus } from '@zeylanro/shared';
import {
  Globe,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Send,
  Tag,
} from 'lucide-react';
import {
  fetchAdminInquiries,
  fetchInquiryReplies,
  sendAdminInquiryReply,
  updateAdminInquiryStatus,
} from '@/lib/inquiries-api';
import { cn } from '@/lib/utils';

const CONTACT_STATUSES: readonly RequestStatus[] = ['PENDING', 'REVIEWING', 'CLOSED'];

export function AdminContactMessagesManager() {
  const [messages, setMessages] = useState<InquiryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'ALL' | RequestStatus>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Status & staff notes
  const [editStatus, setEditStatus] = useState<RequestStatus>('PENDING');
  const [editNotes, setEditNotes] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);

  // Direct email reply thread & composer
  const [replies, setReplies] = useState<InquiryReplyDto[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [replySubject, setReplySubject] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [markAsClosed, setMarkAsClosed] = useState(false);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySuccess, setReplySuccess] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminInquiries({
        type: 'GENERAL_CONTACT',
        status: statusFilter,
      });
      setMessages(data);
      setSelectedId((prev) => {
        if (prev && data.some((m) => m.id === prev)) return prev;
        return data[0]?.id ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load contact messages.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const selected = messages.find((m) => m.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    setEditStatus(selected.status);
    setEditNotes(selected.staffNotes ?? '');
    setReplySubject(`Re: Your Inquiry to ZEYLANRO (${selected.referenceCode})`);
    setReplyBody('');
    setMarkAsClosed(false);
    setReplyError(null);
    setReplySuccess(null);

    let cancelled = false;
    setLoadingReplies(true);
    void fetchInquiryReplies(selected.id)
      .then((list) => {
        if (!cancelled) setReplies(list);
      })
      .catch(() => {
        if (!cancelled) setReplies([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingReplies(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selected?.id]);

  const handleSaveStatus = async () => {
    if (!selected) return;
    setSavingStatus(true);
    setError(null);
    try {
      const updated = await updateAdminInquiryStatus(selected.id, {
        status: editStatus,
        staffNotes: editNotes,
      });
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update message status.');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || sendingReply) return;
    setSendingReply(true);
    setReplyError(null);
    setReplySuccess(null);
    try {
      const res = await sendAdminInquiryReply(selected.id, {
        subject: replySubject,
        body: replyBody,
        markAsClosed,
      });
      setReplies((prev) => [...prev, res.reply]);
      setReplyBody('');
      setMarkAsClosed(false);
      setEditStatus(res.updatedStatus);
      setMessages((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, status: res.updatedStatus } : m))
      );
      setReplySuccess(`Reply queued and dispatched to ${selected.email}.`);
      setTimeout(() => {
        void fetchInquiryReplies(selected.id)
          .then(setReplies)
          .catch(() => {});
      }, 2500);
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Failed to send reply email.');
    } finally {
      setSendingReply(false);
    }
  };

  const pendingCount = messages.filter((m) => m.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="flex flex-col gap-4 border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-bold text-foreground">Contact Messages</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Private inbox for questions submitted through the Contact Us page. Reply directly to
            customers&apos; email addresses.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['ALL', ...CONTACT_STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                'cursor-pointer border px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors',
                statusFilter === st
                  ? 'border-brand bg-brand text-white'
                  : 'border-border bg-background text-foreground hover:border-brand hover:text-brand'
              )}
            >
              {st}
              {st === 'PENDING' && pendingCount > 0 && statusFilter === 'ALL'
                ? ` (${pendingCount})`
                : ''}
            </button>
          ))}

          <button
            type="button"
            onClick={() => void loadMessages()}
            className="inline-flex cursor-pointer items-center gap-1.5 border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-brand hover:text-brand"
          >
            <RefreshCw className={cn('size-3.5', loading && 'animate-spin')} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-rose-500/30 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Split Master-Detail Inbox */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 4 Cols: Message List */}
        <div className="border border-border bg-card lg:col-span-4">
          <div className="border-b border-border px-4 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Messages ({messages.length})
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-brand" />
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="p-8 text-center text-xs text-muted-foreground">
              No contact messages match this filter yet.
            </div>
          ) : (
            <ul className="max-h-[680px] divide-y divide-border overflow-y-auto">
              {messages.map((msg) => {
                const isSelected = msg.id === selectedId;
                return (
                  <li key={msg.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(msg.id)}
                      className={cn(
                        'w-full cursor-pointer px-4 py-3.5 text-left transition-colors',
                        isSelected ? 'bg-brand/[0.06]' : 'hover:bg-muted/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-brand dark:text-[#f5c542]">
                          {msg.referenceCode}
                        </span>
                        <span
                          className={cn(
                            'border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                            msg.status === 'PENDING'
                              ? 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              : msg.status === 'CLOSED'
                                ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                : 'border-border bg-background text-foreground'
                          )}
                        >
                          {msg.status}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-foreground">
                        {msg.fullName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {msg.packageTitle || 'General Travel Question'}
                      </p>
                      <p className="mt-1 text-[10px] text-muted-foreground">
                        {new Date(msg.createdAt).toLocaleString()}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right 8 Cols: Selected Message + Direct Email Reply Thread */}
        <div className="space-y-6 lg:col-span-8">
          {!selected ? (
            <div className="border border-border bg-card p-12 text-center text-sm text-muted-foreground">
              Select a contact message from the inbox to read and reply directly by email.
            </div>
          ) : (
            <div className="border border-border bg-card p-6">
              {/* Sender Header */}
              <div className="border-b border-border pb-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-brand dark:text-[#f5c542]">
                    {selected.referenceCode}
                  </span>
                  <span className="inline-flex items-center gap-1 border border-border bg-background px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    <Tag className="size-3" />
                    {selected.packageTitle || 'General Inquiry'}
                  </span>
                </div>
                <h2 className="mt-1.5 font-serif text-2xl font-bold text-foreground">
                  {selected.fullName}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <Mail className="size-3.5" />
                    {selected.email}
                  </span>
                  {selected.whatsapp && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="size-3.5" />
                      {selected.whatsapp}
                    </span>
                  )}
                  {selected.country && (
                    <span className="inline-flex items-center gap-1">
                      <Globe className="size-3.5" />
                      {selected.country}
                    </span>
                  )}
                </div>
              </div>

              {/* Customer Message Body */}
              <div className="mt-5 border border-border bg-background/60 p-4 text-xs">
                <p className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider text-muted-foreground">
                  <MessageSquare className="size-3.5 text-brand dark:text-[#f5c542]" />
                  Customer Message
                </p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {selected.message || 'No message body provided.'}
                </p>
              </div>

              {/* Direct Email Replies Thread */}
              <div className="mt-5 border-t border-border pt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                    Reply History ({replies.length})
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setLoadingReplies(true);
                      void fetchInquiryReplies(selected.id)
                        .then(setReplies)
                        .finally(() => setLoadingReplies(false));
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-brand hover:underline dark:text-[#f5c542]"
                  >
                    <RefreshCw className={cn('size-3', loadingReplies && 'animate-spin')} />
                    Sync Delivery Status
                  </button>
                </div>

                {replies.length > 0 && (
                  <div className="mt-3 space-y-2.5">
                    {replies.map((rep) => (
                      <div
                        key={rep.id}
                        className="border border-border bg-background/60 p-3.5 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-foreground">
                              {rep.repliedByName}
                            </span>
                            <span className="ml-2 text-[11px] text-muted-foreground">
                              {new Date(rep.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {rep.deliveryStatus && (
                            <span
                              className={cn(
                                'border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                                rep.deliveryStatus === 'SENT'
                                  ? 'border-emerald-600/30 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                  : rep.deliveryStatus === 'FAILED'
                                    ? 'border-rose-500/40 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                    : 'border-amber-500/40 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                              )}
                            >
                              Email: {rep.deliveryStatus}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                          Subject: {rep.subject}
                        </p>
                        <p className="mt-1.5 whitespace-pre-line text-foreground">{rep.body}</p>
                        {rep.deliveryError && (
                          <p className="mt-1.5 text-[11px] font-medium text-rose-700 dark:text-rose-300">
                            Delivery note: {rep.deliveryError}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Direct Email Reply Composer */}
                <form
                  onSubmit={(e) => void handleSendReply(e)}
                  className="mt-3 space-y-3 border border-border bg-background/40 p-4"
                >
                  <p className="text-xs font-bold text-foreground">
                    Reply Directly to {selected.email}
                  </p>

                  {replyError && (
                    <div className="border border-rose-500/40 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:bg-rose-950/40 dark:text-rose-300">
                      {replyError}
                    </div>
                  )}
                  {replySuccess && (
                    <div className="border border-emerald-600/30 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                      {replySuccess}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground">
                      Email Subject
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={255}
                      value={replySubject}
                      onChange={(e) => setReplySubject(e.target.value)}
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-muted-foreground">
                      Reply Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      maxLength={5000}
                      value={replyBody}
                      onChange={(e) => setReplyBody(e.target.value)}
                      placeholder={`Write your email reply to ${selected.fullName}...`}
                      className="mt-1 w-full border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-foreground">
                      <input
                        type="checkbox"
                        checked={markAsClosed}
                        onChange={(e) => setMarkAsClosed(e.target.checked)}
                        className="accent-brand"
                      />
                      Mark message as Closed after sending
                    </label>

                    <button
                      type="submit"
                      disabled={sendingReply || replyBody.trim().length < 2}
                      className="inline-flex cursor-pointer items-center gap-1.5 bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                    >
                      {sendingReply ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Send className="size-3.5" />
                      )}
                      {sendingReply ? 'Sending...' : 'Send Reply Email'}
                    </button>
                  </div>
                </form>
              </div>

              {/* Status & Internal Staff Notes */}
              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-border pt-5 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as RequestStatus)}
                    className="mt-1.5 w-full border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground focus:border-brand focus:outline-none"
                  >
                    {CONTACT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-8">
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Internal Staff Notes
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      type="text"
                      value={editNotes}
                      onChange={(e) => setEditNotes(e.target.value)}
                      placeholder="Private notes visible only to staff..."
                      className="flex-1 border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-brand focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={savingStatus}
                      onClick={() => void handleSaveStatus()}
                      className="cursor-pointer bg-brand px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white disabled:opacity-50"
                    >
                      {savingStatus ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
