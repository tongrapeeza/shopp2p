import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  ExternalLink,
  Factory,
  FileText,
  FolderTree,
  Globe2,
  Info,
  Layers,
  MapPin,
  MessageSquareQuote,
  PackageSearch,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import Photo from '../components/Photo';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';
import { useAdminData } from '../admin/AdminDataContext';
import { TONE_STYLES, getIcon } from '../admin/iconMap';
import { LEAD_CATEGORY_MAP, LEAD_SUBCATEGORY_MAP } from '../admin/defaultData';
import { leads } from '../data/leads';
import type { Category, Product, Subcategory } from '../admin/types';

const RFQ_CATEGORY: Record<string, string> = {
  manufacturing: 'Machinery & Equipment',
  construction: 'Construction & Decoration',
  transportation: 'Transportation',
  electronics: 'Consumer Electronics',
  agriculture: 'Agriculture & Food',
  packaging: 'Packaging & Printing',
  energy: 'Energy & Solar',
  'health-beauty': 'Health & Medicine',
};

function parseSpecs(raw: string): { label: string; value: string }[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const idx = line.search(/[:：]/);
      if (idx > 0 && idx < line.length - 1) {
        return { label: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
      }
      return { label: '', value: line };
    });
}

const CHECKLIST = [
  {
    icon: FileText,
    en: ['Specification sheet', 'Confirm model, dimensions, material, voltage and applicable standards.'],
    th: ['ใบสเปกสินค้า', 'ยืนยันรุ่น ขนาด วัสดุ แรงดันไฟ และมาตรฐานที่เกี่ยวข้องก่อนสั่งผลิต'],
  },
  {
    icon: BadgeCheck,
    en: ['Certifications & test reports', 'Ask for CE, ISO, FDA or test reports that your destination market requires.'],
    th: ['ใบรับรองและผลทดสอบ', 'ขอ CE, ISO, FDA หรือผลทดสอบที่ตลาดปลายทางของคุณกำหนด'],
  },
  {
    icon: PackageSearch,
    en: ['Sample before mass production', 'Check finish, packaging and function on a pre-production sample.'],
    th: ['ขอตัวอย่างก่อนผลิตจริง', 'ตรวจงานผิว บรรจุภัณฑ์ และการใช้งานจากตัวอย่างก่อนผลิตล็อตใหญ่'],
  },
  {
    icon: ClipboardCheck,
    en: ['Inspection & packaging', 'Agree on pre-shipment inspection, carton marks and pallet loading.'],
    th: ['การตรวจก่อนส่งและบรรจุภัณฑ์', 'ตกลงเรื่องการตรวจสินค้าก่อนส่ง เครื่องหมายกล่อง และการจัดเรียงพาเลต'],
  },
  {
    icon: Globe2,
    en: ['Incoterm & shipping', 'Compare FOB, CIF and DDP offers and check who pays insurance and duty.'],
    th: ['Incoterm และการขนส่ง', 'เทียบข้อเสนอ FOB, CIF, DDP และตรวจว่าใครรับผิดชอบประกันและภาษี'],
  },
  {
    icon: ShieldCheck,
    en: ['Payment protection', 'Prefer L/C at sight or a small deposit with balance against B/L copy for first orders.'],
    th: ['การคุ้มครองการชำระเงิน', 'ออเดอร์แรกควรใช้ L/C at sight หรือมัดจำเล็กน้อยและจ่ายส่วนที่เหลือเทียบ B/L copy'],
  },
] as const;

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { categories, products, leadMeta } = useAdminData();
  const { lang, tx } = useI18n();
  const { openRfq } = useApp();

  const product = useMemo(() => products.find((p) => p.id === id) || null, [products, id]);
  const category = useMemo(() => categories.find((c) => c.id === product?.categoryId) || null, [categories, product]);
  const subcategory = useMemo(
    () => category?.subcategories.find((s) => s.id === product?.subcategoryId) || null,
    [category, product],
  );

  const nameOf = (p: Product) => (lang === 'th' ? p.nameTh : p.nameEn);
  const altNameOf = (p: Product) => (lang === 'th' ? p.nameEn : p.nameTh);
  const catName = (c: Category) => (lang === 'th' ? c.nameTh : c.nameEn);
  const catDesc = (c: Category) => (lang === 'th' ? c.descriptionTh || c.descriptionEn : c.descriptionEn || c.descriptionTh);
  const subNameOf = (s: Subcategory | null | undefined) => (s ? (lang === 'th' ? s.nameTh : s.nameEn) : '');
  const prodName = (p: Product) => (lang === 'th' ? p.nameTh : p.nameEn);

  useEffect(() => {
    if (!product) {
      document.title = tx('Product not found | ShopP2P', 'ไม่พบสินค้า | ShopP2P');
      return;
    }
    document.title = `${nameOf(product)} | ShopP2P`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product, lang]);

  const visibleLeads = useMemo(() => leads.filter((l) => !leadMeta[l.id]?.hidden), [leadMeta]);

  const relatedLeads = useMemo(() => {
    if (!product) return [];
    const catLeads = visibleLeads.filter((l) => (LEAD_CATEGORY_MAP[l.category] || l.category) === product.categoryId);
    const subLeads = catLeads.filter((l) => LEAD_SUBCATEGORY_MAP[l.id] === product.subcategoryId);
    const rest = catLeads.filter((l) => !subLeads.includes(l));
    return [...subLeads, ...rest].slice(0, 3);
  }, [visibleLeads, product]);

  const leadCountByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    visibleLeads.forEach((l) => {
      const cid = LEAD_CATEGORY_MAP[l.category] || l.category;
      map[cid] = (map[cid] || 0) + 1;
    });
    return map;
  }, [visibleLeads]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const others = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId);
    const sameSub = others.filter((p) => p.subcategoryId === product.subcategoryId);
    const rest = others.filter((p) => p.subcategoryId !== product.subcategoryId);
    return [...sameSub.sort((a, b) => Number(b.featured) - Number(a.featured)), ...rest.sort((a, b) => Number(b.featured) - Number(a.featured))].slice(0, 8);
  }, [products, product]);

  if (!product || !category) {
    return (
      <main className="product-page">
        <section className="section">
          <div className="container">
            <div className="empty-state product-missing">
              <div className="empty-state__icon"><Search size={28} /></div>
              <h3>{tx('This product is not available', 'ไม่พบสินค้านี้ในแคตตาล็อก')}</h3>
              <p>
                {tx(
                  'The product may have been removed by the site administrator. Browse the categories to find a similar item, or send us an RFQ.',
                  'สินค้านี้อาจถูกลบออกจากแคตตาล็อกแล้ว ลองเลือกดูสินค้าอื่นในหมวดหมู่ หรือส่งคำขอซื้อให้เราช่วยจัดหา',
                )}
              </p>
              <div className="product-missing__actions">
                <Link to="/categories" className="btn btn--primary">
                  <FolderTree size={16} /> {tx('Browse all categories', 'ดูหมวดหมู่ทั้งหมด')}
                </Link>
                <button type="button" className="btn btn--ghost" onClick={() => openRfq()}>
                  <Sparkles size={16} /> {tx('Request an RFQ', 'สร้างคำขอซื้อ (RFQ)')}
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const tone = TONE_STYLES[category.tone] || TONE_STYLES.lavender;
  const toneVars = {
    ['--tone-bg' as string]: tone.bg,
    ['--tone-fg' as string]: tone.fg,
  };
  const Icon = getIcon(product.icon);
  const SubIcon = getIcon(subcategory?.icon);
  const CatIcon = getIcon(category.icon);

  const localizedDesc = (lang === 'th' ? product.descriptionTh || product.descriptionEn : product.descriptionEn || product.descriptionTh)?.trim();
  const fallbackDesc = tx(
    `${product.nameEn} is listed under “${subcategory ? subcategory.nameEn : category.nameEn}” in the ${category.nameEn} category. ${category.descriptionEn || ''} Send an RFQ to receive manufacturer options, quotations and samples for this item.`,
    `${product.nameTh} เป็นสินค้าในหมวดย่อย “${subcategory ? subcategory.nameTh : category.nameTh}” ภายใต้หมวด “${category.nameTh}” — ${category.descriptionTh || category.descriptionEn || ''} คุณสามารถส่งคำขอซื้อ (RFQ) เพื่อให้ทีมจัดหาค้นหาผู้ผลิตที่เหมาะสม พร้อมใบเสนอราคา MOQ และตัวอย่างสินค้าได้`,
  );
  const description = localizedDesc || fallbackDesc;
  const altDesc = lang === 'th' ? product.descriptionEn?.trim() : product.descriptionTh?.trim();

  const specsRaw = (lang === 'th' ? product.specsTh || product.specsEn : product.specsEn || product.specsTh) || '';
  const specs = parseSpecs(specsRaw);

  const facts = [
    product.moq?.trim() ? { label: tx('Minimum order (MOQ)', 'ขั้นต่ำในการสั่งซื้อ'), value: product.moq.trim() } : null,
    product.leadTime?.trim() ? { label: tx('Lead time', 'ระยะเวลาผลิต/จัดส่ง'), value: product.leadTime.trim() } : null,
    product.origin?.trim() ? { label: tx('Origin', 'แหล่งผลิต'), value: product.origin.trim() } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  const categoryLeadCount = leadCountByCategory[category.id] || 0;

  const requestProductRfq = () => {
    openRfq({
      product: `${prodName(product)} (${product.nameEn})`,
      category: RFQ_CATEGORY[category.id] || 'Other',
      note: tx(
        `I am interested in “${product.nameEn}” (${catName(category)} › ${subNameOf(subcategory)}). Please send quotations, MOQ, lead time and verified manufacturer details.`,
        `สนใจสินค้า “${product.nameTh}” (หมวด ${catName(category)}${subcategory ? ` › ${subNameOf(subcategory)}` : ''}) — กรุณาส่งใบเสนอราคา, MOQ, ระยะเวลาผลิต และข้อมูลผู้ผลิตที่ผ่านการตรวจสอบ`,
      ),
    });
  };

  return (
    <main className="product-page">
      <section className="product-top">
        <div className="container">
          <nav className="breadcrumb product-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{tx('Home', 'หน้าแรก')}</Link>
            <span>/</span>
            <Link to="/categories">{tx('All Categories', 'หมวดหมู่ทั้งหมด')}</Link>
            <span>/</span>
            <Link to={`/categories?cat=${encodeURIComponent(category.id)}`}>{catName(category)}</Link>
            {subcategory && (
              <>
                <span>/</span>
                <Link to={`/categories?cat=${encodeURIComponent(category.id)}&sub=${encodeURIComponent(subcategory.id)}`}>
                  {subNameOf(subcategory)}
                </Link>
              </>
            )}
            <span>/</span>
            <span className="product-breadcrumb__current">{nameOf(product)}</span>
          </nav>

          <div className="product-hero">
            <div className={`product-hero__media tone-${category.tone}`} style={toneVars}>
              <Photo src={product.image} alt={nameOf(product)} icon={Icon} loading="eager" />
              <div className="product-hero__badges">
                {product.featured && (
                  <span className="product-hero__badge product-hero__badge--featured">
                    <Sparkles size={13} /> {tx('Featured product', 'สินค้าแนะนำ')}
                  </span>
                )}
                <span className="product-hero__badge">
                  <CatIcon size={13} /> {catName(category)}
                </span>
              </div>
            </div>

            <div className="product-hero__info">
              <span className={`eyebrow product-hero__eyebrow tone-${category.tone}`}>
                <SubIcon size={14} /> {subNameOf(subcategory) || catName(category)}
              </span>
              <h1>{nameOf(product)}</h1>
              {lang === 'th' && altNameOf(product) !== nameOf(product) && (
                <p className="product-hero__alt">{altNameOf(product)}</p>
              )}
              <p className="product-hero__lead">{description}</p>

              {facts.length > 0 && (
                <div className="product-hero__facts">
                  {facts.map((f) => (
                    <div key={f.label} className="product-fact">
                      <small>{f.label}</small>
                      <strong>{f.value}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="product-hero__actions">
                <button type="button" className="btn btn--primary btn--lg" onClick={requestProductRfq}>
                  <Sparkles size={17} /> {tx('Request a quotation for this product', 'ขอใบเสนอราคาสินค้านี้')}
                </button>
                <Link to={`/suppliers?q=${encodeURIComponent(nameOf(product))}`} className="btn btn--ghost btn--lg">
                  <Factory size={17} /> {tx('Find suppliers', 'ค้นหาซัพพลายเออร์')}
                </Link>
              </div>

              <div className="product-hero__assurances">
                <span><ShieldCheck size={15} /> {tx('No payment is taken on this site', 'เว็บไซต์ไม่รับชำระเงิน')}</span>
                <span><Info size={15} /> {tx('Prices, MOQ and lead time are confirmed by manufacturers after RFQ', 'ราคา MOQ และระยะเวลาผลิตจะได้รับการยืนยันจากผู้ผลิตหลังส่ง RFQ')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section product-body">
        <div className="container product-layout">
          <div className="product-main">
            <article className="product-card-panel">
              <div className="product-panel-head">
                <span className="eyebrow eyebrow--red"><FileText size={14} /> {tx('Product overview', 'ภาพรวมสินค้า')}</span>
                <h2>{tx('Details & specifications', 'รายละเอียดและข้อมูลจำเพาะ')}</h2>
              </div>
              <p className="product-overview">{description}</p>
              {altDesc && <p className="product-overview__alt">{altDesc}</p>}

              {specs.length > 0 ? (
                <div className="product-specs">
                  <h3><ClipboardCheck size={17} /> {tx('Specifications', 'ข้อมูลจำเพาะ')}</h3>
                  <dl>
                    {specs.map((row, i) => (
                      <div key={`${row.label}-${i}`} className={row.label ? '' : 'is-plain'}>
                        {row.label && <dt>{row.label}</dt>}
                        <dd>{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <div className="product-specs-empty">
                  <ClipboardCheck size={17} />
                  <p>
                    {tx(
                      'Detailed specifications for this item have not been published yet. Send an RFQ and we will request the full spec sheet from suitable manufacturers.',
                      'ยังไม่มีการเผยแพร่ข้อมูลจำเพาะโดยละเอียดของสินค้านี้ — ส่ง RFQ แล้วทีมจัดหาจะขอใบสเปกฉบับเต็มจากผู้ผลิตที่เหมาะสมให้คุณ',
                    )}
                  </p>
                  <button type="button" className="btn btn--primary btn--sm" onClick={requestProductRfq}>
                    <Sparkles size={15} /> {tx('Request the spec sheet', 'ขอใบสเปกสินค้า')}
                  </button>
                </div>
              )}

              <div className="product-category-note">
                <span className={`product-category-note__icon tone-${category.tone}`} style={toneVars}><CatIcon size={22} /></span>
                <div>
                  <strong>{tx('Filed under', 'จัดอยู่ในหมวด')}: {catName(category)}</strong>
                  {subcategory && (
                    <span>{tx('Subcategory', 'หมวดย่อย')}: {subNameOf(subcategory)}</span>
                  )}
                  <p>{catDesc(category)}</p>
                </div>
                <Link to={`/categories?cat=${encodeURIComponent(category.id)}${subcategory ? `&sub=${encodeURIComponent(subcategory.id)}` : ''}`} className="btn btn--ghost btn--sm">
                  {tx('View category', 'ดูในหมวดนี้')} <ArrowRight size={14} />
                </Link>
              </div>
            </article>

            <article className="product-card-panel">
              <div className="product-panel-head">
                <span className="eyebrow eyebrow--red"><ShieldCheck size={14} /> {tx('Buyer checklist', 'เช็กลิสต์ก่อนสั่งซื้อ')}</span>
                <h2>{tx('What to confirm before ordering', 'สิ่งที่ควรยืนยันก่อนสั่งสินค้า')}</h2>
                <p>
                  {tx(
                    'A practical checklist for imported goods — use it when you compare quotations from different manufacturers.',
                    'เช็กลิสต์ใช้งานจริงสำหรับสินค้านำเข้า ใช้ประกอบการเปรียบเทียบใบเสนอราคาจากผู้ผลิตแต่ละราย',
                  )}
                </p>
              </div>
              <div className="product-checklist">
                {CHECKLIST.map((item) => (
                  <div key={item.en[0]} className="product-checklist__item">
                    <span className="product-checklist__icon"><item.icon size={19} /></span>
                    <div>
                      <strong>{lang === 'th' ? item.th[0] : item.en[0]}</strong>
                      <p>{lang === 'th' ? item.th[1] : item.en[1]}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="product-checklist__note">
                <Info size={15} />
                {tx(
                  'These are general sourcing checks, not product-specific claims. Request documents from each supplier before you place an order.',
                  'นี่คือแนวทางจัดหาโดยทั่วไป ไม่ใช่คำรับรองเฉพาะสินค้า — โปรดขอเอกสารประกอบจากผู้ผลิตแต่ละรายก่อนสั่งซื้อ',
                )}
              </p>
            </article>
          </div>

          <aside className="product-aside">
            <article className="product-side-card product-side-card--summary">
              <h3><Layers size={17} /> {tx('At a glance', 'ข้อมูลสรุป')}</h3>
              <dl className="product-summary">
                <div>
                  <dt><FolderTree size={14} /> {tx('Category', 'หมวดหลัก')}</dt>
                  <dd>{catName(category)}</dd>
                </div>
                <div>
                  <dt><Layers size={14} /> {tx('Subcategory', 'หมวดย่อย')}</dt>
                  <dd>{subNameOf(subcategory) || '—'}</dd>
                </div>
                {facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.label === tx('Minimum order (MOQ)', 'ขั้นต่ำในการสั่งซื้อ') ? <PackageSearch size={14} /> : f.label === tx('Lead time', 'ระยะเวลาผลิต/จัดส่ง') ? <Clock3 size={14} /> : <MapPin size={14} />} {f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
                {facts.length === 0 && (
                  <div>
                    <dt><Info size={14} /> {tx('MOQ · Lead time · Origin', 'MOQ · ระยะเวลาผลิต · แหล่งผลิต')}</dt>
                    <dd className="is-muted">{tx('Confirmed by suppliers after RFQ', 'ผู้ผลิตจะยืนยันหลังส่ง RFQ')}</dd>
                  </div>
                )}
              </dl>
              <button type="button" className="btn btn--primary btn--block" onClick={requestProductRfq}>
                <MessageSquareQuote size={16} /> {tx('Send RFQ for this product', 'ส่งคำขอซื้อสินค้านี้')}
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={() =>
                  openRfq({
                    product: `${prodName(product)} (${product.nameEn})`,
                    category: RFQ_CATEGORY[category.id] || 'Other',
                    note: tx(
                      `Please send me a pre-production sample of “${product.nameEn}” and the sample cost.`,
                      `ต้องการขอดูตัวอย่างสินค้า “${product.nameTh}” ก่อนผลิตจริง — กรุณาแจ้งค่าใช้จ่ายและระยะเวลาส่งตัวอย่าง`,
                    ),
                  })
                }
              >
                <PackageSearch size={16} /> {tx('Ask about a sample', 'สอบถามตัวอย่างสินค้า')}
              </button>
              <p className="product-side-note">
                {tx(
                  'Your RFQ is saved as a draft on this device so you can copy it into an email to suppliers.',
                  'คำขอซื้อจะถูกบันทึกเป็นฉบับร่างในอุปกรณ์นี้ เพื่อให้คุณคัดลอกส่งอีเมลถึงผู้ผลิตต่อได้',
                )}
              </p>
            </article>

            <article className="product-side-card product-side-card--help">
              <h3><Target size={17} /> {tx('Let us source it for you', 'ให้เราช่วยจัดหาให้')}</h3>
              <p>
                {tx(
                  'Not sure which specification or supplier fits your market? Tell us the destination, quantity and target price — we will shortlist manufacturers.',
                  'ยังไม่แน่ใจว่าสเปกหรือผู้ผลิตแบบไหนเหมาะกับตลาดคุณ? บอกประเทศปลายทาง จำนวน และราคาเป้าหมาย แล้วเราจะคัดรายชื่อผู้ผลิตให้',
                )}
              </p>
              <div className="product-side-links">
                <Link to={`/categories?cat=${encodeURIComponent(category.id)}`}>
                  <FolderTree size={15} /> {tx(`More in ${catName(category)}`, `สินค้าอื่นในหมวด ${catName(category)}`)} <ArrowRight size={14} />
                </Link>
                <Link to={`/buyer-leads?category=${encodeURIComponent(category.id)}`}>
                  <Target size={15} /> {tx(`Buyer leads in this category${categoryLeadCount ? ` (${categoryLeadCount})` : ''}`, `ประกาศซื้อในหมวดนี้${categoryLeadCount ? ` (${categoryLeadCount})` : ''}`)} <ArrowRight size={14} />
                </Link>
                <Link to="/trade-desk#calculator">
                  <Globe2 size={15} /> {tx('Landed-cost calculator', 'เครื่องคำนวณต้นทุนนำเข้า')} <ArrowRight size={14} />
                </Link>
              </div>
            </article>
          </aside>
        </div>
      </section>

      {relatedLeads.length > 0 && (
        <section className="section product-related-leads">
          <div className="container">
            <div className="section-head section-head--inline">
              <div>
                <span className="eyebrow eyebrow--red"><Target size={14} /> {tx('Real buyer demand', 'ความต้องการซื้อจริง')}</span>
                <h2>{tx(`Buyers are looking for similar products`, 'มีผู้ซื้อกำลังประกาศหาสินค้าใกล้เคียง')}</h2>
                <p>{tx('Public buying requests linked to this category, with their original source links.', 'ประกาศความต้องการซื้อสาธารณะที่เชื่อมกับหมวดนี้ พร้อมลิงก์แหล่งที่มา')}</p>
              </div>
              <Link to={`/buyer-leads?category=${encodeURIComponent(category.id)}`} className="text-link">
                {tx('View all buyer leads', 'ดูประกาศซื้อทั้งหมด')} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="product-lead-grid">
              {relatedLeads.map((l) => (
                <Link key={l.id} to={`/buyer-leads?lead=${encodeURIComponent(l.id)}`} className="product-lead-card">
                  <div className="product-lead-card__top">
                    <span className="product-lead-card__flag">{l.countryCode}</span>
                    <span className="product-lead-card__score">{tx('Score', 'คะแนน')} {l.score}</span>
                  </div>
                  <strong>{lang === 'th' ? l.productTh : l.product}</strong>
                  <small>{l.buyerCountry} · {l.quantity}</small>
                  <span className="product-lead-card__link">{tx('View lead', 'ดูรายละเอียดประกาศ')} <ExternalLink size={13} /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="section product-related">
          <div className="container">
            <div className="section-head section-head--inline">
              <div>
                <span className="eyebrow eyebrow--red"><Sparkles size={14} /> {tx('Keep exploring', 'เลือกดูเพิ่มเติม')}</span>
                <h2>{tx(`More products in ${catName(category)}`, `สินค้าอื่นในหมวด ${catName(category)}`)}</h2>
              </div>
              <Link to={`/categories?cat=${encodeURIComponent(category.id)}`} className="text-link">
                {tx('View category', 'ดูหมวดนี้ทั้งหมด')} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="product-related-grid">
              {relatedProducts.map((p) => {
                const pTone = TONE_STYLES[category.tone] || TONE_STYLES.lavender;
                return (
                  <Link key={p.id} to={`/product/${encodeURIComponent(p.id)}`} className="product-related-card">
                    <span className="product-related-card__media" style={{ ['--tone-bg' as string]: pTone.bg }}>
                      <Photo src={p.image} alt={prodName(p)} icon={getIcon(p.icon)} loading="lazy" />
                    </span>
                    <span className="product-related-card__body">
                      <small>{subNameOf(category.subcategories.find((s) => s.id === p.subcategoryId))}</small>
                      <strong>{prodName(p)}</strong>
                      <em>{tx('View details', 'ดูรายละเอียด')} <ArrowRight size={13} /></em>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="section product-back-strip">
        <div className="container">
          <Link to={`/categories?cat=${encodeURIComponent(category.id)}`} className="product-back-link">
            <ArrowLeft size={16} /> {tx(`Back to ${catName(category)}`, `กลับไปหมวด ${catName(category)}`)}
          </Link>
        </div>
      </section>
    </main>
  );
}
