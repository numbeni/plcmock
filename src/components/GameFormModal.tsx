import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Game, GamePlatform, platforms } from '@/data/games';

interface GameFormModalProps {
  game: Game | null;
  onClose: () => void;
  onSave: (data: { title: string; cover: string; platform: GamePlatform; active: boolean; pinned: boolean; account_count: number }) => Promise<void>;
}

export default function GameFormModal({ game, onClose, onSave }: GameFormModalProps) {
  const [title, setTitle] = useState('');
  const [cover, setCover] = useState('');
  const [platform, setPlatform] = useState<GamePlatform>('PS5');
  const [active, setActive] = useState(true);
  const [pinned, setPinned] = useState(false);
  const [accountCount, setAccountCount] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (game) {
      setTitle(game.title);
      setCover(game.cover);
      setPlatform(game.platform);
      setActive(game.active);
      setPinned(game.pinned);
      setAccountCount(game.account_count);
    }
  }, [game]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) { setError('عنوان بازی الزامی است'); return; }
    setSaving(true);
    setError(null);
    try {
      await onSave({ title: title.trim(), cover: cover.trim(), platform, active, pinned, account_count: accountCount });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'خطا در ذخیره بازی');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md" style={{ background: 'var(--overlay-bg)' }} onClick={onClose}>
      <div className="panel w-full max-w-lg p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>{game ? 'ویرایش بازی' : 'افزودن بازی جدید'}</h2>
          <button onClick={onClose} className="icon-button" aria-label="بستن"><X className="h-5 w-5" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>عنوان بازی</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="مثال: EA Sports FC 25" className="field w-full" dir="ltr" />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>آدرس کاور (URL)</label>
            <input value={cover} onChange={(e) => setCover(e.target.value)} placeholder="https://..." className="field w-full" dir="ltr" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>پلتفرم</label>
              <select value={platform} onChange={(e) => setPlatform(e.target.value as GamePlatform)} className="field w-full">
                {platforms.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>تعداد اکانت‌ها</label>
              <input type="number" min={0} value={accountCount} onChange={(e) => setAccountCount(Math.max(0, Number(e.target.value)))} className="field w-full" dir="ltr" />
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-azure-500" />
              فعال
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="h-4 w-4 accent-amber-400" />
              پین کردن
            </label>
          </div>
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-xs text-rose-400">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="rounded-xl border px-5 py-2.5 text-sm font-bold transition" style={{ borderColor: 'var(--field-border)', background: 'var(--field-bg)', color: 'var(--text-secondary)' }}>انصراف</button>
            <button type="submit" disabled={saving} className="rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-6 py-2.5 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50">{saving ? 'در حال ذخیره...' : 'ذخیره'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
