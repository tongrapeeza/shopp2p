import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  FilePlus2,
  Grid2X2,
  HelpCircle,
  Menu,
  MessageSquareText,
  PackageSearch,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Video,
  X,
} from 'lucide-react';
import Logo from './Logo';
import LanguageSwitch from './LanguageSwitch';
import FontSizeSwitch from './FontSizeSwitch';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';

export default function Header() {
  const { openRfq, basketCount, addToBasket, showToast } = useApp();
  const { lang, tx } = useI18n();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const primaryNav = [
    { label: tx('All Categories', 'ทุกหมวดหมู่'), to: '/categories', icon: Grid2X2 },
    { label: 'Sourcing 3.0', to: '/suppliers', icon: Sparkles },
    { label: tx('Secured Trading Service', 'บริการซื้อขายปลอดภัย'), to: '/trade-desk#risk', icon: ShieldCheck },
    { label: tx('Video Channel', 'ช่องวิดีโอ'), to: '/suppliers#platforms', icon: Video },
    { label: tx('Top-ranking Products', 'สินค้ายอดนิยม'), to: '/#trending', icon: TrendingUp },
  ];

  const exploreLinks = [
    { label: tx('Home', 'หน้าแรก'), to: '/', icon: Sparkles },
    { label: tx('Buyer Leads (live report)', 'ประกาศซื้อ (รายงานสด)'), to: '/buyer-leads', icon: TrendingUp },
    { label: tx('Supplier Discovery', 'ค้นหาซัพพลายเออร์'), to: '/suppliers', icon: PackageSearch },
    { label: tx('Trade Desk & Calculator', 'Trade Desk และเครื่องคำนวณ'), to: '/trade-desk', icon: ShieldCheck },
  ];

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  useEffect(() => {
    // Close the drawer whenever the language changes.
    setDrawerOpen(false);
  }, [lang]);

  const handleInquiry = () => {
    addToBasket();
    showToast(
      lang === 'th'
        ? `ตะกร้าใบเสนอราคา: ${basketCount + 1} รายการ (บันทึกในอุปกรณ์นี้)`
        : `Inquiry basket: ${basketCount + 1} item${basketCount === 0 ? '' : 's'}. Saved on this device.`,
    );
  };

  return (
    <header className="site-header">
      <div className="header-main">
        <div className="container header-main__inner">
          <Logo />

          <div className="header-actions">
            <button type="button" className="head-action head-action--rfq" onClick={() => openRfq()}>
              <FilePlus2 size={17} />
              <span>{tx('Post My RFQ', 'สร้างคำขอซื้อ (RFQ)')}</span>
            </button>
            <Link to="/buyer-leads" className="head-action">
              <span className="head-action__icon">
                <MessageSquareText size={17} />
                <i>2</i>
              </span>
              <span>{tx('Messages', 'ข้อความ')}</span>
            </Link>
            <button type="button" className="head-action" onClick={handleInquiry}>
              <span className="head-action__icon">
                <PackageSearch size={17} />
                <i>{basketCount}</i>
              </span>
              <span>{tx('Inquiry Basket', 'ใบเสนอราคา')}</span>
            </button>
            <button
              type="button"
              className="head-action head-action--signin"
              onClick={() =>
                showToast(
                  tx(
                    'Demo mode: browsing is open to everyone. Sign-in is not required for buyer leads.',
                    'โหมดเดโม: เปิดให้เข้าชมได้ทุกคน ไม่ต้องเข้าสู่ระบบเพื่อดูประกาศซื้อ',
                  ),
                )
              }
            >
              {tx('Sign In', 'เข้าสู่ระบบ')}
            </button>
            <div className="pref-controls">
              <LanguageSwitch />
              <FontSizeSwitch />
            </div>
          </div>

          <div className="header-mobile-tools">
            <div className="pref-controls pref-controls--compact">
              <LanguageSwitch compact />
              <FontSizeSwitch compact />
            </div>
            <button
              type="button"
              className="mobile-menu-btn"
              aria-label={tx('Open menu', 'เปิดเมนู')}
              onClick={() => setDrawerOpen(true)}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </div>

      <div className="header-sub">
        <div className="container header-sub__inner">
          <nav className="header-sub__nav" aria-label={tx('Primary', 'เมนูหลัก')}>
            {primaryNav.map((item) => (
              <Link key={item.to + item.label} to={item.to} className="sub-link">
                <item.icon size={14} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <nav className="header-sub__nav header-sub__nav--right" aria-label={tx('Secondary', 'เมนูรอง')}>
            <NavLink to="/buyer-leads" className={({ isActive }) => `sub-link sub-link--hot ${isActive ? 'is-active' : ''}`}>
              {tx('Buyer Leads', 'ประกาศซื้อ')}
              <em>LIVE</em>
            </NavLink>
            <NavLink to="/suppliers" className={({ isActive }) => `sub-link ${isActive ? 'is-active' : ''}`}>
              {tx('Suppliers', 'ซัพพลายเออร์')}
            </NavLink>
            <NavLink to="/trade-desk" className={({ isActive }) => `sub-link ${isActive ? 'is-active' : ''}`}>
              Trade Desk
            </NavLink>
            <Link to="/trade-desk#documents" className="sub-link">
              {tx('Help', 'ช่วยเหลือ')}
            </Link>
          </nav>
        </div>
      </div>

      {drawerOpen && (
        <div className="mobile-drawer-backdrop" onMouseDown={() => setDrawerOpen(false)}>
          <aside
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={tx('Site menu', 'เมนูเว็บไซต์')}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer__head">
              <Logo compact />
              <button type="button" className="icon-btn" aria-label={tx('Close menu', 'ปิดเมนู')} onClick={() => setDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="mobile-drawer__prefs">
              <div className="mobile-drawer__pref">
                <span>{tx('Language', 'ภาษา')}</span>
                <LanguageSwitch />
              </div>
              <div className="mobile-drawer__pref">
                <span>{tx('Text size', 'ขนาดตัวอักษร')}</span>
                <FontSizeSwitch />
              </div>
            </div>

            <button type="button" className="btn btn--primary btn--block" onClick={() => { setDrawerOpen(false); openRfq(); }}>
              <FilePlus2 size={17} /> {tx('Post My RFQ', 'สร้างคำขอซื้อ (RFQ)')}
            </button>
            <div className="mobile-drawer__section">{tx('Explore', 'สำรวจ')}</div>
            {exploreLinks.map((item) => (
              <Link key={item.to} to={item.to} className="mobile-drawer__link">
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <div className="mobile-drawer__section">{tx('Sourcing', 'การจัดหา')}</div>
            {primaryNav.map((item) => (
              <Link key={item.to + item.label} to={item.to} className="mobile-drawer__link">
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <div className="mobile-drawer__note">
              <HelpCircle size={16} />
              {tx(
                'Demo site. Buyer leads link to their original public listings.',
                'เว็บเดโม: ประกาศซื้อทุกแถวลิงก์ไปยังต้นฉบับสาธารณะ',
              )}
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
