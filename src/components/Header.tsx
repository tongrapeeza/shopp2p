import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  ChevronDown,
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
import { useApp } from '../AppContext';

const primaryNav = [
  { label: 'All Categories', to: '/#trending', icon: Grid2X2 },
  { label: 'Sourcing 3.0', to: '/suppliers', icon: Sparkles },
  { label: 'Secured Trading Service', to: '/trade-desk#risk', icon: ShieldCheck },
  { label: 'Video Channel', to: '/suppliers#platforms', icon: Video },
  { label: 'Top-ranking Products', to: '/#trending', icon: TrendingUp },
];

export default function Header() {
  const { openRfq, basketCount, addToBasket, showToast } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  const handleInquiry = () => {
    addToBasket();
    showToast(`Inquiry basket: ${basketCount + 1} item${basketCount === 0 ? '' : 's'}. Saved on this device.`);
  };

  return (
    <header className="site-header">
      <div className="header-main">
        <div className="container header-main__inner">
          <Logo />

          <div className="header-actions">
            <button type="button" className="head-action head-action--rfq" onClick={() => openRfq()}>
              <FilePlus2 size={17} />
              <span>Post My RFQ</span>
            </button>
            <Link to="/buyer-leads" className="head-action">
              <span className="head-action__icon">
                <MessageSquareText size={17} />
                <i>2</i>
              </span>
              <span>Messages</span>
            </Link>
            <button type="button" className="head-action" onClick={handleInquiry}>
              <span className="head-action__icon">
                <PackageSearch size={17} />
                <i>{basketCount}</i>
              </span>
              <span>Inquiry Basket</span>
            </button>
            <button
              type="button"
              className="head-action head-action--signin"
              onClick={() =>
                showToast('Demo mode: browsing is open to everyone. Sign-in is not required for buyer leads.')
              }
            >
              Sign In
            </button>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Open menu"
            onClick={() => setDrawerOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>
      </div>

      <div className="header-sub">
        <div className="container header-sub__inner">
          <nav className="header-sub__nav" aria-label="Primary">
            {primaryNav.map((item) => (
              <Link key={item.label} to={item.to} className="sub-link">
                <item.icon size={14} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
          <nav className="header-sub__nav header-sub__nav--right" aria-label="Secondary">
            <NavLink to="/buyer-leads" className={({ isActive }) => `sub-link sub-link--hot ${isActive ? 'is-active' : ''}`}>
              Buyer Leads
              <em>LIVE</em>
            </NavLink>
            <NavLink to="/suppliers" className={({ isActive }) => `sub-link ${isActive ? 'is-active' : ''}`}>
              Suppliers
            </NavLink>
            <NavLink to="/trade-desk" className={({ isActive }) => `sub-link ${isActive ? 'is-active' : ''}`}>
              Trade Desk
            </NavLink>
            <Link to="/trade-desk#documents" className="sub-link">
              Help
            </Link>
            <button
              type="button"
              className="sub-link sub-link--lang"
              onClick={() => showToast('Language demo: interface content is available in English and Thai.')}
            >
              English <ChevronDown size={13} />
            </button>
          </nav>
        </div>
      </div>

      {drawerOpen && (
        <div className="mobile-drawer-backdrop" onMouseDown={() => setDrawerOpen(false)}>
          <aside
            className="mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer__head">
              <Logo compact />
              <button type="button" className="icon-btn" aria-label="Close menu" onClick={() => setDrawerOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <button type="button" className="btn btn--primary btn--block" onClick={() => { setDrawerOpen(false); openRfq(); }}>
              <FilePlus2 size={17} /> Post My RFQ
            </button>
            <div className="mobile-drawer__section">Explore</div>
            {[
              { label: 'Home', to: '/', icon: Sparkles },
              { label: 'Buyer Leads (live report)', to: '/buyer-leads', icon: TrendingUp },
              { label: 'Supplier Discovery', to: '/suppliers', icon: PackageSearch },
              { label: 'Trade Desk & Calculator', to: '/trade-desk', icon: ShieldCheck },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="mobile-drawer__link">
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <div className="mobile-drawer__section">Sourcing</div>
            {primaryNav.map((item) => (
              <Link key={item.label} to={item.to} className="mobile-drawer__link">
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <div className="mobile-drawer__note">
              <HelpCircle size={16} />
              Demo site. Buyer leads link to their original public listings.
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
