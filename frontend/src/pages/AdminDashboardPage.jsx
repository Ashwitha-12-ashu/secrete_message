import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Trash2,
  Eye,
  CheckCircle2,
  Clock,
  Search,
  RefreshCw,
  LogOut,
  Tv,
  AlertTriangle,
  Inbox,
  Sparkles,
  X,
  HeartHandshake,
} from 'lucide-react';
import { BackgroundCanvas } from '../components/BackgroundCanvas.jsx';
import { BrandLogo } from '../components/BrandLogo.jsx';
import { FlagBadge } from '../components/StatusBadge.jsx';
import { ConfirmModal } from '../components/ConfirmModal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useDocumentTitle } from '../hooks/useDocumentTitle.js';
import { FLAG_REASON_LABELS } from '../constants/categories.js';
import { api } from '../services/api.js';

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function AdminDashboardPage() {
  useDocumentTitle('Admin — SECRET BOX');
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ total: 0, unviewed: 0, viewed: 0, special: 0, flagged: 0 });
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState(null);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  // Filter: 'all' | 'unviewed' | 'viewed'
  const [viewFilter, setViewFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [previewMessage, setPreviewMessage] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [confirmDeleteViewed, setConfirmDeleteViewed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const showToast = useCallback((text, tone = 'success') => {
    setToast({ text, tone });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  }, []);

  const fetchDashboard = useCallback(
    async (silent = false) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');
      try {
        const [statsRes, msgRes] = await Promise.all([
          api.getStats(),
          api.getAdminMessages({
            viewed: viewFilter === 'viewed' ? 'true' : viewFilter === 'unviewed' ? 'false' : undefined,
            search: debouncedSearch || undefined,
          }),
        ]);
        setStats(statsRes.data);
        setMessages(msgRes.data);
      } catch (err) {
        if (err.status === 401 || err.status === 403) {
          setMessages([]);
          setPreviewMessage(null);
          navigate('/admin/login', { replace: true });
          return;
        }
        setError(err.message || 'Failed to load messages.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [viewFilter, debouncedSearch, navigate]
  );

  useEffect(() => {
    fetchDashboard(false);
  }, [fetchDashboard]);

  // Auto-refresh every 8s so new student secrets appear automatically
  useEffect(() => {
    const interval = setInterval(() => fetchDashboard(true), 8000);
    return () => clearInterval(interval);
  }, [fetchDashboard]);

  const handleToggleViewed = async (msg) => {
    setActionId(msg.id);
    try {
      await api.updateMessage(msg.id, { isViewed: !msg.isViewed });
      showToast(!msg.isViewed ? 'Marked as viewed.' : 'Marked as unviewed.');
      await fetchDashboard(true);
    } catch (err) {
      showToast(err.message || 'Could not update.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleToggleSpecial = async (msg) => {
    setActionId(msg.id);
    try {
      await api.updateMessage(msg.id, { isSpecial: !msg.isSpecial });
      showToast(!msg.isSpecial ? 'Confetti turned ON.' : 'Confetti turned OFF.');
      await fetchDashboard(true);
    } catch (err) {
      showToast(err.message || 'Could not update.', 'error');
    } finally {
      setActionId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteMessage(deleteTarget.id);
      setDeleteTarget(null);
      if (previewMessage?.id === deleteTarget.id) setPreviewMessage(null);
      showToast('Message deleted.');
      await fetchDashboard(true);
    } catch (err) {
      showToast(err.message || 'Could not delete message.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleDeleteAllViewed = async () => {
    setDeleting(true);
    try {
      const res = await api.deleteViewedMessages();
      setConfirmDeleteViewed(false);
      showToast(`Deleted ${res.deletedCount} viewed message(s).`);
      await fetchDashboard(true);
    } catch (err) {
      showToast(err.message || 'Could not delete viewed messages.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const handleLogout = async () => {
    setMessages([]);
    setPreviewMessage(null);
    await logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <div className="relative min-h-screen pb-20">
      <BackgroundCanvas />

      <header className="sticky top-0 z-30 border-b border-violet-200/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3.5">
            <BrandLogo />
            <span className="hidden rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-plum sm:inline-flex">
              Admin: {admin?.username}
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <Link to="/presentation" className="btn-primary px-4 py-2 text-xs sm:px-5 sm:text-sm">
              <Tv className="h-4 w-4" />
              <span>Present Messages</span>
            </Link>
            <button
              type="button"
              onClick={() => fetchDashboard(true)}
              disabled={refreshing}
              className="btn-ghost p-2 text-xs"
              title="Refresh"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="btn-ghost px-3 py-2 text-xs sm:px-4"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl px-4 pt-8 sm:px-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-semibold text-ink">Messages</h1>
            <p className="mt-1 text-sm text-muted">
              Messages are automatically marked <strong>Viewed</strong> when presented. Delete any
              message anytime.
            </p>
          </div>
          {stats.viewed > 0 && (
            <button
              type="button"
              onClick={() => setConfirmDeleteViewed(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete All Viewed ({stats.viewed})</span>
            </button>
          )}
        </div>

        {/* Simple Stats */}
        <section className="mt-6 grid grid-cols-3 gap-3.5">
          {[
            { label: 'Total', value: stats.total, icon: Inbox, tint: 'text-amethyst border-violet-200 from-violet-50 to-white' },
            { label: 'Unviewed', value: stats.unviewed, icon: Clock, tint: 'text-amber-700 border-amber-200 from-amber-50 to-white' },
            { label: 'Viewed', value: stats.viewed, icon: CheckCircle2, tint: 'text-emerald-700 border-emerald-200 from-emerald-50 to-white' },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                className={`glass-card flex flex-col rounded-2xl border bg-gradient-to-br p-4 sm:p-5 ${c.tint}`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted">{c.label}</span>
                  <Icon className="h-4 w-4 opacity-85" />
                </div>
                <span className="mt-2 font-mono text-2xl font-semibold text-ink sm:text-3xl">
                  {c.value}
                </span>
              </div>
            );
          })}
        </section>

        {/* Filter + Search */}
        <section className="glass-card mt-6 flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5">
            {['all', 'unviewed', 'viewed'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setViewFilter(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                  viewFilter === f
                    ? 'bg-violet-600 text-white shadow-sm'
                    : 'border border-violet-200 bg-white text-plum hover:bg-violet-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search messages..."
              className="glass-input w-full rounded-xl py-2 pl-9 pr-3.5 text-xs placeholder:text-muted/60 sm:w-64 sm:text-sm"
            />
          </div>
        </section>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {/* Message List */}
        <section className="mt-6">
          {loading ? (
            <div className="glass-card flex h-44 items-center justify-center rounded-2xl text-sm text-plum">
              <RefreshCw className="mr-2 h-4 w-4 animate-spin text-amethyst" />
              Loading messages...
            </div>
          ) : messages.length === 0 ? (
            <div className="glass-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
              <Inbox className="h-10 w-10 text-violet-300" />
              <h3 className="mt-3 font-display text-xl text-ink">No messages here</h3>
              <p className="mt-1 text-sm text-muted">
                New messages submitted by students will appear automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map((msg) => {
                const busy = actionId === msg.id;
                return (
                  <motion.article
                    key={msg.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`glass-card rounded-2xl p-5 ${msg.isViewed ? 'opacity-80' : ''}`}
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {msg.isViewed ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                              <CheckCircle2 className="h-3 w-3" />
                              Viewed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-amethyst">
                              <Clock className="h-3 w-3" />
                              New
                            </span>
                          )}
                          {msg.isSpecial && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-pink-200 bg-pink-50 px-2.5 py-0.5 text-[11px] font-medium text-pink-700">
                              <Sparkles className="h-3 w-3" />
                              Confetti
                            </span>
                          )}
                          {msg.flagged && <FlagBadge count={msg.flagReasons?.length || 1} />}
                          <span className="font-mono text-[11px] text-muted">
                            {formatDate(msg.createdAt)}
                          </span>
                        </div>

                        <p className="mt-3 whitespace-pre-wrap text-[15px] leading-relaxed text-ink">
                          {msg.messageText}
                        </p>

                        {msg.receiverName && (
                          <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-3 py-0.5 text-xs text-pink-700">
                            <HeartHandshake className="h-3.5 w-3.5 text-blush" />
                            <span>
                              For <strong className="font-semibold text-ink">{msg.receiverName}</strong>
                            </span>
                          </p>
                        )}

                        {msg.flagged && msg.flagReasons?.length > 0 && (
                          <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 text-[11px] text-orange-800">
                            <AlertTriangle className="h-3 w-3 shrink-0" />
                            <span>
                              {msg.flagReasons.map((r) => FLAG_REASON_LABELS[r] || r).join(' • ')}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleViewed(msg)}
                          className="rounded-full border border-violet-200 bg-white px-2.5 py-1.5 text-xs font-medium text-plum transition hover:bg-violet-50 disabled:opacity-50"
                          title={msg.isViewed ? 'Mark as unviewed' : 'Mark as viewed'}
                        >
                          {msg.isViewed ? 'Unview' : 'Viewed'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleToggleSpecial(msg)}
                          className={`rounded-full border p-1.5 transition disabled:opacity-50 ${
                            msg.isSpecial
                              ? 'border-pink-300 bg-pink-50 text-pink-600'
                              : 'border-violet-200 bg-white text-muted hover:text-pink-600'
                          }`}
                          title="Toggle confetti"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMessage(msg)}
                          className="rounded-full border border-violet-200 bg-white p-1.5 text-plum transition hover:bg-violet-50"
                          title="Preview"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(msg)}
                          className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-100"
                          title="Delete permanently"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewMessage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewMessage(null)}
              className="absolute inset-0 bg-ink/35 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-card relative z-10 w-full max-w-2xl rounded-3xl bg-white p-8 text-center sm:p-10"
            >
              <button
                type="button"
                onClick={() => setPreviewMessage(null)}
                className="absolute right-4 top-4 rounded-full p-2 text-muted transition hover:bg-violet-50 hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
              <p className="whitespace-pre-wrap font-display text-2xl italic leading-relaxed text-ink sm:text-3xl">
                &ldquo;{previewMessage.messageText}&rdquo;
              </p>
              {previewMessage.receiverName && (
                <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-pink-200 bg-pink-50 px-4 py-1 text-sm text-pink-700">
                  <HeartHandshake className="h-4 w-4 text-blush" />
                  <span>
                    For <strong className="font-semibold text-ink">{previewMessage.receiverName}</strong>
                  </span>
                </p>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete This Message?"
        description="This will permanently remove the message from the database and presentation."
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={confirmDeleteViewed}
        title="Delete All Viewed Messages?"
        description={`This will permanently delete all ${stats.viewed} message(s) marked as viewed.`}
        confirmLabel="Delete All Viewed"
        loading={deleting}
        onConfirm={handleDeleteAllViewed}
        onCancel={() => setConfirmDeleteViewed(false)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className={`fixed bottom-6 right-6 z-50 rounded-2xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-xl ${
              toast.tone === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-800'
                : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`}
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
