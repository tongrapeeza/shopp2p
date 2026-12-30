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
import { leads } from '../data/leads';
import {
  categoryBlocks,
  heroCategories,
  hotItems,
  quickTiles,
  serviceCards,
  tradeShows,
  trendingProducts,
} from '../data/catalog';

type SearchTab = 'ai' | 'products' | 'suppliers' | 'factory';

const tabs: { id: SearchTab; label: string; badge?: string }[] = [
  { id: 'ai', label: 'AI Mode', badge: 'New' },
  { id: 'products', label: 'Products' },
  { id: 'suppliers', label: 'Suppliers' },
  { id: 'factory', label: 'Audited Factory' },
];

const placeholders: Record<SearchTab, string> = {
  ai: 'Describe what you need to buy — e.g. “20-ft container of red lentils, CIF Jebel Ali”',
  products: 'Enter a keyword to search products and live buyer demand',
  suppliers: 'Search supplier discovery by product or country',
  factory: 'Find audited factories by product or certification',
};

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
  const navigate = useNavigate();
  const [tab, setTab] = useState<SearchTab>('products');
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState(false);
  const [easy, setEasy] = useState({ product: '', description: '', quantity: '', unit: 'Piece(s)' });
  const [eventOpen, setEventOpen] = useState(false);

  useEffect(() => {
    document.title = 'ShopP2P | Global B2B Sourcing & Buyer Leads';
  }, []);

  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];
    const fromLeads = leads
      .filter((l) => `${l.product} ${l.productTh} ${l.categoryLabel}`.toLowerCase().includes(term))
      .slice(0, 4)
      .map((l) => ({ kind: 'RFQ', label: `${l.product} · ${l.buyerCountry}`, to: `/buyer-leads?q=${encodeURIComponent(l.product)}` }));
    const names = Array.from(
      new Set(categoryBlocks.flatMap((b) => b.items.map((i) => i.name)).concat(trendingProducts.map((t) => t.name))),
    );
    const fromProducts = names
      .filter((n) => n.toLowerCase().includes(term))
      .slice(0, 4)
      .map((n) => ({ kind: 'Product', label: n, to: `/suppliers?q=${encodeURIComponent(n)}` }));
    return [...fromLeads, ...fromProducts].slice(0, 6);
  }, [query]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) {
      showToast('พิมพ์สินค้าหรือความต้องการซื้อก่อนค้นหา เช่น “lentils”, “solar panels”, “packaging”');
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
      showToast('กรุณาระบุชื่อสินค้าหรือคำค้นที่ต้องการ');
      return;
    }
    openRfq({
      product: easy.product.trim(),
      quantity: easy.quantity ? `${easy.quantity} ${easy.unit}` : '',
      note: easy.description.trim(),
    });
  };

  return (
    <main className="home">
      {/* HERO + SEARCH */}
      <section className="hero">
        <div className="container">
          <div className="hero-tabs" role="tablist" aria-label="Search mode">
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
                aria-label="Search products, suppliers or buyer demand"
              />
            </div>
            <div className="hero-search__foot">
              <button
                type="button"
                className="hero-search__image"
                onClick={() =>
                  showToast('Image Search เป็นตัวอย่างในเดโม — กรุณาพิมพ์ชื่อสินค้าหรือส่งรูปผ่านแบบฟอร์ม RFQ')
                }
              >
                <Camera size={16} /> Image Search
              </button>
              <button type="submit" className="hero-search__submit">
                <Search size={17} /> Search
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
                    <span className={`suggest-kind ${s.kind === 'RFQ' ? 'suggest-kind--rfq' : ''}`}>{s.kind}</span>
                    <span>{s.label}</span>
                    <ArrowUpRight size={14} />
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="hero-grid">
            <aside className="cat-panel" aria-label="Categories">
              <div className="cat-panel__head">
                <span>
                  <Sparkles size={15} /> Categories
                </span>
                <button type="button" onClick={() => navigate('/buyer-leads')}>
                  All leads
                </button>
              </div>
              <ul>
                {heroCategories.map((c) => (
                  <li key={c.label}>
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
            </aside>

            <article className="promo promo--prefab">
              <Photo
                src="/assets/photos/hero-prefab.jpg"
                alt="Prefabricated container house in a green landscape"
                className="promo__bg"
                loading="eager"
                icon={Globe2}
              />
              <div className="promo__shade" />
              <div className="promo__content">
                <span className="promo__eyebrow">Discover</span>
                <h2>
                  Prefabricated
                  <br />
                  Container House
                </h2>
                <p>Factory-direct modular homes, delivered and installed.</p>
                <button type="button" className="promo__cta" onClick={() => openRfq({ product: 'Prefabricated Container House', category: 'Construction & Decoration' })}>
                  Source Now <ArrowRight size={14} />
                </button>
              </div>
              <span className="promo__tag">
                <BadgeCheck size={14} /> Verified factories
              </span>
            </article>

            <article className="promo promo--prime">
              <Photo
                src="/assets/photos/prime-collection.jpg"
                alt="Ergonomic office chair and workstation collection"
                className="promo__bg promo__bg--prime"
                loading="eager"
                icon={Star}
              />
              <div className="promo__prime-shade" />
              <div className="promo__content">
                <span className="promo__eyebrow promo__eyebrow--light">Curated for teams</span>
                <h2>Prime Collection</h2>
                <p>Workspace essentials at group-buy prices.</p>
                <button type="button" className="promo__cta promo__cta--light" onClick={() => openRfq({ product: 'Ergonomic office furniture & workspace essentials', category: 'Furniture' })}>
                  Get Started <ArrowRight size={14} />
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

          <div className="live-strip">
            <div className="live-strip__label">
              <span className="live-dot" />
              <div>
                <strong>Live buyer demand</strong>
                <small>ตรวจสอบล่าสุด 30 ธ.ค. 2026</small>
              </div>
            </div>
            <div className="live-strip__items">
              {leads.slice(0, 3).map((l) => (
                <Link key={l.id} to={`/buyer-leads?lead=${l.id}`} className="live-chip">
                  <span className="live-chip__flag">{l.countryCode}</span>
                  <span>
                    <strong>{l.product}</strong>
                    <small>
                      {l.buyerCountry} · {l.quantity}
                    </small>
                  </span>
                  <em>{l.score}</em>
                </Link>
              ))}
            </div>
            <Link to="/buyer-leads" className="live-strip__all">
              All {leads.length} leads <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* TRENDING */}
      <section className="section section--trending" id="trending">
        <div className="container">
          <div className="card trending-card">
            <div className="section-head section-head--inline">
              <h2>Selected Trending Products</h2>
              <Link to="/suppliers" className="text-link">
                Source these products <ArrowRight size={14} />
              </Link>
            </div>
            <div className="trending-grid">
              {trendingProducts.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  className="trend-item"
                  onClick={() => openRfq({ product: t.name, note: `สนใจสินค้าในกลุ่ม ${t.name} — ต้องการใบเสนอราคาและข้อมูลผู้ผลิต` })}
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

      {/* CATEGORY BLOCKS */}
      <section className="section section--categories">
        <div className="container category-blocks">
          {categoryBlocks.map((block) => (
            <article key={block.id} id={block.id} className="category-block">
              <div className={`category-hero category-hero--${block.tone}`}>
                <div className="category-hero__text">
                  <h2>{block.title}</h2>
                  <p>{block.blurb}</p>
                  <button type="button" className="category-hero__cta" onClick={() => openRfq({ product: block.title, category: block.title })}>
                    Source Now <ArrowRight size={13} />
                  </button>
                </div>
                <div className="category-hero__img">
                  <Photo src={block.heroImage} alt={block.title} icon={block.heroIcon} />
                </div>
              </div>
              <div className="product-grid">
                {block.items.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className="product-card"
                    onClick={() =>
                      openRfq({
                        product: item.name,
                        category: block.title,
                        note: `สนใจ ${item.name} — ต้องการใบเสนอราคา MOQ และข้อมูลผู้ผลิตที่ผ่านการตรวจสอบ`,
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
        </div>
      </section>

      {/* EASY SOURCING */}
      <section className="section section--easy" id="easy-sourcing">
        <div className="container">
          <div className="easy-banner">
            <Photo
              src="/assets/photos/easy-sourcing.jpg"
              alt="Buyer working on a laptop"
              className="easy-banner__bg"
              icon={Users}
            />
            <div className="easy-banner__overlay" />
            <div className="easy-banner__copy">
              <span className="eyebrow eyebrow--red">One request. Multiple verified quotes.</span>
              <h2>EASY SOURCING</h2>
              <p>
                Tell us what you need to buy. We match your requirement with suitable manufacturers, compare quotes
                and samples, and keep every step transparent.
              </p>
              <ul>
                <li>
                  <Check size={15} /> One request, multiple competitive quotes
                </li>
                <li>
                  <Check size={15} /> Verified suppliers matched to your spec
                </li>
                <li>
                  <Check size={15} /> Quotation comparison and sample follow-up
                </li>
              </ul>
              <Link to="/trade-desk#negotiation" className="easy-banner__learn">
                Learn how we negotiate <ArrowRight size={15} />
              </Link>
            </div>

            <form className="easy-form" onSubmit={handleEasySubmit}>
              <div className="easy-form__head">
                <h3>Want to get quotations?</h3>
                <span>Free RFQ draft</span>
              </div>
              <label>
                <span>Product Name or Keywords *</span>
                <input
                  value={easy.product}
                  onChange={(e) => setEasy({ ...easy, product: e.target.value })}
                  placeholder="e.g. Red lentils, solar panels, kraft boxes"
                />
              </label>
              <label>
                <span>Product Description</span>
                <textarea
                  rows={2}
                  value={easy.description}
                  onChange={(e) => setEasy({ ...easy, description: e.target.value })}
                  placeholder="Specification, grade, certification, packaging…"
                />
              </label>
              <div className="easy-form__row">
                <label>
                  <span>Purchase Quantity</span>
                  <input
                    value={easy.quantity}
                    onChange={(e) => setEasy({ ...easy, quantity: e.target.value })}
                    placeholder="e.g. 1"
                  />
                </label>
                <label>
                  <span>Unit</span>
                  <select value={easy.unit} onChange={(e) => setEasy({ ...easy, unit: e.target.value })}>
                    <option>Piece(s)</option>
                    <option>20-ft container</option>
                    <option>40-ft container</option>
                    <option>Metric tons</option>
                    <option>Cartons</option>
                    <option>Sets</option>
                    <option>Bags</option>
                  </select>
                </label>
              </div>
              <button type="submit" className="easy-form__submit">
                Post Your Request Now <ArrowRight size={15} />
              </button>
              <p className="easy-form__note">
                <ShieldCheck size={13} /> Demo: ข้อมูลถูกบันทึกในเบราว์เซอร์ของคุณเพื่อสร้าง RFQ draft ไม่มีการส่งออกนอกเครื่อง
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* SECURED TRADING SERVICE */}
      <section className="section section--secured">
        <div className="container">
          <div className="secured-banner">
            <div className="secured-banner__icon">
              <ShieldCheck size={30} />
            </div>
            <div className="secured-banner__copy">
              <h2>Secured Trading Service</h2>
              <ul>
                <li>
                  <ShieldCheck size={14} /> Verified supplier onboarding
                </li>
                <li>
                  <ShieldCheck size={14} /> Milestone-based payments
                </li>
                <li>
                  <ShieldCheck size={14} /> Pre-shipment inspection support
                </li>
                <li>
                  <ShieldCheck size={14} /> Document checking before payment
                </li>
              </ul>
            </div>
            <Link to="/trade-desk#risk" className="secured-banner__cta">
              Learn More <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* SOURCING SOLUTIONS */}
      <section className="section section--solutions">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">Built for real orders</span>
            <h2>Sourcing Solutions &amp; Tailored Services</h2>
            <p>From first supplier contact to the container arriving at your port — one accountable partner.</p>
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

      {/* TRADE SHOWS */}
      <section className="section section--shows" id="trade-shows">
        <div className="container">
          <div className="section-head section-head--inline">
            <div>
              <h2>Trade Shows</h2>
              <p>List of trade shows where our sourcing desk will meet suppliers and buyers.</p>
            </div>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setEventOpen((v) => !v);
                showToast('Event dates are taken from the reference calendar — confirm with each organiser before booking.');
              }}
            >
              {eventOpen ? 'Hide details' : 'View More'} <ChevronRight size={14} />
            </button>
          </div>

          <div className="shows-grid">
            <article className="show-feature">
              <Photo
                src="/assets/photos/trade-show-feature.jpg"
                alt="Shanghai skyline"
                className="show-feature__bg"
                icon={Globe2}
              />
              <div className="show-feature__shade" />
              <div className="show-feature__content">
                <div className="show-feature__top">
                  <span className="show-feature__badge">
                    <Star size={13} /> Featured sourcing trip
                  </span>
                  <span className="show-feature__date">March 1–4, 2027</span>
                </div>
                <div className="show-feature__main">
                  <span className="show-feature__no">35th</span>
                  <h3>East China Fair</h3>
                  <p>Shanghai New International Expo Centre (SNIEC)</p>
                </div>
                <div className="show-feature__foot">
                  <span>
                    <MapPin size={14} /> Shanghai, China
                  </span>
                  <button
                    type="button"
                    onClick={() => openRfq({ product: 'Sourcing trip — East China Fair 2027', note: 'สนใจเข้าร่วมคณะ sourcing ที่ East China Fair 2027 (1–4 มี.ค. 2027, SNIEC) — ต้องการข้อมูลโรงแรม/นัดหมายโรงงาน' })}
                  >
                    Plan a sourcing visit <ArrowRight size={14} />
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
                    aria-label={`Add ${show.name} to my sourcing plan`}
                    onClick={() => openRfq({ product: `Sourcing trip — ${show.name}`, note: `${show.date} · ${show.location}` })}
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </article>
              ))}
              {eventOpen && (
                <div className="show-note">
                  <strong>Before you book:</strong> verify dates, venue and exhibitor lists with each organiser. We can
                  pre-book supplier meetings and a bilingual interpreter once your target product list is confirmed.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* HOT ITEMS */}
      <section className="section section--hot">
        <div className="container">
          <div className="section-head section-head--inline">
            <h2>Hot Items</h2>
            <Link to="/buyer-leads" className="text-link">
              See what buyers are requesting <ArrowRight size={14} />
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

      {/* CLOSING CTA */}
      <section className="section section--closing">
        <div className="container">
          <div className="closing-cta">
            <div>
              <span className="eyebrow eyebrow--light">
                <TrendingUp size={14} /> Your next order starts with a verified signal
              </span>
              <h2>Stop guessing who is buying. Start with the evidence.</h2>
              <p>
                Open the live buyer report with source links, risk flags, cost calculator and English outreach
                templates — then let us help you run the first test order.
              </p>
            </div>
            <div className="closing-cta__actions">
              <Link to="/buyer-leads" className="btn btn--white btn--lg">
                <Eye size={17} /> View {leads.length} Buyer Leads
              </Link>
              <button type="button" className="btn btn--outline-light btn--lg" onClick={() => openRfq()}>
                <FilePlus2 size={17} /> Post My RFQ
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
