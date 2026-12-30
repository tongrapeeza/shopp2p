import { Link } from 'react-router-dom';
import {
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
import { useI18n } from '../i18n';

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

export default function Footer({ compact = false }: { compact?: boolean }) {
  const { openRfq } = useApp();
  const { lang, tx } = useI18n();

  const productLinks: [string, string][] = [
    [tx('All categories & subcategories', 'หมวดหมู่และหมวดย่อยทั้งหมด'), '/categories'],
    [tx('Manufacturing & Processing', 'การผลิตและเครื่องจักร'), '/#manufacturing'],
    [tx('Construction & Decoration', 'ก่อสร้างและตกแต่ง'), '/#construction'],
    [tx('Transportation', 'ยานพาหนะและขนส่ง'), '/#transportation'],
    [tx('Consumer Electronics', 'เครื่องใช้อิเล็กทรอนิกส์'), '/#trending'],
    [tx('Agriculture & Food', 'เกษตรและอาหาร'), '/buyer-leads?category=agriculture'],
    [tx('Packaging & Printing', 'บรรจุภัณฑ์และการพิมพ์'), '/buyer-leads?category=packaging'],
    [tx('Energy & Solar', 'พลังงานและโซลาร์'), '/buyer-leads?category=energy'],
    [tx('Machinery & Equipment', 'เครื่องจักรและอุปกรณ์'), '/buyer-leads?category=machinery'],
  ];

  const legal =
    lang === 'th' ? (
      <>
        © 2026 ShopP2P Global Trade — ShopP2P เป็นเว็บเดโมสำหรับให้บริการจัดหาและประสานการค้าระหว่างประเทศ
        ไม่มีความเกี่ยวข้อง ไม่ได้รับการสนับสนุน หรือการรับรองจาก Made-in-China.com, Alibaba, Freshdi, go4WorldBusiness
        หรือแพลตฟอร์มอื่นที่กล่าวถึง เครื่องหมายการค้าทั้งหมดเป็นของเจ้าของแต่ละราย ข้อมูลประกาศซื้อคัดจากหน้าสาธารณะ ณ วันที่ 30
        ธันวาคม 2026 และมีลิงก์ไปยังต้นฉบับ ป้ายของแพลตฟอร์มไม่ใช่การรับประกันการชำระเงินหรือการปฏิบัติตามสัญญา
        โปรดตรวจสอบนิติบุคคล มาตรการคว่ำบาตร และบัญชีธนาคารก่อนทำสัญญาหรือโอนเงินทุกครั้ง{' '}
        <Link to="/buyer-leads#access">การเข้าถึงและค่าใช้จ่าย</Link> · <Link to="/buyer-leads#methodology">ระเบียบวิธี</Link> ·{' '}
        <a href="https://www.go4worldbusiness.com/pricing" target="_blank" rel="noreferrer">
          ราคาแพ็กเกจต้นทาง
        </a>{' '}
        ·{' '}
        <a href={`${import.meta.env.BASE_URL}asset-credits.json`} target="_blank" rel="noreferrer">
          เครดิตภาพ
        </a>
      </>
    ) : (
      <>
        © 2026 ShopP2P Global Trade. ShopP2P is an independent sourcing &amp; trade-facilitation demo and is not
        affiliated with, sponsored by or endorsed by Made-in-China.com, Alibaba, Freshdi, go4WorldBusiness or any
        other marketplace named. All trademarks remain the property of their owners. Buyer-lead information is
        reproduced from publicly accessible listing pages as at 30 December 2026 and linked to its source; platform
        badges are not a guarantee of payment or performance. Always complete KYC, sanctions and bank-account
        verification before contracting or paying. <Link to="/buyer-leads#access">Access &amp; fees</Link> ·{' '}
        <Link to="/buyer-leads#methodology">Methodology</Link> ·{' '}
        <a href="https://www.go4worldbusiness.com/pricing" target="_blank" rel="noreferrer">
          Source membership pricing
        </a>{' '}
        ·{' '}
        <a href={`${import.meta.env.BASE_URL}asset-credits.json`} target="_blank" rel="noreferrer">
          Photo credits
        </a>
      </>
    );

  if (compact) {
    return (
      <footer className="site-footer site-footer--compact">
        <div className="container footer-compact__inner">
          <Logo compact />
          <nav className="footer-compact__nav" aria-label="Footer">
            <Link to="/categories">{tx('Categories', 'หมวดหมู่')}</Link>
            <Link to="/buyer-leads">{tx('Buyer Leads', 'ประกาศซื้อ')}</Link>
            <Link to="/suppliers">{tx('Suppliers', 'ซัพพลายเออร์')}</Link>
            <Link to="/trade-desk">Trade Desk</Link>
            <button type="button" onClick={() => openRfq()}>
              {tx('Post an RFQ', 'สร้างคำขอซื้อ')}
            </button>
            <Link to="/admin">{tx('Admin', 'ผู้ดูแลระบบ')}</Link>
          </nav>
          <p className="footer-legal">{legal}</p>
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
              {tx(
                'We help importers and exporters find each other, verify the opportunity and close cross-border orders with confidence.',
                'เราช่วยให้ผู้นำเข้าและผู้ส่งออกค้นพบกัน ตรวจสอบโอกาสทางธุรกิจ และปิดออเดอร์ข้ามแดนได้อย่างมั่นใจ',
              )}
            </p>
            <div className="footer-badges">
              <span>
                <BadgeCheck size={15} /> {tx('Source-linked leads', 'ทุกประกาศมีลิงก์ต้นฉบับ')}
              </span>
              <span>
                <ShieldCheck size={15} /> {tx('No invented contacts', 'ไม่สร้างข้อมูลติดต่อปลอม')}
              </span>
            </div>
            <button type="button" className="btn btn--primary btn--sm" onClick={() => openRfq()}>
              <FilePlus2 size={15} /> {tx('Post your sourcing request', 'ส่งคำขอจัดหาสินค้า')}
            </button>
          </div>

          <div className="footer-col">
            <h3>{tx('Discover Products & Suppliers', 'ค้นหาสินค้าและซัพพลายเออร์')}</h3>
            <ul>
              {productLinks.map(([label, to]) => (
                <li key={to + label}>
                  <Link to={to}>{label}</Link>
                </li>
              ))}
              <li>
                <Link to="/buyer-leads">{tx('Live buyer RFQs', 'ประกาศซื้อล่าสุด')}</Link>
              </li>
              <li>
                <Link to="/suppliers#workflow">{tx('Supplier verification workflow', 'ขั้นตอนตรวจสอบซัพพลายเออร์')}</Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{tx('Marketplaces we monitor', 'แพลตฟอร์มที่เราติดตาม')}</h3>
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
                <Link to="/trade-desk#calculator">{tx('Landed-cost calculator', 'เครื่องคำนวณต้นทุนถึงมือ')}</Link>
              </li>
              <li>
                <Link to="/trade-desk#outreach">{tx('Outreach email templates', 'เทมเพลตอีเมลติดต่อคู่ค้า')}</Link>
              </li>
              <li>
                <Link to="/trade-desk#negotiation">{tx('Negotiation plan', 'แผนการเจรจา')}</Link>
              </li>
              <li>
                <Link to="/trade-desk#documents">{tx('Trade documents checklist', 'เช็กลิสต์เอกสารการค้า')}</Link>
              </li>
              <li>
                <Link to="/buyer-leads#access">{tx('Membership & cost notes', 'หมายเหตุแพ็กเกจและค่าใช้จ่าย')}</Link>
              </li>
              <li>
                <Link to="/buyer-leads#methodology">{tx('Verification methodology', 'ระเบียบวิธีตรวจสอบ')}</Link>
              </li>
              <li>
                <Link to="/admin">{tx('Admin console (back office)', 'ระบบหลังบ้านผู้ดูแล')} <ShieldCheck size={12} /></Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3>{tx('Language options', 'ตัวเลือกภาษา')}</h3>
            <div className="footer-langs">
              {languages.map((langName) => (
                <span
                  key={langName}
                  className={(langName === 'English' && lang === 'en') || (langName === 'ไทย' && lang === 'th') ? 'is-active' : ''}
                >
                  {langName}
                </span>
              ))}
            </div>
            <div className="footer-trust">
              <span>
                <BadgeCheck size={16} /> {tx('Leads checked 30 Dec 2026', 'ตรวจสอบประกาศ 30 ธ.ค. 2026')}
              </span>
              <span>
                <ShieldCheck size={16} /> {tx('Platform status shown, not hidden', 'แสดงสถานะแพลตฟอร์มตามจริง')}
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div className="footer-bottom__left">
            <span className="footer-pill">{tx('Web App', 'เว็บแอป')}</span>
            <span className="footer-pill">{tx('Free buyer-lead browsing', 'ดูประกาศซื้อฟรี')}</span>
            <span className="footer-pill">{tx('No paid lead list sold here', 'ไม่มีการขายรายชื่อที่นี่')}</span>
          </div>
          <div className="footer-bottom__center">
            <span className="online-dot" /> {tx('Sourcing desk online', 'ฝ่ายจัดหาออนไลน์')}
          </div>
          <div className="footer-social" aria-label={tx('Social links', 'โซเชียลมีเดีย')}>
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

        <p className="footer-legal">{legal}</p>
      </div>
    </footer>
  );
}
