import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BadgeCheck,
  ExternalLink,
  Facebook,
  FilePlus2,
  Instagram,
  Linkedin,
  Mail,
  MessageCircle,
  ShieldCheck,
  Youtube,
} from 'lucide-react';
import Logo from './Logo';
import { useApp } from '../AppContext';

const marketplaces = [
  ['Alibaba', 'https://www.alibaba.com'],
  ['Global Sources', 'https://www.globalsources.com'],
  ['Made-in-China', 'https://www.made-in-china.com'],
  ['EC21', 'https://www.ec21.com'],
  ['TradeKey', 'https://www.tradekey.com'],
  ['go4WorldBusiness', 'https://www.go4worldbusiness.com'],
  ['Freshdi', 'https://freshdi.com'],
  ['IndiaMART', 'https://www.indiamart.com'],
  ['Europages', 'https://www.europages.com'],
  ['Kompass', 'https://www.kompass.com'],
];

const languages = ['English', 'ไทย', '中文', 'Español', 'Français', 'Deutsch', 'Tiếng Việt', 'العربية'];

const footProductLinks = [
  ['Manufacturing & Processing', '/#manufacturing'],
  ['Construction & Decoration', '/#construction'],
  ['Transportation', '/#transportation'],
  ['Consumer Electronics', '/#trending'],
  ['Agriculture & Food', '/buyer-leads?category=agriculture'],
  ['Packaging & Printing', '/buyer-leads?category=packaging'],
  ['Energy & Solar', '/buyer-leads?category=energy'],
  ['Machinery & Equipment', '/buyer-leads?category=machinery'],
];

export default function Footer({ compact = false }: { compact?: boolean }) {
  const { openRfq } = useApp();

  if (compact) {
    return (
      <footer className="site-footer site-footer--compact">
        <div className="container footer-compact__inner">
          <Logo compact />
          <nav className="footer-compact__nav" aria-label="Footer">
            <Link to="/buyer-leads">Buyer Leads</Link>
            <Link to="/suppliers">Suppliers</Link>
            <Link to="/trade-desk">Trade Desk</Link>
            <button type="button" onClick={() => openRfq()}>
              Post an RFQ
            </button>
          </nav>
          <p className="footer-legal">
            © 2026 ShopP2P Global Trade. Independent demo sourcing desk — not affiliated with any marketplace named.
            Lead data is linked to its original public source and must be re-verified before outreach or payment.
          </p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-col--brand">
            <Logo />
            <p>
              We help importers and exporters find each other, verify the opportunity and close cross-border orders
              with confidence.
            </p>
            <div className="footer-badges">
              <span>
                <BadgeCheck size={15} /> Source-linked leads
              </span>
              <span>
                <ShieldCheck size={15} /> No invented contacts
              </span>
            </div>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => openRfq()}>
              <FilePlus2 size={15} /> Post your sourcing request
            </button>
          </div>

          <div className="footer-col">
            <h3>Discover Products & Suppliers</h3>
            <ul>
              {footProductLinks.map(([label, to]) => (
                <li key={label}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
              <li>
                <Link to="/buyer-leads">Live buyer RFQs</Link>
              </li>
              <li>
                <Link to="/suppliers#workflow">Supplier verification workflow</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Marketplaces we monitor</h3>
            <ul className="footer-links-2col">
              {marketplaces.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noreferrer">
                    {name} <ExternalLink size={11} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3>Trade Desk</h3>
            <ul>
              <li>
                <Link to="/trade-desk#calculator">Landed-cost calculator</Link>
              </li>
              <li>
                <Link to="/trade-desk#outreach">Outreach email templates</Link>
              </li>
              <li>
                <Link to="/trade-desk#negotiation">Negotiation plan</Link>
              </li>
              <li>
                <Link to="/trade-desk#documents">Trade documents checklist</Link>
              </li>
              <li>
                <Link to="/buyer-leads#access">Membership & cost notes</Link>
              </li>
              <li>
                <Link to="/buyer-leads#methodology">Verification methodology</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>Language options</h3>
            <div className="footer-langs">
              {languages.map((lang) => (
                <span key={lang} className={lang === 'English' ? 'is-active' : ''}>
                  {lang}
                </span>
              ))}
            </div>
            <div className="footer-trust">
              <span>
                <BadgeCheck size={16} /> Leads checked 30 Dec 2026
              </span>
              <span>
                <ShieldCheck size={16} /> Platform status shown, not hidden
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom__left">
            <span className="footer-pill">Web App</span>
            <span className="footer-pill">Free buyer-lead browsing</span>
            <span className="footer-pill">No paid lead list sold here</span>
          </div>
          <div className="footer-bottom__center">
            <span className="online-dot" /> Sourcing desk online
          </div>
          <div className="footer-social" aria-label="Social links">
            <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <Linkedin size={16} />
            </a>
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
              <Facebook size={16} />
            </a>
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
              <Instagram size={16} />
            </a>
            <a href="https://www.youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
              <Youtube size={16} />
            </a>
            <a href="https://wa.me/" target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <MessageCircle size={16} />
            </a>
            <a href="mailto:trade@example.com" aria-label="Email">
              <Mail size={16} />
            </a>
          </div>
        </div>

        <p className="footer-legal">
          © 2026 ShopP2P Global Trade. ShopP2P is an independent sourcing &amp; trade-facilitation demo and is not
          affiliated with, sponsored by or endorsed by Made-in-China.com, Alibaba, Freshdi, go4WorldBusiness or any
          other marketplace named. All trademarks remain the property of their owners. Buyer-lead information is
          reproduced from publicly accessible listing pages as at 30 December 2026 and linked to its source; platform
          badges are not a guarantee of payment or performance. Always complete KYC, sanctions and bank-account
          verification before contracting or paying. <Link to="/buyer-leads#access">Access &amp; fees</Link> ·{' '}
          <Link to="/buyer-leads#methodology">Methodology</Link> ·{' '}
          <a href="https://www.go4worldbusiness.com/pricing" target="_blank" rel="noreferrer">
            Source membership pricing <ArrowUpRight size={11} />
          </a>{' '}
          ·{' '}
          <a href={`${import.meta.env.BASE_URL}asset-credits.json`} target="_blank" rel="noreferrer">
            Photo credits
          </a>
        </p>
      </div>
    </footer>
  );
}
