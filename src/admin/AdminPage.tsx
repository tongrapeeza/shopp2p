import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ClipboardList,
  DatabaseBackup,
  FolderTree,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  PackageSearch,
  Settings,
  ShieldCheck,
  Store,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAdminData } from './AdminDataContext';
import DashboardPanel from './DashboardPanel';
import CategoryManager from './CategoryManager';
import ProductManager from './ProductManager';
import LeadManager from './LeadManager';
import SettingsPanel from './SettingsPanel';
import DataPanel from './DataPanel';

type AdminTab = 'dashboard' | 'categories' | 'products' | 'leads' | 'settings' | 'data';

const AUTH_KEY = 'shopp2p_admin_auth';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard; desc: string }[] = [
  { id: 'dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard, desc: 'ภาพรวมข้อมูลเว็บและกิจกรรมล่าสุด' },
  { id: 'categories', label: 'หมวดหมู่และหมวดย่อย', icon: FolderTree, desc: 'เพิ่ม แก้ไข จัดลำดับ และแบ่งหมวดย่อยได้ไม่จำกัด' },
  { id: 'products', label: 'สินค้าในแคตตาล็อก', icon: PackageSearch, desc: 'จัดการสินค้า ผูกหมวดหมู่ และเลือกสินค้าแนะนำหน้าแรก' },
  { id: 'leads', label: 'ประกาศซื้อ & Pipeline', icon: ClipboardList, desc: 'ติดตามสถานะการติดต่อและซ่อน/แสดงประกาศบนหน้าเว็บ' },
  { id: 'settings', label: 'ตั้งค่าเว็บไซต์', icon: Settings, desc: 'ค่าเริ่มต้นภาษา ตัวอักษร ประกาศ และการแสดงผลหน้าแรก' },
  { id: 'data', label: 'สำรอง & นำเข้าข้อมูล', icon: DatabaseBackup, desc: 'ส่งออก นำเข้า และรีเซ็ตข้อมูลหลังบ้าน' },
];

export default function AdminPage() {
  const { data } = useAdminData();
  const [authed, setAuthed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<AdminTab>('dashboard');

  const activeTab = useMemo(() => TABS.find((t) => t.id === tab) || TABS[0], [tab]);

  const login = (e: FormEvent) => {
    e.preventDefault();
    if (pass === data.adminPasscode) {
      setAuthed(true);
      setError('');
      setPass('');
      try {
        sessionStorage.setItem(AUTH_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setError('รหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง');
    }
  };

  const logout = () => {
    setAuthed(false);
    try {
      sessionStorage.removeItem(AUTH_KEY);
    } catch {
      // ignore
    }
  };

  if (!authed) {
    return (
      <div className="admin-login">
        <div className="admin-login__bg" aria-hidden="true" />
        <div className="admin-login__card">
          <div className="admin-login__brand">
            <Logo light />
            <span className="admin-login__badge">
              <ShieldCheck size={14} /> ADMIN CONSOLE
            </span>
          </div>
          <h1>เข้าสู่ระบบผู้ดูแลเว็บไซต์</h1>
          <p>จัดการหมวดหมู่ หมวดย่อย สินค้า ประกาศซื้อ และการตั้งค่าทั้งหมดของ ShopP2P ได้จากที่เดียว</p>
          <form onSubmit={login} className="admin-login__form">
            <label>
              <span>รหัสผ่านผู้ดูแล</span>
              <div className="admin-login__input">
                <LockKeyhole size={17} />
                <input
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="กรอกรหัสผ่าน"
                  autoFocus
                  autoComplete="current-password"
                />
              </div>
            </label>
            {error && <div className="admin-login__error">{error}</div>}
            <button type="submit" className="btn btn--primary btn--lg btn--block">
              <ShieldCheck size={17} /> เข้าสู่ระบบหลังบ้าน
            </button>
          </form>
          <div className="admin-login__hint">
            <strong>รหัสเริ่มต้นสำหรับเดโม:</strong> <code>admin123</code>
            <br />
            เปลี่ยนรหัสได้ที่เมนู “ตั้งค่าเว็บไซต์” — ข้อมูลหลังบ้านเก็บในเบราว์เซอร์นี้ (localStorage)
            และควรเชื่อมต่อฐานข้อมูลจริงก่อนใช้งานจริง
          </div>
          <Link to="/" className="admin-login__back">
            <ArrowUpRight size={15} /> กลับไปหน้าเว็บไซต์
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Logo compact light />
          <span>ADMIN</span>
        </div>
        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          <div className="admin-sidebar__label">จัดการเว็บไซต์</div>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-nav-item ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <t.icon size={18} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>
        <div className="admin-sidebar__bottom">
          <Link to="/" className="admin-side-btn">
            <Store size={17} /> ดูหน้าเว็บไซต์
          </Link>
          <button type="button" className="admin-side-btn admin-side-btn--logout" onClick={logout}>
            <LogOut size={17} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar__eyebrow">หลังบ้านผู้ดูแล · ShopP2P</span>
            <h1>{activeTab.label}</h1>
            <p>{activeTab.desc}</p>
          </div>
          <div className="admin-topbar__right">
            <span className="admin-live-dot" /> บันทึกอัตโนมัติในเบราว์เซอร์
          </div>
        </header>
        <main className="admin-content">
          {tab === 'dashboard' && <DashboardPanel onNavigate={(next) => setTab(next as AdminTab)} />}
          {tab === 'categories' && <CategoryManager />}
          {tab === 'products' && <ProductManager />}
          {tab === 'leads' && <LeadManager />}
          {tab === 'settings' && <SettingsPanel />}
          {tab === 'data' && <DataPanel />}
        </main>
      </div>
    </div>
  );
}
