import { GameCategory } from '@/data/games';
import { ChevronRight, Gamepad2, PanelRightClose, PanelRightOpen, ShoppingBag, Settings, Ticket, X } from 'lucide-react';

interface SidebarProps {
  activeSection: GameCategory;
  onSelectSection: (section: GameCategory) => void;
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

const navItems = [
  { id: 'all' as GameCategory, label: 'بازی‌ها', icon: <Gamepad2 className="h-5 w-5" /> },
  { id: 'orders' as GameCategory, label: 'سفارش‌ها', icon: <ShoppingBag className="h-5 w-5" /> },
  { id: 'settings' as GameCategory, label: 'تنظیمات', icon: <Settings className="h-5 w-5" /> },
  { id: 'tickets' as GameCategory, label: 'تیکتینگ', icon: <Ticket className="h-5 w-5" /> },
];

export default function Sidebar({ activeSection, onSelectSection, open, onClose, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 backdrop-blur-sm lg:hidden" style={{ background: 'var(--overlay-bg)' }} onClick={onClose} aria-hidden />}
      <aside
        className={`fixed inset-y-0 right-0 z-40 flex flex-col border-l backdrop-blur-xl transition-all duration-300 lg:static lg:translate-x-0 ${open ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'} ${collapsed ? 'lg:w-20' : 'w-72 lg:w-72'}`}
        style={{ borderColor: 'var(--border-color)', background: 'var(--sidebar-bg)' }}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className={`flex items-center gap-3 ${collapsed ? 'lg:hidden' : ''}`}>
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-azure-500 to-azure-700 shadow-glow">
              <Gamepad2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold" style={{ color: 'var(--text-primary)' }}>گیم‌پنل</h1>
              <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>مدیریت فروشگاه بازی</p>
            </div>
          </div>
          {collapsed && (
            <div className="hidden lg:block">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-azure-500 to-azure-700 shadow-glow">
                <Gamepad2 className="h-6 w-6 text-white" />
              </div>
            </div>
          )}
          <button onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-lg transition lg:hidden" style={{ color: 'var(--text-secondary)' }} aria-label="بستن منو"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 px-3 py-2">
          <p className={`px-3 pb-3 pt-3 text-[11px] font-semibold uppercase tracking-wider ${collapsed ? 'lg:hidden' : ''}`} style={{ color: 'var(--text-faint)' }}>منوی اصلی</p>
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => { onSelectSection(item.id); onClose(); }}
                  className={`nav-link w-full ${activeSection === item.id ? 'nav-link-active' : ''} ${collapsed ? 'lg:justify-center lg:px-0' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className={`flex-1 text-right ${collapsed ? 'lg:hidden' : ''}`}>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className={`m-3 rounded-2xl border p-4 ${collapsed ? 'lg:hidden' : ''}`} style={{ borderColor: 'var(--border-color)', background: 'var(--field-bg)' }}>
          <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>نسخه ۲.۰</p>
          <p className="mt-1 text-xs leading-5" style={{ color: 'var(--text-muted)' }}>تمام بخش‌های پنل فعال و آماده استفاده هستند.</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full" style={{ background: 'var(--ink-700)' }}><div className="h-full w-full rounded-full bg-accent-cyan" /></div>
          <p className="mt-2 text-[10px]" style={{ color: 'var(--text-muted)' }}>پیشرفت توسعه ۱۰۰٪</p>
        </div>

        <button
          onClick={onToggleCollapse}
          className="hidden items-center gap-2 border-t px-5 py-3 text-xs font-semibold transition lg:flex"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
          aria-label={collapsed ? 'باز کردن منو' : 'بستن منو'}
        >
          {collapsed ? <PanelRightOpen className="h-5 w-5" /> : <><PanelRightClose className="h-5 w-5" /><span>جمع کردن منو</span></>}
        </button>
      </aside>
    </>
  );
}
