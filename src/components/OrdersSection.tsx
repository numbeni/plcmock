import { useEffect, useState } from 'react';
import { ShoppingBag, Plus, Search, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Game, Order, OrderStatus, orderStatuses, orderStatusLabels } from '@/data/games';

const PAGE_SIZE = 8;

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-amber-400/15 text-amber-300 border-amber-400/20',
  processing: 'bg-sky-400/15 text-sky-300 border-sky-400/20',
  completed: 'bg-emerald-400/15 text-emerald-300 border-emerald-400/20',
  cancelled: 'bg-rose-400/15 text-rose-300 border-rose-400/20',
};

export default function OrdersSection() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
    loadGames();
  }, []);

  async function loadOrders() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.from('orders').select('*, game:games(*)').order('created_at', { ascending: false });
    if (error) { setError('خطا در بارگذاری سفارش‌ها'); setLoading(false); return; }
    setOrders((data ?? []) as unknown as Order[]);
    setLoading(false);
  }

  async function loadGames() {
    const { data } = await supabase.from('games').select('*');
    setGames((data ?? []) as unknown as Game[]);
  }

  const filteredOrders = orders.filter((o) => {
    const matchesQuery = !query.trim() || o.customer_name.toLocaleLowerCase('en').includes(query.trim().toLocaleLowerCase('en'));
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const pageCount = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const visibleOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function updateStatus(order: Order, status: OrderStatus) {
    const { error } = await supabase.from('orders').update({ status }).eq('id', order.id);
    if (error) { setError('خطا در به‌روزرسانی وضعیت'); return; }
    setOrders((list) => list.map((o) => o.id === order.id ? { ...o, status } : o));
  }

  async function deleteOrder(order: Order) {
    const { error } = await supabase.from('orders').delete().eq('id', order.id);
    if (error) { setError('خطا در حذف سفارش'); return; }
    setOrders((list) => list.filter((o) => o.id !== order.id));
  }

  async function createOrder(data: { game_id: string; customer_name: string; customer_phone: string; platform: string; quantity: number; total_price: number }) {
    const { error } = await supabase.from('orders').insert(data);
    if (error) throw new Error('خطا در ثبت سفارش');
    await loadOrders();
  }

  const stats = {
    total: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    completed: orders.filter((o) => o.status === 'completed').length,
    revenue: orders.filter((o) => o.status === 'completed').reduce((sum, o) => sum + o.total_price, 0),
  };

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm" style={{ color: 'var(--text-muted)' }}>خانه / سفارش‌ها</p>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: 'var(--text-primary)' }}>سفارش‌ها</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>سفارش‌های فروشگاه خود را مدیریت کنید.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"><Plus className="h-4 w-4" />سفارش جدید</button>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="کل سفارش‌ها" value={String(stats.total)} />
        <StatCard label="در انتظار" value={String(stats.pending)} />
        <StatCard label="تکمیل شده" value={String(stats.completed)} />
        <StatCard label="درآمد (تومان)" value={stats.revenue.toLocaleString('en')} />
      </div>

      <section className="panel mb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5" style={{ borderColor: 'var(--border-color)' }}>
          <div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>فهرست سفارش‌ها</h3><p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>{filteredOrders.length} سفارش</p></div>
          <div className="relative w-48"><Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--text-faint)' }} /><input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="جستجو..." className="field w-full pr-10" /></div>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
          <button onClick={() => { setStatusFilter('all'); setPage(1); }} className={`filter-pill ${statusFilter === 'all' ? 'filter-pill-active' : ''}`}>همه</button>
          {orderStatuses.map((s) => <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`filter-pill ${statusFilter === s ? 'filter-pill-active' : ''}`}>{orderStatusLabels[s]}</button>)}
        </div>
      </section>

      {error && <p className="mb-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-400">{error}</p>}

      {loading ? (
        <div className="panel flex items-center justify-center py-20"><p className="text-sm" style={{ color: 'var(--text-muted)' }}>در حال بارگذاری...</p></div>
      ) : visibleOrders.length ? (
        <div className="panel overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead>
                <tr className="border-b text-xs" style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}>
                  <th className="px-4 py-3 font-semibold">مشتری</th>
                  <th className="px-4 py-3 font-semibold">بازی</th>
                  <th className="px-4 py-3 font-semibold">پلتفرم</th>
                  <th className="px-4 py-3 font-semibold">تعداد</th>
                  <th className="px-4 py-3 font-semibold">مبلغ</th>
                  <th className="px-4 py-3 font-semibold">وضعیت</th>
                  <th className="px-4 py-3 font-semibold">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order.id} className="border-b transition" style={{ borderColor: 'var(--border-color)' }}>
                    <td className="px-4 py-3">
                      <p className="font-bold" style={{ color: 'var(--text-primary)' }}>{order.customer_name}</p>
                      <p className="text-xs" style={{ color: 'var(--text-faint)' }} dir="ltr">{order.customer_phone || '—'}</p>
                    </td>
                    <td className="px-4 py-3" style={{ color: 'var(--text-secondary)' }}>{order.game?.title || '—'}</td>
                    <td className="px-4 py-3"><span className="badge badge-platform">{order.platform}</span></td>
                    <td className="px-4 py-3 font-bold" style={{ color: 'var(--text-primary)' }} dir="ltr">{order.quantity}</td>
                    <td className="px-4 py-3 font-bold" style={{ color: 'var(--text-primary)' }} dir="ltr">{order.total_price.toLocaleString('en')}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-md border px-2.5 py-1 text-[10px] font-bold ${statusColors[order.status]}`}>{orderStatusLabels[order.status]}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <select value={order.status} onChange={(e) => updateStatus(order, e.target.value as OrderStatus)} className="field px-2 py-1.5 text-xs">
                          {orderStatuses.map((s) => <option key={s} value={s}>{orderStatusLabels[s]}</option>)}
                        </select>
                        <button onClick={() => deleteOrder(order)} className="card-action-button" aria-label="حذف سفارش"><X className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="panel flex flex-col items-center justify-center py-20 text-center">
          <ShoppingBag className="mb-4 h-12 w-12" style={{ color: 'var(--text-faint)' }} />
          <h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>سفارشی پیدا نشد</h3>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>سفارش جدیدی ثبت کنید یا فیلترها را تغییر دهید.</p>
        </div>
      )}

      {pageCount > 1 && (
        <div className="mt-7 flex items-center justify-between">
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>نمایش {visibleOrders.length} از {filteredOrders.length} سفارش</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((c) => Math.max(1, c - 1))} disabled={page === 1} className="pagination-arrow" aria-label="صفحه قبل"><ChevronRight className="h-4 w-4" /></button>
            {Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => <button key={n} onClick={() => setPage(n)} className={`pagination-number ${page === n ? 'pagination-active' : ''}`}>{n}</button>)}
            <button onClick={() => setPage((c) => Math.min(pageCount, c + 1))} disabled={page === pageCount} className="pagination-arrow" aria-label="صفحه بعد"><ChevronLeft className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {showForm && <OrderFormModal games={games} onClose={() => setShowForm(false)} onSave={createOrder} />}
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

function OrderFormModal({ games, onClose, onSave }: { games: Game[]; onClose: () => void; onSave: (data: { game_id: string; customer_name: string; customer_phone: string; platform: string; quantity: number; total_price: number }) => Promise<void> }) {
  const [gameId, setGameId] = useState(games[0]?.id ?? '');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [platform, setPlatform] = useState('PS5');
  const [quantity, setQuantity] = useState(1);
  const [totalPrice, setTotalPrice] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim()) { setError('نام مشتری الزامی است'); return; }
    if (!gameId) { setError('انتخاب بازی الزامی است'); return; }
    setSaving(true);
    setError(null);
    try {
      await onSave({ game_id: gameId, customer_name: customerName.trim(), customer_phone: customerPhone.trim(), platform, quantity, total_price: totalPrice });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ثبت سفارش');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: 'var(--overlay-bg)' }} onClick={onClose}>
      <div className="panel w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>سفارش جدید</h2>
          <button onClick={onClose} className="icon-button" aria-label="بستن"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>بازی</label>
            <select value={gameId} onChange={(e) => setGameId(e.target.value)} className="field w-full">
              {games.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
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
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>پلتفرم</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="field w-full">
                <option value="PS4">PS4</option>
                <option value="PS5">PS5</option>
                <option value="PS4 + PS5">PS4 + PS5</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>تعداد</label>
              <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))} className="field w-full" dir="ltr" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>مبلغ (تومان)</label>
              <input type="number" min={0} value={totalPrice} onChange={(e) => setTotalPrice(Math.max(0, Number(e.target.value)))} className="field w-full" dir="ltr" />
            </div>
          </div>
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-400">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-5 py-2.5 text-sm font-bold transition" style={{ borderColor: 'var(--field-border)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>انصراف</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50">{saving ? 'در حال ثبت...' : 'ثبت سفارش'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
