import { Game } from '@/data/games';
import { ArrowUpLeft, MoreVertical, Pencil, Pin, Power, Trash2 } from 'lucide-react';

interface GameCardProps {
  game: Game;
  menuOpen: boolean;
  onOpen: (game: Game) => void;
  onEdit: (game: Game) => void;
  onMenu: (game: Game) => void;
  onCloseMenu: () => void;
  onToggleActive: (game: Game) => void;
  onTogglePinned: (game: Game) => void;
  onDelete: (game: Game) => void;
}

export default function GameCard({ game, menuOpen, onOpen, onEdit, onMenu, onCloseMenu, onToggleActive, onTogglePinned, onDelete }: GameCardProps) {
  function stop(event: React.MouseEvent) { event.stopPropagation(); }

  function openMenuFromButton(event: React.MouseEvent) {
    event.stopPropagation();
    onMenu(game);
  }

  function handleContextMenu(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    onMenu(game);
  }

  return (
    <article className="game-card group relative" onContextMenu={handleContextMenu}>
      <div className="relative aspect-[16/9] overflow-hidden rounded-t-[18px] bg-ink-700">
        <button onClick={() => onOpen(game)} className="absolute inset-0 z-0 overflow-hidden rounded-t-[18px] text-right" aria-label={`مشاهده ${game.title}`}>
          <img src={game.cover} alt={game.title} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, var(--image-overlay-from), var(--image-overlay-via), var(--image-overlay-to))` }} />
        </button>
        <button
          data-menu-trigger
          onClick={openMenuFromButton}
          className={`card-action-button absolute left-3 top-3 z-20 backdrop-blur-md ${menuOpen ? 'card-action-active' : ''}`}
          aria-label="گزینه‌های بازی"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
        <div className="absolute right-3 top-3 z-10 flex gap-2">
          <span className="badge badge-platform">{game.platform}</span>
          <span className={`badge ${game.active ? 'badge-active' : 'badge-inactive'}`}><span className={`h-1.5 w-1.5 rounded-full ${game.active ? 'bg-emerald-300' : 'bg-slate-400'}`} />{game.active ? 'فعال' : 'غیرفعال'}</span>
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 left-3 flex items-end justify-between">
          <h3 className="text-lg font-extrabold text-white drop-shadow-lg" dir="ltr">{game.title}</h3>
          {game.pinned && <span className="badge bg-amber-400 text-amber-950">PIN</span>}
        </div>
      </div>
      <div className="px-4 py-3.5">
        <div className="mb-3 flex items-center justify-between rounded-xl border px-3 py-2.5" style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)' }}>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>تعداد اکانت‌ها</span>
          <span className="text-sm font-extrabold" style={{ color: 'var(--text-primary)' }}>{game.account_count}</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={(event) => { stop(event); onEdit(game); }} className="card-action-button" aria-label="ویرایش بازی"><Pencil className="h-4 w-4" /></button>
          <button onClick={() => onOpen(game)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 py-2.5 text-xs font-bold text-white transition hover:brightness-110">اکانت‌ها <ArrowUpLeft className="h-4 w-4" /></button>
        </div>
      </div>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={onCloseMenu} onContextMenu={(e) => { e.preventDefault(); onCloseMenu(); }} />
          <div className="card-dropdown animate-menuIn" onClick={(event) => event.stopPropagation()}>
            <button onClick={(event) => { event.stopPropagation(); onEdit(game); onCloseMenu(); }} className="game-menu-item"><Pencil className="h-4 w-4" />ویرایش بازی</button>
            <button onClick={(event) => { event.stopPropagation(); onToggleActive(game); onCloseMenu(); }} className="game-menu-item"><Power className="h-4 w-4" />{game.active ? 'غیرفعال کردن بازی' : 'فعال کردن بازی'}</button>
            <button onClick={(event) => { event.stopPropagation(); onTogglePinned(game); onCloseMenu(); }} className="game-menu-item"><Pin className="h-4 w-4" />{game.pinned ? 'حذف از PIN' : 'افزودن به PIN'}</button>
            <button onClick={(event) => { event.stopPropagation(); onDelete(game); onCloseMenu(); }} className="game-menu-item game-menu-danger"><Trash2 className="h-4 w-4" />حذف بازی</button>
          </div>
        </>
      )}
    </article>
  );
}
