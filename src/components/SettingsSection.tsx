import { useEffect, useState } from 'react';
import { Store, Save, User, Phone } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface ShopSettings {
  shop_name: string;
  owner_name: string;
  owner_phone: string;
  support_phone: string;
  default_platform: string;
  currency: string;
}

const DEFAULT_SETTINGS: ShopSettings = {
  shop_name: 'گیم‌پنل',
  owner_name: 'رضا احمدی',
  owner_phone: '',
  support_phone: '',
  default_platform: 'PS5',
  currency: 'تومان',
};

export default function SettingsSection() {
  const [settings, setSettings] = useState<ShopSettings>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadSettings(); }, []);

  async function loadSettings() {
    setLoading(true);
    const { data } = await supabase.from('settings').select('*').limit(1).maybeSingle();
    if (data) {
      setSettings({ ...DEFAULT_SETTINGS, ...data });
    }
    setLoading(false);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    const { data: existing } = await supabase.from('settings').select('id').limit(1).maybeSingle();
    if (existing) {
      await supabase.from('settings').update(settings).eq('id', existing.id);
    } else {
      await supabase.from('settings').insert(settings);
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return <div className="panel flex items-center justify-center py-20"><p className="text-sm" style={{ color: 'var(--text-muted)' }}>در حال بارگذاری...</p></div>;
  }

  return (
    <div>
      <div className="mb-7">
        <p className="mb-2 text-sm" style={{ color: 'var(--text-muted)' }}>خانه / تنظیمات</p>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl" style={{ color: 'var(--text-primary)' }}>تنظیمات</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>تنظیمات فروشگاه و سیستم را مدیریت کنید.</p>
      </div>

      <form onSubmit={handleSave} className="mx-auto max-w-2xl space-y-6">
        <section className="panel p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--stat-icon-bg)' }}><Store className="h-5 w-5" style={{ color: 'var(--azure-300)' }} /></div>
            <div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>اطلاعات فروشگاه</h3><p className="text-xs" style={{ color: 'var(--text-muted)' }}>نام و مشخصات فروشگاه بازی</p></div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>نام فروشگاه</label>
              <input value={settings.shop_name} onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })} className="field w-full" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>پلتفرم پیش‌فرض</label>
                <select value={settings.default_platform} onChange={(e) => setSettings({ ...settings, default_platform: e.target.value })} className="field w-full">
                  <option value="PS4">PS4</option>
                  <option value="PS5">PS5</option>
                  <option value="PS4 + PS5">PS4 + PS5</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>واحد پول</label>
                <input value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} className="field w-full" />
              </div>
            </div>
          </div>
        </section>

        <section className="panel p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--stat-icon-bg)' }}><User className="h-5 w-5" style={{ color: 'var(--azure-300)' }} /></div>
            <div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>اطلاعات مدیر</h3><p className="text-xs" style={{ color: 'var(--text-muted)' }}>نام و راه ارتباطی مدیر سیستم</p></div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>نام مدیر</label>
              <input value={settings.owner_name} onChange={(e) => setSettings({ ...settings, owner_name: e.target.value })} className="field w-full" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>شماره تماس مدیر</label>
              <input value={settings.owner_phone} onChange={(e) => setSettings({ ...settings, owner_phone: e.target.value })} className="field w-full" dir="ltr" />
            </div>
          </div>
        </section>

        <section className="panel p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'var(--stat-icon-bg)' }}><Phone className="h-5 w-5" style={{ color: 'var(--azure-300)' }} /></div>
            <div><h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>پشتیبانی</h3><p className="text-xs" style={{ color: 'var(--text-muted)' }}>راه ارتباطی پشتیبانی مشتریان</p></div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>شماره پشتیبانی</label>
            <input value={settings.support_phone} onChange={(e) => setSettings({ ...settings, support_phone: e.target.value })} className="field w-full" dir="ltr" />
          </div>
        </section>

        <div className="flex items-center justify-end gap-4">
          {saved && <p className="text-sm font-semibold text-emerald-400">تنظیمات ذخیره شد</p>}
          <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-azure-600 to-sky-400 px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50"><Save className="h-4 w-4" />{saving ? 'در حال ذخیره...' : 'ذخیره تنظیمات'}</button>
        </div>
      </form>
    </div>
  );
}
