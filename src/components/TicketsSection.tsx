import { useEffect, useState } from 'react';
import { Ticket as TicketIcon, Plus, Search, X, ChevronLeft, ChevronRight, MessageSquare } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Ticket, TicketPriority, TicketStatus, ticketPriorities, ticketPriorityLabels, ticketStatuses, ticketStatusLabels } from '@/data/games';

const PAGE_SIZE = 8;

const priorityColors: Record<TicketPriority, string> = {
  low: 'bg-slate-400/15 text-slate-300 border-slate-400/20',
  normal: 'bg-sky-400/15 text-sky-300 border-sky-400/20',
  high: 'bg-amber-400/15 text-amber-300 border-amber-400/20',
  urgent: 'bg-rose-400/15 text-rose-300 border-rose-400/20',
};

const statusColors: Record<TicketStatus, string> = {
  open: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/20',
  answered: 'bg-sky-400/15 text-sky-300 border-sky-400/20',
  closed: 'bg-slate-400/15 text-slate-300 border-slate-400/20',
};

export default function TicketsSection() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TicketStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { loadTickets(); }, []);

  async function loadTickets() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.from('tickets').select('*').order('created_at', { ascending: false });
    if (error) { setError('خطا در بارگذاری تیکت‌ها'); setLoading(false); return; }
    setTickets((data ?? []) as unknown as Ticket[]);
    setLoading(false);
  }

  const filteredTickets = tickets.filter((t) => {
    const matchesQuery = !query.trim() || t.subject.toLocaleLowerCase('en').includes(query.trim().toLocaleLowerCase('en')) || t.customer_name.toLocaleLowerCase('en').includes(query.trim().toLocaleLowerCase('en'));
    const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const pageCount = Math.max(1, Math.ceil(filteredTickets.length / PAGE_SIZE));
  const visibleTickets = filteredTickets.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function updateStatus(ticket: Ticket, status: TicketStatus) {
    const { error } = await supabase.from('tickets').update({ status }).eq('id', ticket.id);
    if (error) { setError('خطا در به‌روزرسانی وضعیت'); return; }
    setTickets((list) => list.map((t) => t.id === ticket.id ? { ...t, status } : t));
    setSelectedTicket((current: Ticket | null) => current && current.id === ticket.id ? { ...current, status } : current);
  }

  async function deleteTicket(ticket: Ticket) {
    const { error } = await supabase.from('tickets').delete().eq('id', ticket.id);
    if (error) { setError('خطا در حذف تیکت'); return; }
    setTickets((list) => list.filter((t) => t.id !== ticket.id));
  }

  async function createTicket(data: { subject: string; customer_name: string; customer_phone: string; priority: TicketPriority; message: string }) {
    const { error } = await supabase.from('tickets').insert(data);
    if (error) throw new Error('خطا در ثبت تیکت');
    await loadTickets();
  }

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    answered: tickets.filter((t) => t.status === 'answered').length,
    urgent: tickets.filter((t) => t.priority === 'urgent').length,
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm" style={{ color: 'var(--text-muted)' }}>خانه / تیکتینگ</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: 'var(--text-primary)' }}>تیکتینگ</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>تیکت‌های پشتیبانی مشتریان را مدیریت کنید.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"><Plus className="h-4 w-4" />تیکت جدید</button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="کل تیکت‌ها" value={String(stats.total)} />
        <StatCard label="باز" value={String(stats.open)} />
        <StatCard label="پاسخ داده شده" value={String(stats.answered)} />
        <StatCard label="فوری" value={String(stats.urgent)} />
      </div>

      <section className="panel mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5" style={{ borderColor: 'var(--border-color)' }}>
          <div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>فهرست تیکت‌ها</h3><p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>{filteredTickets.length} تیکت</p></div>
          <div className="relative w-48"><Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--text-faint)' }} /><input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="جستجو..." className="field w-full pr-10" /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
          <button onClick={() => { setStatusFilter('all'); setPage(1); }} className={`filter-pill ${statusFilter === 'all' ? 'filter-pill-active' : ''}`}>همه</button>
          {ticketStatuses.map((s) => <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`filter-pill ${statusFilter === s ? 'filter-pill-active' : ''}`}>{ticketStatusLabels[s]}</button>)}
        </div>
      </section>

      {error && <p className="mb-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-400">{error}</p>}

      {loading ? (
        <div className="panel flex items-center justify-center py-20"><p className="text-sm" style={{ color: 'var(--text-muted)' }}>در حال بارگذاری...</p></div>
      ) : visibleTickets.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visibleTickets.map((ticket) => (
            <article key={ticket.id} className="panel cursor-pointer p-4 transition duration-300 hover:-translate-y-1 hover:shadow-glow" style={{ borderColor: 'var(--border-color)' }} onClick={() => setSelectedTicket(ticket)}>
              <div className="mb-3 flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--stat-icon-bg)' }}><MessageSquare className="h-5 w-5" style={{ color: 'var(--azure-300)' }} /></div>
                  <div>
                    <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{ticket.subject}</h3>
                    <p className="text-xs" style={{ color: 'var(--text-faint)' }}>{ticket.customer_name}</p>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteTicket(ticket); }} className="card-action-button" aria-label="حذف تیکت"><X className="h-4 w-4" /></button>
              </div>
              <p className="mb-3 line-clamp-2 text-xs leading-6" style={{ color: 'var(--text-secondary)' }}>{ticket.message || 'بدون پیام'}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  <span className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold ${priorityColors[ticket.priority]}`}>{ticketPriorityLabels[ticket.priority]}</span>
                  <span className={`inline-flex rounded-md border px-2 py-0.5 text-[10px] font-bold ${statusColors[ticket.status]}`}>{ticketStatusLabels[ticket.status]}</span>
                </div>
                <p className="text-[10px]" style={{ color: 'var(--text-faint)' }} dir="ltr">{new Date(ticket.created_at).toLocaleDateString('en')}</p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="panel flex flex-col items-center justify-center py-20 text-center">
          <TicketIcon className="mb-4 h-12 w-12" style={{ color: 'var(--text-faint)' }} />
          <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>تیکتی پیدا نشد</h3>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>تیکت جدیدی ثبت کنید یا فیلترها را تغییر دهید.</p>
        </div>
      )}

      {pageCount > 1 && (
        <div className="mt-7 flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>نمایش {visibleTickets.length} از {filteredTickets.length} تیکت</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((c) => Math.max(1, c - 1))} disabled={page === 1} className="pagination-arrow" aria-label="صفحه قبل"><ChevronRight className="h-4 w-4" /></button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPage(n)} className={`pagination-number ${page === n ? 'pagination-active' : ''}`}>{n}</button>)}
            <button onClick={() => setPage((c) => Math.min(pageCount, c + 1))} disabled={page === pageCount} className="pagination-arrow" aria-label="صفحه بعد"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {selectedTicket && <TicketDetailModal ticket={selectedTicket} onClose={() => setSelectedTicket(null)} onUpdateStatus={updateStatus} />}
      {showForm && <TicketFormModal onClose={() => setShowForm(false)} onSave={createTicket} />}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel p-4">
      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{label}</p>
      <p className="mt-2 text-2xl font-extrabold" style={{ color: 'var(--text-primary)' }} dir="ltr">{value}</p>
    </div>
  );
}

function TicketDetailModal({ ticket, onClose, onUpdateStatus }: { ticket: Ticket; onClose: () => void; onUpdateStatus: (ticket: Ticket, status: TicketStatus) => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: 'var(--overlay-bg)' }} onClick={onClose}>
      <div className="panel w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>{ticket.subject}</h2>
          <button onClick={onClose} className="icon-button" aria-label="بستن"><X className="h-5 w-5" /></button>
        </div>
        <div className="mb-4 flex gap-2">
          <span className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-bold ${priorityColors[ticket.priority]}`}>{ticketPriorityLabels[ticket.priority]}</span>
          <span className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-bold ${statusColors[ticket.status]}`}>{ticketStatusLabels[ticket.status]}</span>
        </div>
        <div className="mb-4 space-y-2 rounded-xl border p-4" style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)' }}>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--text-muted)' }}>نام مشتری</span><span className="font-bold" style={{ color: 'var(--text-primary)' }}>{ticket.customer_name}</span></div>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--text-muted)' }}>شماره تماس</span><span className="font-bold" style={{ color: 'var(--text-primary)' }} dir="ltr">{ticket.customer_phone || '—'}</span></div>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--text-muted)' }}>تاریخ</span><span className="font-bold" style={{ color: 'var(--text-primary)' }} dir="ltr">{new Date(ticket.created_at).toLocaleDateString('en')}</span></div>
        </div>
        <div className="mb-5">
          <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>پیام</p>
          <p className="rounded-xl border p-4 text-sm leading-7" style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>{ticket.message || 'بدون پیام'}</p>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>تغییر وضعیت</p>
          <div className="flex gap-2">
            {ticketStatuses.map((s) => <button key={s} onClick={() => onUpdateStatus(ticket, s)} className={`filter-pill ${ticket.status === s ? 'filter-pill-active' : ''}`}>{ticketStatusLabels[s]}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

function TicketFormModal({ onClose, onSave }: { onClose: () => void; onSave: (data: { subject: string; customer_name: string; customer_phone: string; priority: TicketPriority; message: string }) => Promise<void> }) {
  const [subject, setSubject] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject.trim()) { setError('موضوع تیکت الزامی است'); return; }
    if (!customerName.trim()) { setError('نام مشتری الزامی است'); return; }
    setSaving(true);
    setError(null);
    try {
      await onSave({ subject: subject.trim(), customer_name: customerName.trim(), customer_phone: customerPhone.trim(), priority, message: message.trim() });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت تیکت');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: 'var(--overlay-bg)' }} onClick={onClose}>
      <div className="panel w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>تیکت جدید</h2>
          <button onClick={onClose} className="icon-button" aria-label="بستن"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>موضوع</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} className="field w-full" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>نام مشتری</label>
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="field w-full" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>شماره تماس</label>
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="field w-full" dir="ltr" />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>اولویت</label>
            <div className="flex gap-2">
              {ticketPriorities.map((p) => <button key={p} type="button" onClick={() => setPriority(p)} className={`filter-pill ${priority === p ? 'filter-pill-active' : ''}`}>{ticketPriorityLabels[p]}</button>)}
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>پیام</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="field w-full resize-none" />
          </div>
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-400">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-5 py-2.5 text-sm font-bold transition" style={{ borderColor: 'var(--field-border)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>انصراف</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50">{saving ? 'در حال ثبت...' : 'ثبت تیکت'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
