import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  Check,
  ChevronRight,
  Clock3,
  Eye,
  FilePlus2,
  FolderTree,
  Globe2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';
import Photo from '../components/Photo';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';
import { leads } from '../data/leads';
import { getCatalog } from '../data/catalogI18n';
import { useAdminData } from '../admin/AdminDataContext';
import { getIcon } from '../admin/iconMap';

type SearchTab = 'ai' | 'products' | 'suppliers' | 'factory';

const hotImages = [
  '/assets/photos/hot-furniture.jpg',
  '/assets/photos/hot-apparel.jpg',
  '/assets/photos/hot-auto.jpg',
  '/assets/photos/hot-bags.jpg',
  '/assets/photos/hot-computer.jpg',
  '/assets/photos/hot-lighting.jpg',
];

export default function Home() {
  const { openRfq, showToast } = useApp();
  const { lang, tx } = useI18n();
  const { categories, products, settings, leadMeta } = useAdminData();
  const navigate = useNavigate();
  const [tab, setTab] = useState<SearchTab>('products');
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState(false);
  const [easy, setEasy] = useState({ product: '', description: '', quantity: '', unit: '' });
  const [eventOpen, setEventOpen] = useState(false);

  const catalog = useMemo(() => getCatalog(lang), [lang]);
  const { quickTiles, trendingProducts, serviceCards, tradeShows, hotItems } = catalog;

  const visibleLeads = useMemo(() => leads.filter((l) => !leadMeta[l.id]?.hidden), [leadMeta]);

  const adminHeroCategories = useMemo(
    () =>
      categories
        .filter((c) => c.showInNav)
        .map((c) => ({
          id: c.id,
          label: lang === 'th' ? c.nameTh : c.nameEn,
          icon: getIcon(c.icon),
          target: `/categories?cat=${encodeURIComponent(c.id)}`,
        })),
    [categories, lang],
  );

  const featuredBlocks = useMemo(
    () =>
      categories
        .filter((c) => c.featuredHome)
        .slice(0, Math.max(1, Math.min(4, settings.homeFeaturedLimit || 3)))
        .map((c) => {
          const list = products
            .filter((p) => p.categoryId === c.id)
            .sort((a, b) => Number(b.featured) - Number(a.featured));
          return {
            id: c.id,
            title: lang === 'th' ? c.nameTh : c.nameEn,
            blurb: lang === 'th' ? c.descriptionTh || c.descriptionEn : c.descriptionEn || c.descriptionTh,
            tone: c.tone,
            heroIcon: getIcon(c.icon),
            heroImage: list.find((p) => p.image)?.image || '',
            items: list.slice(0, 8).map((p) => ({
              id: p.id,
              name: lang === 'th' ? p.nameTh : p.nameEn,
              image: p.image,
              icon: getIcon(p.icon),
            })),
          };
        }),
    [categories, products, lang, settings.homeFeaturedLimit],
  );

  const tabs: { id: SearchTab; label: string; badge?: string }[] = [
    { id: 'ai', label: tx('AI Mode', 'โหมด AI'), badge: tx('New', 'ใหม่') },
    { id: 'products', label: tx('Products', 'สินค้า') },
    { id: 'suppliers', label: tx('Suppliers', 'ซัพพลายเออร์') },
    { id: 'factory', label: tx('Audited Factory', 'โรงงานตรวจประเมิน') },
  ];

  const placeholders: Record<SearchTab, string> = {
    ai: tx(
      'Describe what you need to buy — e.g. “20-ft container of red lentils, CIF Jebel Ali”',
      'อธิบายสิ่งที่ต้องการซื้อ เช่น “ถั่วแดง 1 ตู้ 20 ฟุต CIF เจเบลอาลี”',
    ),
    products: tx(
      'Enter a keyword to search products and live buyer demand',
      'พิมพ์คำค้นเพื่อค้นหาสินค้าและความต้องการซื้อล่าสุด',
    ),
    suppliers: tx(
      'Search supplier discovery by product or country',
      'ค้นหาซัพพลายเออร์ตามสินค้าหรือประเทศ',
    ),
    factory: tx(
      'Find audited factories by product or certification',
      'ค้นหาโรงงานที่ผ่านการตรวจประเมินตามสินค้าหรือใบรับรอง',
    ),
  };

  const unitOptions = [
    { value: 'Piece(s)', label: tx('Piece(s)', 'ชิ้น') },
    { value: '20-ft container', label: tx('20-ft container', 'ตู้ 20 ฟุต') },
    { value: '40-ft container', label: tx('40-ft container', 'ตู้ 40 ฟุต') },
    { value: 'Metric tons', label: tx('Metric tons', 'เมตริกตัน') },
    { value: 'Cartons', label: tx('Cartons', 'กล่อง/คาร์ตัน') },
    { value: 'Sets', label: tx('Sets', 'ชุด') },
    { value: 'Bags', label: tx('Bags', 'กระสอบ') },
  ];
  const selectedUnit = easy.unit || unitOptions[0].value;

  useEffect(() => {
    document.title = tx(
      'ShopP2P | Global B2B Sourcing & Buyer Leads',
      'ShopP2P | ค้นหาซัพพลายเออร์และประกาศซื้อทั่วโลก',
    );
  }, [lang, tx]);

  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const fromLeads = leads
      .filter((l) => `${l.product} ${l.productTh} ${l.categoryLabel}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((l) => ({
        kind: tx('RFQ', 'ประกาศซื้อ'),
        isRfq: true,
        label: `${l.product} · ${l.buyerCountry}`,
        to: `/buyer-leads?q=${encodeURIComponent(l.product)}`,
      }));
    const names = Array.from(
      new Set([
        ...adminHeroCategories.map((c) => c.label),
        ...products.map((p) => (lang === 'th' ? p.nameTh : p.nameEn)),
      ]),
    );
    const fromProducts = names
      .filter((n) => n.toLowerCase().includes(term))
      .slice(0, 4)
      .map((n) => ({
        kind: tx('Product', 'สินค้า'),
        isRfq: false,
        label: n,
        to: `/categories?q=${encodeURIComponent(n)}`,
      }));
    return [...fromLeads, ...fromProducts].slice(0, 6);
  }, [query, adminHeroCategories, products, lang, tx]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      showToast(
        tx(
          'Type a product or buying need first — e.g. “lentils”, “solar panels”, “packaging”.',
          'พิมพ์สินค้าหรือความต้องการซื้อก่อนค้นหา เช่น “lentils”, “solar panels”, “packaging”',
        ),
      );
      return;
    }
    setFocus(false);
    if (tab === 'suppliers' || tab === 'factory') {
      navigate(`/suppliers?q=${encodeURIComponent(q)}`);
    } else {
      navigate(`/buyer-leads?q=${encodeURIComponent(q)}`);
    }
  };

  const handleCategory = (target: string) => {
    if (target.startsWith('/')) {
      navigate(target);
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleEasySubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!easy.product.trim()) {
      showToast(tx('Please enter the product or keyword you need.', 'กรุณาระบุชื่อสินค้าหรือคำค้นที่ต้องการ'));
      return;
    }
    openRfq({
      product: easy.product.trim(),
      quantity: easy.quantity ? `${easy.quantity} ${selectedUnit}` : '',
      note: easy.description.trim(),
    });
  };

  return (
    <main className="home">
      {/* HERO + SEARCH */}
      <section className="hero">
        <div className="container">
          <div className="hero-tabs" role="tablist" aria-label={tx('Search mode', 'โหมดการค้นหา')}>
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`hero-tab ${tab === t.id ? 'is-active' : ''} ${t.id === 'ai' ? 'hero-tab--ai' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.id === 'ai' && <Sparkles size={16} />}
                {t.label}
                {t.badge && t.id === 'ai' && <em>{t.badge}</em>}
              </button>
            ))}
          </div>

          <form className={`hero-search ${focus ? 'is-focused' : ''}`} onSubmit={handleSearch}>
            <div className="hero-search__main">
              <Search size={19} className="hero-search__leading" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocus(true)}
                onBlur={() => window.setTimeout(() => setFocus(false), 160)}
                placeholder={placeholders[tab]}
                aria-label={tx('Search products, suppliers or buyer demand', 'ค้นหาสินค้า ซัพพลายเออร์ หรือความต้องการซื้อ')}
              />
            </div>
            <div className="hero-search__foot">
              <button
                type="button"
                className="hero-search__image"
                onClick={() =>
                  showToast(
                    tx(
                      'Image Search is a demo shortcut — type a product keyword or attach a photo in the RFQ form.',
                      'Image Search เป็นตัวอย่างในเดโม — กรุณาพิมพ์ชื่อสินค้าหรือส่งรูปผ่านแบบฟอร์ม RFQ',
                    ),
                  )
                }
              >
                <Camera size={16} /> {tx('Image Search', 'ค้นหาด้วยรูป')}
              </button>
              <button type="submit" className="hero-search__submit">
                <Search size={17} /> {tx('Search', 'ค้นหา')}
              </button>
            </div>

            {focus && suggestions.length > 0 && (
              <div className="search-suggest" role="listbox">
                {suggestions.map((s) => (
                  <button
                    key={`${s.kind}-${s.label}`}
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setFocus(false);
                      navigate(s.to);
                    }}
                  >
                    <span className={`suggest-kind ${s.isRfq ? 'suggest-kind--rfq' : ''}`}>{s.kind}</span>
                    <span>{s.label}</span>
                    <ArrowUpRight size={14} />
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="hero-grid">
            <aside className="cat-panel" aria-label={tx('Categories', 'หมวดหมู่')}>
              <div className="cat-panel__head">
                <span>
                  <Sparkles size={15} /> {tx('Categories', 'หมวดหมู่')}
                </span>
                <button type="button" onClick={() => navigate('/buyer-leads')}>
                  {tx('All leads', 'ดูประกาศทั้งหมด')}
                </button>
              </div>
              <ul>
                {adminHeroCategories.slice(0, 9).map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => handleCategory(c.target)}>
                      <span className="cat-panel__icon">
                        <c.icon size={16} />
                      </span>
                      <span>{c.label}</span>
                      <ChevronRight size={15} />
                    </button>
                  </li>
                ))}
              </ul>
              <Link to="/categories" className="cat-panel__all">
                {tx(`All ${adminHeroCategories.length} categories`, `ดูทั้งหมด ${adminHeroCategories.length} หมวด`)}
                <ArrowRight size={14} />
              </Link>
            </aside>

            <article className="promo promo--prefab">
              <Photo
                src="/assets/photos/hero-prefab.jpg"
                alt={tx('Prefabricated container house in a green landscape', 'บ้านสำเร็จรูปจากตู้คอนเทนเนอร์ในทิวทัศน์สีเขียว')}
                className="promo__bg"
                loading="eager"
                icon={Globe2}
              />
              <div className="promo__shade" />
              <div className="promo__content">
                <span className="promo__eyebrow">{tx('Discover', 'ค้นพบ')}</span>
                <h2>
                  {lang === 'th' ? (
                    <>
                      บ้านสำเร็จรูป
                      <br />
                      จากตู้คอนเทนเนอร์
                    </>
                  ) : (
                    <>
                      Prefabricated
                      <br />
                      Container House
                    </>
                  )}
                </h2>
                <p>
                  {tx(
                    'Factory-direct modular homes, delivered and installed.',
                    'บ้านโมดูลาร์ตรงจากโรงงาน พร้อมจัดส่งและติดตั้ง',
                  )}
                </p>
                <button
                  type="button"
                  className="promo__cta"
                  onClick={() =>
                    openRfq({
                      product: tx('Prefabricated Container House', 'บ้านสำเร็จรูปแบบตู้คอนเทนเนอร์'),
                      category: 'Construction & Decoration',
                    })
                  }
                >
                  {tx('Source Now', 'ขอใบเสนอราคา')} <ArrowRight size={14} />
                </button>
              </div>
              <span className="promo__tag">
                <BadgeCheck size={14} /> {tx('Verified factories', 'โรงงานที่ตรวจสอบแล้ว')}
              </span>
            </article>

            <article className="promo promo--prime">
              <Photo
                src="/assets/photos/prime-collection.jpg"
                alt={tx('Ergonomic office chair and workstation collection', 'คอลเลกชันเก้าอี้สำนักงานและอุปกรณ์ทำงาน')}
                className="promo__bg promo__bg--prime"
                loading="eager"
                icon={Star}
              />
              <div className="promo__prime-shade" />
              <div className="promo__content">
                <span className="promo__eyebrow promo__eyebrow--light">
                  {tx('Curated for teams', 'คัดสรรเพื่อทีมงาน')}
                </span>
                <h2>{tx('Prime Collection', 'คอลเลกชันพรีเมียม')}</h2>
                <p>
                  {tx(
                    'Workspace essentials at group-buy prices.',
                    'อุปกรณ์ทำงานจำเป็นในราคาซื้อรวมกลุ่ม',
                  )}
                </p>
                <button
                  type="button"
                  className="promo__cta promo__cta--light"
                  onClick={() =>
                    openRfq({
                      product: tx(
                        'Ergonomic office furniture & workspace essentials',
                        'เฟอร์นิเจอร์สำนักงานและอุปกรณ์ทำงาน',
                      ),
                      category: 'Other',
                    })
                  }
                >
                  {tx('Get Started', 'เริ่มต้น')} <ArrowRight size={14} />
                </button>
              </div>
            </article>
          </div>

          <div className="quick-tiles">
            {quickTiles.map((q) => (
              <Link key={q.title} to={q.to} className={`quick-tile quick-tile--${q.tone}`}>
                <span className="quick-tile__icon">
                  <q.icon size={24} />
                </span>
                <span className="quick-tile__text">
                  <strong>{q.title}</strong>
                  <small>{q.sub}</small>
                </span>
                <ChevronRight size={18} className="quick-tile__arrow" />
              </Link>
            ))}
          </div>

          {settings.showLiveStrip && visibleLeads.length > 0 && (
            <div className="live-strip">
              <div className="live-strip__label">
                <span className="live-dot" />
                <div>
                  <strong>{tx('Live buyer demand', 'ความต้องการซื้อล่าสุด')}</strong>
                  <small>{tx('Checked 30 Dec 2026', 'ตรวจสอบล่าสุด 30 ธ.ค. 2026')}</small>
                </div>
              </div>
              <div className="live-strip__items">
                {visibleLeads.slice(0, 3).map((l) => (
                  <Link key={l.id} to={`/buyer-leads?lead=${l.id}`} className="live-chip">
                    <span className="live-chip__flag">{l.countryCode}</span>
                    <span>
                      <strong>{lang === 'th' ? l.productTh : l.product}</strong>
                      <small>
                        {l.buyerCountry} · {l.quantity}
                      </small>
                    </span>
                    <em>{l.score}</em>
                  </Link>
                ))}
              </div>
              <Link to="/buyer-leads" className="live-strip__all">
                {tx(`All ${visibleLeads.length} leads`, `ดูทั้งหมด ${visibleLeads.length} รายการ`)} <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* TRENDING */}
      <section className="section section--trending" id="trending">
        <div className="container">
          <div className="card trending-card">
            <div className="section-head section-head--inline">
              <h2>{tx('Selected Trending Products', 'สินค้ายอดนิยมที่คัดสรร')}</h2>
              <Link to="/suppliers" className="text-link">
                {tx('Source these products', 'ค้นหาซัพพลายเออร์สินค้าเหล่านี้')} <ArrowRight size={14} />
              </Link>
            </div>
            <div className="trending-grid">
              {trendingProducts.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  className="trend-item"
                  onClick={() =>
                    openRfq({
                      product: t.name,
                      note: tx(
                        `Interested in ${t.name} — please send a quotation and supplier details.`,
                        `สนใจสินค้าในกลุ่ม ${t.name} — ต้องการใบเสนอราคาและข้อมูลผู้ผลิต`,
                      ),
                    })
                  }
                >
                  <span className="trend-item__img">
                    <Photo src={t.image} alt={t.name} icon={t.icon} />
                  </span>
                  <span className="trend-item__name">{t.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CATEGORY BLOCKS (managed in the admin console) */}
      {featuredBlocks.length > 0 && (
        <section className="section section--categories">
          <div className="container category-blocks">
            {featuredBlocks.map((block) => (
              <article key={block.id} id={block.id} className="category-block">
                <div className={`category-hero category-hero--${block.tone}`}>
                  <div className="category-hero__text">
                    <h2>{block.title}</h2>
                    <p>{block.blurb}</p>
                    <button
                      type="button"
                      className="category-hero__cta"
                      onClick={() => openRfq({ product: block.title, category: 'Other' })}
                    >
                      {tx('Source Now', 'ขอใบเสนอราคา')} <ArrowRight size={13} />
                    </button>
                    <Link to={`/categories?cat=${encodeURIComponent(block.id)}`} className="category-hero__more">
                      {tx('Explore subcategories', 'ดูหมวดย่อยทั้งหมด')} <ArrowRight size={13} />
                    </Link>
                  </div>
                  <div className="category-hero__img">
                    <Photo src={block.heroImage} alt={block.title} icon={block.heroIcon} />
                  </div>
                </div>
                <div className="product-grid">
                  {block.items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="product-card"
                      onClick={() =>
                        openRfq({
                          product: item.name,
                          category: 'Other',
                          note: tx(
                            `Interested in ${item.name} — please send a quotation, MOQ and verified manufacturer details.`,
                            `สนใจ ${item.name} — ต้องการใบเสนอราคา MOQ และข้อมูลผู้ผลิตที่ผ่านการตรวจสอบ`,
                          ),
                        })
                      }
                    >
                      <span className="product-card__img">
                        <Photo src={item.image} alt={item.name} icon={item.icon} />
                      </span>
                      <span className="product-card__name">{item.name}</span>
                      <ArrowUpRight size={14} className="product-card__arrow" />
                    </button>
                  ))}
                </div>
              </article>
            ))}
            <Link to="/categories" className="category-blocks__all">
              <FolderTree size={17} /> {tx(`Browse all ${categories.length} categories and ${categories.reduce((n, c) => n + c.subcategories.length, 0)} subcategories`, `ดูหมวดหมู่ทั้งหมด ${categories.length} หมวด และ ${categories.reduce((n, c) => n + c.subcategories.length, 0)} หมวดย่อย`)}
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}

      {/* EASY SOURCING */}
      <section className="section section--easy" id="easy-sourcing">
        <div className="container">
          <div className="easy-banner">
            <Photo
              src="/assets/photos/easy-sourcing.jpg"
              alt={tx('Buyers working together on laptops', 'ผู้ซื้อร่วมงานกันบนแล็ปท็อป')}
              className="easy-banner__bg"
              icon={Users}
            />
            <div className="easy-banner__overlay" />
            <div className="easy-banner__copy">
              <span className="eyebrow eyebrow--red">
                {tx('One request. Multiple verified quotes.', 'คำขอเดียว รับหลายใบเสนอราคาจากผู้ผลิตที่ตรวจสอบแล้ว')}
              </span>
              <h2>{tx('EASY SOURCING', 'จัดหาง่ายนัดเดียว')}</h2>
              <p>
                {tx(
                  'Tell us what you need to buy. We match your requirement with suitable manufacturers, compare quotes and samples, and keep every step transparent.',
                  'บอกเราว่าคุณต้องการซื้ออะไร เราจะจับคู่กับผู้ผลิตที่เหมาะ เปรียบเทียบใบเสนอราคาและตัวอย่าง พร้อมทำให้ทุกขั้นตอนโปร่งใส',
                )}
              </p>
              <ul>
                <li>
                  <Check size={15} /> {tx('One request, multiple competitive quotes', 'คำขอเดียว ได้หลายใบเสนอราคาที่แข่งขันได้')}
                </li>
                <li>
                  <Check size={15} /> {tx('Verified suppliers matched to your spec', 'จับคู่ซัพพลายเออร์ที่ตรวจสอบแล้วให้ตรงสเปก')}
                </li>
                <li>
                  <Check size={15} /> {tx('Quotation comparison and sample follow-up', 'เปรียบเทียบใบเสนอราคาและติดตามตัวอย่าง')}
                </li>
              </ul>
              <Link to="/trade-desk#negotiation" className="easy-banner__learn">
                {tx('Learn how we negotiate', 'ดูวิธีเจรจาของเรา')} <ArrowRight size={15} />
              </Link>
            </div>

            <form className="easy-form" onSubmit={handleEasySubmit}>
              <div className="easy-form__head">
                <h3>{tx('Want to get quotations?', 'ต้องการรับใบเสนอราคา?')}</h3>
                <span>{tx('Free RFQ draft', 'ร่าง RFQ ฟรี')}</span>
              </div>
              <label>
                <span>{tx('Product Name or Keywords *', 'ชื่อสินค้าหรือคำค้น *')}</span>
                <input
                  value={easy.product}
                  onChange={(e) => setEasy({ ...easy, product: e.target.value })}
                  placeholder={tx(
                    'e.g. Red lentils, solar panels, kraft boxes',
                    'เช่น ถั่วแดง แผงโซลาร์ กล่องคราฟต์',
                  )}
                />
              </label>
              <label>
                <span>{tx('Product Description', 'รายละเอียดสินค้า')}</span>
                <textarea
                  rows={2}
                  value={easy.description}
                  onChange={(e) => setEasy({ ...easy, description: e.target.value })}
                  placeholder={tx(
                    'Specification, grade, certification, packaging…',
                    'สเปก เกรด ใบรับรอง บรรจุภัณฑ์…',
                  )}
                />
              </label>
              <div className="easy-form__row">
                <label>
                  <span>{tx('Purchase Quantity', 'ปริมาณที่ต้องการซื้อ')}</span>
                  <input
                    value={easy.quantity}
                    onChange={(e) => setEasy({ ...easy, quantity: e.target.value })}
                    placeholder={tx('e.g. 1', 'เช่น 1')}
                  />
                </label>
                <label>
                  <span>{tx('Unit', 'หน่วย')}</span>
                  <select
                    value={selectedUnit}
                    onChange={(e) => setEasy({ ...easy, unit: e.target.value })}
                  >
                    {unitOptions.map((u) => (
                      <option key={u.value} value={u.value}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" className="easy-form__submit">
                {tx('Post Your Request Now', 'ส่งคำขอของคุณตอนนี้')} <ArrowRight size={15} />
              </button>
              <p className="easy-form__note">
                <ShieldCheck size={13} />{' '}
                {tx(
                  'Demo: saved in your browser to create an RFQ draft. Nothing is sent off this device.',
                  'เดโม: ข้อมูลถูกบันทึกในเบราว์เซอร์ของคุณเพื่อสร้าง RFQ draft ไม่มีการส่งออกนอกเครื่อง',
                )}
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* SECURED TRADING SERVICE */}
      {settings.showSecuredBanner && (
      <section className="section section--secured">
        <div className="container">
          <div className="secured-banner">
            <div className="secured-banner__icon">
              <ShieldCheck size={30} />
            </div>
            <div className="secured-banner__copy">
              <h2>{tx('Secured Trading Service', 'บริการซื้อขายปลอดภัย')}</h2>
              <ul>
                <li>
                  <ShieldCheck size={14} /> {tx('Verified supplier onboarding', 'คัดกรองซัพพลายเออร์ก่อนเริ่มขาย')}
                </li>
                <li>
                  <ShieldCheck size={14} /> {tx('Milestone-based payments', 'ชำระเงินเป็นงวดตามความคืบหน้า')}
                </li>
                <li>
                  <ShieldCheck size={14} /> {tx('Pre-shipment inspection support', 'สนับสนุนการตรวจสอบก่อนส่งสินค้า')}
                </li>
                <li>
                  <ShieldCheck size={14} /> {tx('Document checking before payment', 'ตรวจเอกสารก่อนชำระเงิน')}
                </li>
              </ul>
            </div>
            <Link to="/trade-desk#risk" className="secured-banner__cta">
              {tx('Learn More', 'ดูรายละเอียด')} <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* SOURCING SOLUTIONS */}
      {settings.showSolutions && (
      <section className="section section--solutions">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">{tx('Built for real orders', 'สร้างมาเพื่อออเดอร์จริง')}</span>
            <h2>{tx('Sourcing Solutions & Tailored Services', 'โซลูชันการจัดหาและบริการเฉพาะทาง')}</h2>
            <p>
              {tx(
                'From first supplier contact to the container arriving at your port — one accountable partner.',
                'ตั้งแต่การติดต่อซัพพลายเออร์ครั้งแรกจนตู้คอนเทนเนอร์ถึงท่าเรือของคุณ — มีพาร์ตเนอร์ที่รับผิดชอบครบจบในที่เดียว',
              )}
            </p>
          </div>
          <div className="solutions-grid">
            {serviceCards.map((card) => (
              <article key={card.title} className="solution-card">
                <div className="solution-card__media">
                  <Photo src={card.image} alt={card.title} icon={Globe2} />
                  <div className="solution-card__shade" />
                  <div className="solution-card__head">
                    <span>{card.stat}</span>
                    <h3>{card.title}</h3>
                    <p>{card.blurb}</p>
                  </div>
                </div>
                <div className="solution-card__links">
                  {card.links.map((link) => (
                    <Link key={link.label} to={link.to} className="solution-link">
                      <span>
                        <link.icon size={18} />
                      </span>
                      <em>{link.label}</em>
                    </Link>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* TRADE SHOWS */}
      {settings.showTradeShows && (
      <section className="section section--shows" id="trade-shows">
        <div className="container">
          <div className="section-head section-head--inline">
            <div>
              <h2>{tx('Trade Shows', 'งานแสดงสินค้า')}</h2>
              <p>
                {tx(
                  'List of trade shows where our sourcing desk will meet suppliers and buyers.',
                  'รายการงานแสดงสินค้าที่ฝ่ายจัดหาของเราจะไปพบซัพพลายเออร์และผู้ซื้อ',
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setEventOpen((v) => !v);
                showToast(
                  tx(
                    'Event dates are from the reference calendar — confirm with each organiser before booking.',
                    'วันจัดงานอ้างอิงจากปฏิทินต้นแบบ — โปรดตรวจสอบกับผู้จัดงานก่อนจอง',

                  ),
                );
              }}
            >
              {eventOpen ? tx('Hide details', 'ซ่อนรายละเอียด') : tx('View More', 'ดูเพิ่มเติม')} <ChevronRight size={14} />
            </button>
          </div>

          <div className="shows-grid">
            <article className="show-feature">
              <Photo
                src="/assets/photos/trade-show-feature.jpg"
                alt={tx('Shanghai skyline', 'เส้นขอบฟ้าเซี่ยงไฮ้')}
                className="show-feature__bg"
                icon={Globe2}
              />
              <div className="show-feature__shade" />
              <div className="show-feature__content">
                <div className="show-feature__top">
                  <span className="show-feature__badge">
                    <Star size={13} /> {tx('Featured sourcing trip', 'ทริปจัดหาสินค้าแนะนำ')}
                  </span>
                  <span className="show-feature__date">{tx('March 1–4, 2027', '1–4 มี.ค. 2027')}</span>
                </div>
                <div className="show-feature__main">
                  <span className="show-feature__no">{tx('35th', 'ครั้งที่ 35')}</span>
                  <h3>{tx('East China Fair', 'อีสต์ไชน่าแฟร์')}</h3>
                  <p>
                    {tx(
                      'Shanghai New International Expo Centre (SNIEC)',
                      'ศูนย์นิทรรศการนานาชาติเซี่ยงไฮ้แห่งใหม่ (SNIEC)',
                    )}
                  </p>
                </div>
                <div className="show-feature__foot">
                  <span>
                    <MapPin size={14} /> {tx('Shanghai, China', 'เซี่ยงไฮ้ จีน')}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openRfq({
                        product: tx('Sourcing trip — East China Fair 2027', 'ทริปจัดหา — East China Fair 2027'),
                        note: tx(
                          'Interested in joining the sourcing trip to East China Fair 2027 (1–4 Mar 2027, SNIEC) — please send hotel and factory meeting details.',
                          'สนใจเข้าร่วมคณะ sourcing ที่ East China Fair 2027 (1–4 มี.ค. 2027, SNIEC) — ต้องการข้อมูลโรงแรม/นัดหมายโรงงาน',
                        ),
                      })
                    }
                  >
                    {tx('Plan a sourcing visit', 'วางแผนไปจัดหาสินค้า')} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </article>

            <div className="show-list">
              {tradeShows.map((show) => (
                <article key={show.name} className="show-item" style={{ ['--accent' as string]: show.accent }}>
                  <div className="show-item__thumb">
                    <Photo src={show.image || ''} alt={show.name} icon={Clock3} tone={show.accent} />
                    <span>{show.tag}</span>
                  </div>
                  <div className="show-item__body">
                    <h3>{show.name}</h3>
                    <p>
                      <Clock3 size={13} /> {show.date}
                    </p>
                    <p>
                      <MapPin size={13} /> {show.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="show-item__go"
                    aria-label={tx(`Add ${show.name} to my sourcing plan`, `เพิ่ม ${show.name} ในแผนจัดหาสินค้า`)}
                    onClick={() =>
                      openRfq({
                        product: `${tx('Sourcing trip', 'ทริปจัดหา')} — ${show.name}`,
                        note: `${show.date} · ${show.location}`,
                      })
                    }
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </article>
              ))}
              {eventOpen && (
                <div className="show-note">
                  {tx(
                    'Before you book: verify dates, venue and exhibitor lists with each organiser. We can pre-book supplier meetings and a bilingual interpreter once your target product list is confirmed.',
                    'ก่อนจอง: ตรวจสอบวัน สถานที่ และรายชื่อผู้แสดงสินค้ากับผู้จัดงานแต่ละงาน เราช่วยนัดหมายซัพพลายเออร์และล่ามสองภาษาได้เมื่อคุณยืนยันรายการสินค้าเป้าหมาย',
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
      )}

      {/* HOT ITEMS */}
      {settings.showHotItems && (
      <section className="section section--hot">
        <div className="container">
          <div className="section-head section-head--inline">
            <h2>{tx('Hot Items', 'สินค้ายอดนิยม')}</h2>
            <Link to="/buyer-leads" className="text-link">
              {tx('See what buyers are requesting', 'ดูว่าผู้ซื้อกำลังต้องการอะไร')} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="hot-grid">
            {hotItems.map((item, i) => (
              <article key={item.title} className="hot-card">
                <Link to={`/suppliers?q=${encodeURIComponent(item.title)}`} className="hot-card__media">
                  <Photo src={hotImages[i]} alt={item.title} icon={item.icon} />
                  <span>
                    <item.icon size={18} />
                  </span>
                </Link>
                <h3>
                  <Link to={`/suppliers?q=${encodeURIComponent(item.title)}`}>{item.title}</Link>
                </h3>
                <ul>
                  {item.links.map((link) => (
                    <li key={link}>
                      <Link to={`/suppliers?q=${encodeURIComponent(link)}`}>{link}</Link>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* CLOSING CTA */}
      <section className="section section--closing">
        <div className="container">
          <div className="closing-cta">
            <div>
              <span className="eyebrow eyebrow--light">
                <TrendingUp size={14} /> {tx('Your next order starts with a verified signal', 'ออเดอร์ถัดไปของคุณเริ่มจากสัญญาณที่ตรวจสอบได้')}
              </span>
              <h2>
                {tx(
                  'Stop guessing who is buying. Start with the evidence.',
                  'เลิกเดาว่าใครกำลังซื้อ เริ่มจากหลักฐานที่ตรวจสอบได้',
                )}
              </h2>
              <p>
                {tx(
                  'Open the live buyer report with source links, risk flags, cost calculator and English outreach templates — then let us help you run the first test order.',
                  'เปิดรายงานประกาศซื้อพร้อมลิงก์ต้นฉบับ ธงความเสี่ยง เครื่องคำนวณต้นทุน และเทมเพลตอีเมลภาษาอังกฤษ — แล้วให้เราช่วยคุณเริ่มออเดอร์ทดลองแรก',
                )}
              </p>
            </div>
            <div className="closing-cta__actions">
              <Link to="/buyer-leads" className="btn btn--white btn--lg">
                <Eye size={17} /> {tx(`View ${visibleLeads.length} Buyer Leads`, `ดูประกาศซื้อ ${visibleLeads.length} รายการ`)}
              </Link>
              <button type="button" className="btn btn--outline-light btn--lg" onClick={() => openRfq()}>
                <FilePlus2 size={17} /> {tx('Post My RFQ', 'สร้างคำขอซื้อ (RFQ)')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
