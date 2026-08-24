import { useEffect, useMemo, useState } from 'react';
import { Bell, ChevronLeft, ChevronRight, Gamepad2, Menu, Moon, Plus, Search, SlidersHorizontal, Sun } from 'lucide-react';
import { alphabet, Game, GameCategory, GamePlatform, platforms } from '@/data/games';
import { supabase } from '@/lib/supabase';
import Sidebar from '@/components/Sidebar';
import GameCard from '@/components/GameCard';
import GameFormModal from '@/components/GameFormModal';
import OrdersSection from '@/components/OrdersSection';
import SettingsSection from '@/components/SettingsSection';
import TicketsSection from '@/components/TicketsSection';

const PAGE_SIZE = 6;

type Theme = 'dark' | 'light';

function getInitialTheme(): Theme {
  const stored = localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return 'dark';
}

export default function App() {
  const [activeSection, setActiveSection] = useState<GameCategory>('all');
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState('همه');
  const [platform, setPlatform] = useState<GamePlatform | 'همه'>('همه');
  const [page, setPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [menuGameId, setMenuGameId] = useState<string | null>(null);
  const [gameList, setGameList] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'light') root.classList.add('light');
    else root.classList.remove('light');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => { loadGames(); }, []);

  async function loadGames() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.from('games').select('*').order('created_at', { ascending: false });
    if (error) { setError('خطا در بارگذاری بازی‌ها'); setLoading(false); return; }
    setGameList((data ?? []) as unknown as Game[]);
    setLoading(false);
  }

  const filteredGames = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('en');
    return gameList.filter((game) => {
      const matchesQuery = !normalizedQuery || game.title.toLocaleLowerCase('en').includes(normalizedQuery);
      const matchesLetter = letter === 'PIN' ? game.pinned : letter === '0-9' ? /^\d/.test(game.title) : letter === 'همه' ? true : game.title.toLocaleUpperCase('en').startsWith(letter);
      const matchesPlatform = platform === 'همه' || game.platform === platform;
      return matchesQuery && matchesLetter && matchesPlatform;
    });
  }, [gameList, letter, platform, query]);

  const pageCount = Math.max(1, Math.ceil(filteredGames.length / PAGE_SIZE));
  const visibleGames = filteredGames.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function updateQuery(value: string) { setQuery(value); setPage(1); }
  function updateLetter(value: string) { setLetter(value); setPage(1); }
  function updatePlatform(value: GamePlatform | 'همه') { setPlatform(value); setPage(1); }

  async function toggleActive(game: Game) {
    const { error } = await supabase.from('games').update({ active: !game.active }).eq('id', game.id);
    if (error) { setError('خطا در تغییر وضعیت بازی'); return; }
    setGameList((list) => list.map((item) => item.id === game.id ? { ...item, active: !item.active } : item));
    setSelectedGame((current) => current && current.id === game.id ? { ...current, active: !current.active } : current);
  }

  async function togglePinned(game: Game) {
    const { error } = await supabase.from('games').update({ pinned: !game.pinned }).eq('id', game.id);
    if (error) { setError('خطا در تغییر وضعیت پین'); return; }
    setGameList((list) => list.map((item) => item.id === game.id ? { ...item, pinned: !item.pinned } : item));
    setSelectedGame((current) => current && current.id === game.id ? { ...current, pinned: !current.pinned } : current);
  }

  async function deleteGame(game: Game) {
    const { error } = await supabase.from('games').delete().eq('id', game.id);
    if (error) { setError('خطا در حذف بازی'); return; }
    setGameList((list) => list.filter((item) => item.id !== game.id));
    if (selectedGame?.id === game.id) setSelectedGame(null);
  }

  function handleMenu(game: Game) {
    setMenuGameId(game.id);
  }

  function closeMenu() { setMenuGameId(null); }

  function openEditForm(game: Game) { setEditingGame(game); setShowForm(true); closeMenu(); }

  async function saveGame(data: { title: string; cover: string; platform: GamePlatform; active: boolean; pinned: boolean; account_count: number }) {
    if (editingGame) {
      const { error } = await supabase.from('games').update(data).eq('id', editingGame.id);
      if (error) throw new Error('خطا در ویرایش بازی');
      setGameList((list) => list.map((item) => item.id === editingGame.id ? { ...item, ...data } : item));
      setSelectedGame((current) => current && current.id === editingGame.id ? { ...current, ...data } : current);
    } else {
      const { data: newGame, error } = await supabase.from('games').insert(data).select('*').single();
      if (error) throw new Error('خطا در افزودن بازی');
      setGameList((list) => [newGame as unknown as Game, ...list]);
    }
    setEditingGame(null);
  }

  const sectionTitles: Record<GameCategory, { breadcrumb: string; title: string; subtitle: string }> = {
    all: { breadcrumb: 'خانه / مدیریت', title: 'بازی‌ها', subtitle: 'بازی‌های فروشگاه خود را مدیریت و مشاهده کنید.' },
    orders: { breadcrumb: 'خانه / سفارش‌ها', title: 'سفارش‌ها', subtitle: 'سفارش‌های فروشگاه خود را مدیریت کنید.' },
    settings: { breadcrumb: 'خانه / تنظیمات', title: 'تنظیمات', subtitle: 'تنظیمات فروشگاه و سیستم را مدیریت کنید.' },
    tickets: { breadcrumb: 'خانه / تیکتینگ', title: 'تیکتینگ', subtitle: 'تیکت‌های پشتیبانی مشتریان را مدیریت کنید.' },
  };

  const currentTitle = sectionTitles[activeSection];

  return (
    <div className="flex min-h-screen bg-ink-950" style={{ color: 'var(--text-primary)' }} onClick={closeMenu}>
      <Sidebar activeSection={activeSection} onSelectSection={setActiveSection} open={sidebarOpen} onClose={() => setSidebarOpen(false)} collapsed={sidebarCollapsed} onToggleCollapse={() => setSidebarCollapsed((c) => !c)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b backdrop-blur-xl" style={{ borderColor: 'var(--border-color)', background: 'var(--header-bg)' }}>
          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="icon-button lg:hidden" aria-label="باز کردن منو"><Menu className="h-5 w-5" /></button>
              <div className="hidden sm:block"><p className="text-xs" style={{ color: 'var(--text-muted)' }}>مدیریت فروشگاه</p><h2 className="text-base font-extrabold" style={{ color: 'var(--text-primary)' }}>{currentTitle.title}</h2></div>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative hidden w-64 md:block"><Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--text-faint)' }} /><input value={query} onChange={(e) => updateQuery(e.target.value)} placeholder="جستجو در بازی‌ها..." className="field w-full pr-10" /></div>
              <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} aria-label={theme === 'dark' ? 'حالت روشن' : 'حالت تاریک'}>{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
              <button className="icon-button relative" aria-label="اعلان‌ها"><Bell className="h-5 w-5" /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent-cyan" /></button>
              <div className="hidden items-center gap-2 border-r pr-3 sm:flex" style={{ borderColor: 'var(--border-color)' }}><div className="avatar">ر</div><div className="leading-tight"><p className="text-xs font-bold" style={{ color: 'var(--text-primary)' }}>رضا احمدی</p><p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>مدیر سیستم</p></div></div>
            </div>
          </div>
          <div className="px-4 pb-3 sm:hidden"><div className="relative"><Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2" style={{ color: 'var(--text-faint)' }} /><input value={query} onChange={(e) => updateQuery(e.target.value)} placeholder="جستجو..." className="field w-full pr-10" /></div></div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-7 sm:py-8">
          <div className="mx-auto max-w-[1400px]">
            {error && <p className="mb-4 rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-400">{error}</p>}

            {activeSection === 'all' && !selectedGame && (
              <>
                <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="mb-2 text-sm" style={{ color: 'var(--text-muted)' }}>{currentTitle.breadcrumb}</p>
                    <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: 'var(--text-primary)' }}>{currentTitle.title}</h1>
                    <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>{currentTitle.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-xl border px-3 py-2 text-xs" style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}><span className="h-2 w-2 rounded-full bg-emerald-400" />{gameList.filter((game) => game.active).length} بازی فعال از {gameList.length}</div>
                    <button onClick={() => { setEditingGame(null); setShowForm(true); }} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"><Plus className="h-4 w-4" />بازی جدید</button>
                  </div>
                </div>

                <section className="panel mb-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5" style={{ borderColor: 'var(--border-color)' }}><div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>فهرست بازی‌ها</h3><p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>{filteredGames.length} نتیجه مطابق فیلترهای شما</p></div><button className="icon-button" aria-label="فیلترهای بیشتر"><SlidersHorizontal className="h-4 w-4" /></button></div>
                  <div className="overflow-x-auto px-4 py-3 sm:px-5"><div className="flex min-w-max items-center gap-1.5" dir="ltr"><span className="ml-2 text-xs" dir="rtl" style={{ color: 'var(--text-muted)' }}>حروف:</span>{alphabet.map((item) => <button key={item} onClick={() => updateLetter(item)} className={`alphabet-button ${letter === item ? 'alphabet-active' : ''}`}>{item}</button>)}</div></div>
                  <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3 sm:px-5" style={{ borderColor: 'var(--border-color)' }}><span className="ml-1 text-xs" style={{ color: 'var(--text-muted)' }}>پلتفرم:</span><button onClick={() => updatePlatform('همه')} className={`filter-pill ${platform === 'همه' ? 'filter-pill-active' : ''}`}>همه</button>{platforms.map((item) => <button key={item} onClick={() => updatePlatform(item)} className={`filter-pill ${platform === item ? 'filter-pill-active' : ''}`}>{item}</button>)}</div>
                </section>

                {loading ? (
                  <div className="panel flex items-center justify-center py-20"><p className="text-sm" style={{ color: 'var(--text-muted)' }}>در حال بارگذاری...</p></div>
                ) : visibleGames.length ? (
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{visibleGames.map((game) => <GameCard key={game.id} game={game} menuOpen={menuGameId === game.id} onOpen={setSelectedGame} onEdit={openEditForm} onMenu={handleMenu} onCloseMenu={closeMenu} onToggleActive={toggleActive} onTogglePinned={togglePinned} onDelete={deleteGame} />)}</div>
                ) : (
                  <EmptyState onReset={() => { updateQuery(''); updateLetter('همه'); updatePlatform('همه'); }} />
                )}

                <div className="mt-7 flex flex-wrap items-center justify-between gap-3"><p className="text-xs" style={{ color: 'var(--text-muted)' }}>نمایش {visibleGames.length} از {filteredGames.length} بازی</p><div className="flex items-center gap-2"><button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="pagination-arrow" aria-label="صفحه قبل"><ChevronRight className="h-4 w-4" /></button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => <button key={number} onClick={() => setPage(number)} className={`pagination-number ${page === number ? 'pagination-active' : ''}`}>{number}</button>)}<button onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount} className="pagination-arrow" aria-label="صفحه بعد"><ChevronLeft className="h-4 w-4" /></button></div></div>
              </>
            )}

            {activeSection === 'all' && selectedGame && (
              <GameDetailPage game={selectedGame} onBack={() => setSelectedGame(null)} onEdit={openEditForm} onToggleActive={toggleActive} onTogglePinned={togglePinned} onDelete={deleteGame} />
            )}

            {activeSection === 'orders' && <OrdersSection />}
            {activeSection === 'settings' && <SettingsSection />}
            {activeSection === 'tickets' && <TicketsSection />}
          </div>
        </main>
      </div>

      {showForm && <GameFormModal game={editingGame} onClose={() => { setShowForm(false); setEditingGame(null); }} onSave={saveGame} />}
    </div>
  );
}

function EmptyState({ onReset }: { onReset: () => void }) {
  return <div className="panel flex flex-col items-center justify-center py-20 text-center"><Gamepad2 className="mb-4 h-12 w-12" style={{ color: 'var(--text-faint)' }} /><h3 className="font-bold" style={{ color: 'var(--text-primary)' }}>بازی‌ای پیدا نشد</h3><p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>فیلترها یا عبارت جستجو را تغییر دهید.</p><button onClick={onReset} className="mt-5 rounded-xl bg-azure-500 px-4 py-2 text-xs font-bold text-white">حذف فیلترها</button></div>;
}

function GameDetailPage({ game, onBack, onEdit, onToggleActive, onTogglePinned, onDelete }: { game: Game; onBack: () => void; onEdit: (game: Game) => void; onToggleActive: (game: Game) => void; onTogglePinned: (game: Game) => void; onDelete: (game: Game) => void }) {
  return (
    <div>
      <button onClick={onBack} className="mb-5 flex items-center gap-2 text-sm transition hover:opacity-80" style={{ color: 'var(--text-secondary)' }}><ChevronRight className="h-4 w-4" />بازگشت به فهرست بازی‌ها</button>
      <div className="panel overflow-hidden">
        <div className="relative h-64 sm:h-80">
          <img src={game.cover} alt={game.title} className="h-full w-full object-cover" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, var(--overlay-solid), transparent)' }} />
          <div className="absolute bottom-5 right-6">
            <div className="flex gap-2">
              <span className="badge badge-platform">{game.platform}</span>
              <span className={`badge ${game.active ? 'badge-active' : 'badge-inactive'}`}>{game.active ? 'فعال' : 'غیرفعال'}</span>
              {game.pinned && <span className="badge bg-amber-400 text-amber-950">PIN</span>}
            </div>
            <h1 className="mt-3 text-3xl font-extrabold text-white drop-shadow-lg" dir="ltr">{game.title}</h1>
          </div>
        </div>
        <div className="grid gap-8 p-6 sm:grid-cols-[1fr_260px] sm:p-8">
          <div>
            <h2 className="text-lg font-bold" style={{ color: 'var(--text-primary)' }}>درباره بازی</h2>
            <p className="mt-3 text-sm leading-8" style={{ color: 'var(--text-secondary)' }}>{game.title} یک عنوان از بازی‌های فروشگاه است. این صفحه به‌عنوان صفحه محصول بازی، اطلاعات کامل عنوان، پلتفرم، وضعیت انتشار و تعداد اکانت‌های آن را در اختیار شما قرار می‌دهد.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button onClick={() => onEdit(game)} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-5 py-2.5 text-sm font-bold text-white transition hover:brightness-110">ویرایش بازی</button>
              <button onClick={() => onToggleActive(game)} className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition" style={{ borderColor: 'var(--field-border)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>{game.active ? 'غیرفعال کردن' : 'فعال کردن'}</button>
              <button onClick={() => onTogglePinned(game)} className="flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold transition" style={{ borderColor: 'var(--field-border)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>{game.pinned ? 'حذف از PIN' : 'افزودن به PIN'}</button>
              <button onClick={() => { onDelete(game); onBack(); }} className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-2.5 text-sm font-bold text-rose-400 transition hover:bg-rose-500/20">حذف بازی</button>
            </div>
          </div>
          <div className="space-y-3">
            <Info label="پلتفرم" value={game.platform} />
            <Info label="وضعیت" value={game.active ? 'فعال' : 'غیرفعال'} />
            <Info label="PIN" value={game.pinned ? 'بله' : 'خیر'} />
            <Info label="تعداد اکانت‌ها" value={String(game.account_count)} />
          </div>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border p-3" style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)' }}><p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>{label}</p><p className="mt-1 text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{value}</p></div>;
}
