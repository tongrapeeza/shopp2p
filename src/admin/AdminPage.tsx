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
  UserRound,
  UsersRound,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import DashboardPanel from './DashboardPanel';
import CategoryManager from './CategoryManager';
import ProductManager from './ProductManager';
import LeadManager from './LeadManager';
import SettingsPanel from './SettingsPanel';
import MembersPanel from './MembersPanel';
import DataPanel from './DataPanel';
import { MEMBER_ROLE_OPTIONS, ROLE_TABS } from './types';

type AdminTab = 'dashboard' | 'categories' | 'products' | 'leads' | 'settings' | 'members' | 'data';

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard; desc: string }[] = [
  { id: 'dashboard', label: 'แดชบอร์ด', icon: LayoutDashboard, desc: 'ภาพรวมข้อมูลเว็บและกิจกรรมล่าสุด' },
  { id: 'categories', label: 'หมวดหมู่และหมวดย่อย', icon: FolderTree, desc: 'เพิ่ม แก้ไข จัดลำดับ และแบ่งหมวดย่อยได้ไม่จำกัด' },
  { id: 'products', label: 'สินค้าในแคตตาล็อก', icon: PackageSearch, desc: 'จัดการสินค้า ผูกหมวดหมู่ และเลือกสินค้าแนะนำหน้าแรก' },
  { id: 'leads', label: 'ประกาศซื้อ & Pipeline', icon: ClipboardList, desc: 'ติดตามสถานะการติดต่อและซ่อน/แสดงประกาศบนหน้าเว็บ' },
  { id: 'settings', label: 'ตั้งค่าเว็บไซต์', icon: Settings, desc: 'ค่าเริ่มต้นภาษา ตัวอักษร ประกาศ และการแสดงผลหน้าแรก' },
  { id: 'members', label: 'สมาชิกและสิทธิ์', icon: UsersRound, desc: 'เพิ่มบัญชีสมาชิก กำหนดบทบาท เปิด/ระงับการใช้งาน และเปลี่ยนรหัสผ่าน' },
  { id: 'data', label: 'สำรอง & นำเข้าข้อมูล', icon: DatabaseBackup, desc: 'ส่งออก ZIP/JSON นำเข้า และรีเซ็ตข้อมูลหลังบ้าน' },
];

const roleLabel = (role: string) => MEMBER_ROLE_OPTIONS.find((r) => r.value === role)?.labelTh || role;

export default function AdminPage() {
  const { currentMember, login, logout } = useAdminData();
  const { showToast } = useApp();
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<AdminTab>('dashboard');

  const allowedTabs = useMemo(() => {
    const allowed = currentMember ? ROLE_TABS[currentMember.role] : ['dashboard'];
    return TABS.filter((t) => allowed.includes(t.id));
  }, [currentMember]);

  const activeTab = useMemo(
    () => allowedTabs.find((t) => t.id === tab) || allowedTabs[0] || TABS[0],
    [allowedTabs, tab],
  );

  const loginSubmit = (e: FormEvent) => {
    e.preventDefault();
    const result = login(username, pass);
    if (result.ok) {
      setError('');
      setPass('');
      setUsername('');
      setTab('dashboard');
    } else {
      setError(result.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
    }
  };

  const handleLogout = () => {
    logout();
    setTab('dashboard');
    setError('');
  };

  const navigateTab = (next: string) => {
    if (allowedTabs.some((t) => t.id === next)) {
      setTab(next as AdminTab);
    } else {
      showToast('บทบาทของคุณไม่มีสิทธิ์เข้าถึงเมนูนี้');
    }
  };

  if (!currentMember) {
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
          <h1>เข้าสู่ระบบสมาชิกหลังบ้าน</h1>
          <p>จัดการหมวดหมู่ หมวดย่อย สินค้า ประกาศซื้อ และการตั้งค่าทั้งหมดของ ShopP2P ได้จากที่เดียว — สมาชิกแต่ละคนมีบัญชีและสิทธิ์ตามบทบาท</p>
          <form onSubmit={loginSubmit} className="admin-login__form">
            <label>
              <span>ชื่อผู้ใช้</span>
              <div className="admin-login__input">
                <UserRound size={17} />
                <input
                  name="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="เช่น admin"
                  autoFocus
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                />
              </div>
            </label>
            <label>
              <span>รหัสผ่าน</span>
              <div className="admin-login__input">
                <LockKeyhole size={17} />
                <input
                  name="password"
                  type="password"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  placeholder="กรอกรหัสผ่าน"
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
            <strong>บัญชีเริ่มต้นสำหรับเดโม:</strong> ชื่อผู้ใช้ <code>admin</code> · รหัสผ่าน <code>admin123</code>
            <br />
            เพิ่ม/แก้ไขสมาชิก กำหนดบทบาท (เจ้าของ / ผู้ดูแล / ผู้แก้ไขเนื้อหา / ผู้ชม) และเปลี่ยนรหัสผ่านได้ที่เมนู “สมาชิกและสิทธิ์”
            — ข้อมูลเก็บในเบราว์เซอร์นี้ (localStorage) และควรเชื่อมต่อฐานข้อมูลจริงก่อนใช้งานจริง
          </div>
          <Link to="/" className="admin-login__back">
            <ArrowUpRight size={15} /> กลับไปหน้าเว็บไซต์
          </Link>
        </div>
      </div>
    );
  }

  const initials = currentMember.name.trim().slice(0, 2).toUpperCase();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-sidebar__brand">
          <Logo compact light />
          <span>ADMIN</span>
        </div>
        <nav className="admin-sidebar__nav" aria-label="Admin navigation">
          <div className="admin-sidebar__label">จัดการเว็บไซต์</div>
          {allowedTabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`admin-nav-item ${activeTab.id === t.id ? 'is-active' : ''}`}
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
          <button type="button" className="admin-side-btn admin-side-btn--logout" onClick={handleLogout}>
            <LogOut size={17} /> ออกจากระบบ
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div>
            <span className="admin-topbar__eyebrow">หลังบ้านผู้ดูแล · {roleLabel(currentMember.role)}</span>
            <h1>{activeTab.label}</h1>
            <p>{activeTab.desc}</p>
          </div>
          <div className="admin-topbar__meta">
            <div className="admin-member-chip">
              <span className={`admin-member-avatar admin-member-avatar--${currentMember.role}`}>{initials}</span>
              <span className="admin-member-chip__text">
                <strong>{currentMember.name}</strong>
                <small>@{currentMember.username} · {roleLabel(currentMember.role)}</small>
              </span>
            </div>
            <div className="admin-topbar__right">
              <span className="admin-live-dot" /> บันทึกอัตโนมัติในเบราว์เซอร์
            </div>
          </div>
        </header>
        <main className="admin-content">
          {activeTab.id === 'dashboard' && <DashboardPanel onNavigate={navigateTab} />}
          {activeTab.id === 'categories' && <CategoryManager />}
          {activeTab.id === 'products' && <ProductManager />}
          {activeTab.id === 'leads' && <LeadManager />}
          {activeTab.id === 'settings' && <SettingsPanel />}
          {activeTab.id === 'members' && <MembersPanel />}
          {activeTab.id === 'data' && <DataPanel />}
        </main>
      </div>
    </div>
  );
}
