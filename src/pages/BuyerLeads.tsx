import { useEffect, useMemo, useState, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  Clock3,
  CreditCard,
  ExternalLink,
  FileText,
  Filter,
  Globe2,
  Info,
  LockKeyhole,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Target,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react';
import LeadDetailModal from '../components/LeadDetailModal';
import EmailModal from '../components/EmailModal';
import { FOUND_DATE, leads, type Lead, type Verification } from '../data/leads';
import { localizeLead } from '../data/leadsEn';
import { useAdminData } from '../admin/AdminDataContext';
import { LEAD_CATEGORY_MAP, LEAD_SUBCATEGORY_MAP, LEGACY_CATEGORY_ALIAS } from '../admin/defaultData';
import { daysAgo, flagEmoji, formatDateEn, formatDateTh } from '../lib/format';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';

type SortKey = 'score' | 'newest';
type UiLead = Lead & { subcategoryId?: string; subcategoryLabel?: string };

function VBadge({ lead, short = false }: { lead: Lead; short?: boolean }) {
  const { tx } = useI18n();
  if (lead.verification === 'verified') {
    return (
      <span className="vbadge vbadge--verified">
        <ShieldCheck size={13} /> {short ? tx('Verified', 'ยืนยันแล้ว') : tx('Platform verified', 'แพลตฟอร์มยืนยัน')}
      </span>
    );
  }
  if (lead.verification === 'pending') {
    return (
      <span className="vbadge vbadge--pending">
        <AlertTriangle size={13} /> {short ? tx('Pending', 'รอตรวจสอบ') : tx('Need verification', 'ต้องตรวจสอบ')}
      </span>
    );
  }
  return (
    <span className="vbadge vbadge--risk">
      <ShieldAlert size={13} />{' '}
      {lead.status === 'expired' ? tx('Expired · risk', 'หมดอายุ · เสี่ยง') : tx('High risk', 'ความเสี่ยงสูง')}
    </span>
  );
}

export default function BuyerLeads() {
  const { showToast, openRfq } = useApp();
  const { lang, tx } = useI18n();
  const { categories, leadMeta } = useAdminData();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const visibleLeads = useMemo<UiLead[]>(
    () =>
      leads
        .filter((l) => !leadMeta[l.id]?.hidden)
        .map((l) => {
          const localized = localizeLead(l, lang);
          const categoryId = LEAD_CATEGORY_MAP[l.category] || l.category;
          const cat = categoryById.get(categoryId);
          const subId = LEAD_SUBCATEGORY_MAP[l.id] || '';
          const sub = cat?.subcategories.find((s) => s.id === subId);
          return {
            ...localized,
            category: categoryId,
            categoryLabel: cat ? (lang === 'th' ? cat.nameTh : cat.nameEn) : localized.categoryLabel,
            subcategoryId: subId,
            subcategoryLabel: sub ? (lang === 'th' ? sub.nameTh : sub.nameEn) : '',
          };
        }),
    [lang, categoryById, leadMeta],
  );

  const categoryOptions = useMemo(
    () =>
      categories
        .filter((c) => visibleLeads.some((l) => l.category === c.id))
        .map((c) => ({ value: c.id, label: lang === 'th' ? c.nameTh : c.nameEn })),
    [categories, visibleLeads, lang],
  );

  const qParam = searchParams.get('q') || '';
  const categoryParamRaw = searchParams.get('category') || 'all';
  const categoryParam = categoryParamRaw === 'all' ? 'all' : LEGACY_CATEGORY_ALIAS[categoryParamRaw] || categoryParamRaw;
  const subParam = searchParams.get('sub') || 'all';
  const leadParam = searchParams.get('lead');

  const [query, setQuery] = useState(qParam);
  const [verification, setVerification] = useState<'all' | Verification>('all');
  const [category, setCategory] = useState(categoryParam);
  const [subcategory, setSubcategory] = useState(subParam);
  const [source, setSource] = useState<'all' | Lead['sourceName']>('all');
  const [sort, setSort] = useState<SortKey>('score');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [emailLead, setEmailLead] = useState<Lead | null>(null);

  useEffect(() => {
    document.title = tx(
      'Buyer Leads — Live RFQ Report | ShopP2P',
      'ประกาศซื้อ — รายงาน RFQ ล่าสุด | ShopP2P',
    );
  }, [lang, tx]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('shopp2p_pipeline') || '[]');
      if (Array.isArray(stored)) setSaved(stored);
    } catch {
      setSaved([]);
    }
  }, []);

  useEffect(() => {
    setQuery(qParam);
  }, [qParam]);

  useEffect(() => {
    setCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    setSubcategory(subParam);
  }, [subParam]);

  useEffect(() => {
    if (!leadParam) return;
    const lead = leads.find((l) => l.id === leadParam);
    if (lead) {
      setSelectedId(lead.id);
      setVerification('all');
      setCategory('all');
      setSubcategory('all');
      setSource('all');
      setQuery('');
      setSavedOnly(false);
    }
  }, [leadParam]);

  const toggleSave = (id: string) => {
    const willSave = !saved.includes(id);
    const next = willSave ? [...saved, id] : saved.filter((x) => x !== id);
    setSaved(next);
    try {
      localStorage.setItem('shopp2p_pipeline', JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
    showToast(
      willSave
        ? tx('Saved to your pipeline — stored in this browser.', 'บันทึกใน Pipeline แล้ว — รายการจะคงอยู่ในเบราว์เซอร์นี้')
        : tx('Removed from your pipeline.', 'นำออกจาก Pipeline แล้ว'),
    );
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = visibleLeads.filter((l) => {
      if (verification !== 'all' && l.verification !== verification) return false;
      if (category !== 'all' && l.category !== category) return false;
      if (subcategory !== 'all' && l.subcategoryId !== subcategory) return false;
      if (source !== 'all' && l.sourceName !== source) return false;
      if (savedOnly && !saved.includes(l.id)) return false;
      if (!term) return true;
      return `${l.product} ${l.productTh} ${l.buyerCountry} ${l.categoryLabel} ${l.subcategoryLabel || ''} ${l.buyerName} ${l.summary} ${l.quantity}`
        .toLowerCase()
        .includes(term);
    });
    list = [...list].sort((a, b) => {
      if (sort === 'newest') {
        return b.postedDate.localeCompare(a.postedDate) || b.score - a.score;
      }
      return b.score - a.score || b.postedDate.localeCompare(a.postedDate);
    });
    return list;
  }, [visibleLeads, query, verification, category, subcategory, source, savedOnly, saved, sort]);

  const subcategoryOptions = useMemo(() => {
    if (category === 'all') return [];
    const cat = categoryById.get(category);
    if (!cat) return [];
    return cat.subcategories
      .map((sub) => ({
        value: sub.id,
        label: lang === 'th' ? sub.nameTh : sub.nameEn,
        count: visibleLeads.filter((l) => l.category === category && l.subcategoryId === sub.id).length,
      }))
      .filter((s) => s.count > 0);
  }, [category, categoryById, visibleLeads, lang]);

  const stats = useMemo(
    () => ({
      total: visibleLeads.length,
      categoryCount: new Set(visibleLeads.map((l) => l.category)).size,
      verifiedActive: visibleLeads.filter((l) => l.verification === 'verified' && l.status === 'active').length,
      pending: visibleLeads.filter((l) => l.verification === 'pending').length,
      flagged: visibleLeads.filter((l) => l.verification === 'risk').length,
    }),
    [visibleLeads],
  );

  const selectedLead = selectedId ? visibleLeads.find((l) => l.id === selectedId) || null : null;
  const selectedRank = selectedLead ? visibleLeads.findIndex((l) => l.id === selectedLead.id) + 1 : 0;

  const closeDetail = () => {
    setSelectedId(null);
    if (leadParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('lead');
      setSearchParams(next, { replace: true });
    }
  };

  const clearCategoryFilter = (value: string) => {
    setCategory(value);
    setSubcategory('all');
  };

  const clearFilters = () => {
    setQuery('');
    setVerification('all');
    setCategory('all');
    setSubcategory('all');
    setSource('all');
    setSavedOnly(false);
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('category');
    next.delete('sub');
    next.delete('lead');
    setSearchParams(next, { replace: true });
  };

  const onRowKey = (e: KeyboardEvent<HTMLTableRowElement>, id: string) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedId(id);
    }
  };

  const filterChips: { id: 'all' | Verification; label: string; count: number }[] = [
    { id: 'all', label: tx('All', 'ทั้งหมด'), count: visibleLeads.length },
    { id: 'verified', label: tx('Platform verified', 'แพลตฟอร์มยืนยัน'), count: visibleLeads.filter((l) => l.verification === 'verified').length },
    { id: 'pending', label: tx('Need verification', 'ต้องตรวจสอบ'), count: visibleLeads.filter((l) => l.verification === 'pending').length },
    { id: 'risk', label: tx('Risk / expired', 'เสี่ยง / หมดอายุ'), count: visibleLeads.filter((l) => l.verification === 'risk').length },
  ];

  const activeFilterCount =
    (verification !== 'all' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (subcategory !== 'all' ? 1 : 0) +
    (source !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0) +
    (savedOnly ? 1 : 0);

  return (
    <main className="leads-page">
      <section className="page-hero page-hero--leads">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{tx('Home', 'หน้าแรก')}</Link>
            <span>/</span>
            <span>{tx('Buyer Leads', 'ประกาศซื้อ')}</span>
          </nav>
          <div className="page-hero__grid">
            <div className="page-hero__copy">
              <span className="eyebrow eyebrow--light">
                <TrendingUp size={14} />{' '}
                {tx(
                  `Global buyer intelligence · last checked ${formatDateEn(FOUND_DATE)}`,
                  `ข้อมูลผู้ซื้อทั่วโลก · ตรวจสอบล่าสุด ${formatDateTh(FOUND_DATE)}`,
                )}
              </span>
              <h1>
                {tx('Global Buyer Leads', 'ประกาศความต้องการซื้อทั่วโลก')}
                <small>
                  {tx(
                    'Curated buying requests with direct links to the original sources',
                    'ตารางประกาศความต้องการซื้อที่คัดสรรพร้อมลิงก์ต้นฉบับ',
                  )}
                </small>
              </h1>
              <p>
                {tx(
                  'Ranked by opportunity potential using requirement clarity, freshness, order-size fit, payment security and the platform verification status — no company names, emails or orders are invented.',
                  'เรียงลำดับจากโอกาสที่เป็นไปได้สูงสุด โดยพิจารณาความชัดเจนของความต้องการ ความสดใหม่ ขนาดออร์เดอร์ ความปลอดภัยของการชำระเงิน และสถานะการตรวจสอบบนแพลตฟอร์ม — ไม่มีการแต่งชื่อบริษัท อีเมล หรือคำสั่งซื้อขึ้นเอง',
                )}
              </p>
              <div className="page-hero__actions">
                <a href="#lead-table" className="btn btn--white">
                  <Filter size={16} /> {tx('View ranked table', 'ดูตารางจัดอันดับ')}
                </a>
                <a href="#methodology" className="btn btn--outline-light">
                  <ShieldCheck size={16} /> {tx('Verification & scoring method', 'วิธีตรวจสอบและให้คะแนน')}
                </a>
              </div>
              <div className="page-hero__meta">
                <span>
                  <Clock3 size={14} /> {tx('Search date:', 'วันที่ค้นหา:')} {lang === 'th' ? formatDateTh(FOUND_DATE) : formatDateEn(FOUND_DATE)}
                </span>
                <span>
                  <Globe2 size={14} /> {tx('Sources: go4WorldBusiness + Freshdi', 'แหล่งข้อมูล: go4WorldBusiness + Freshdi')}
                </span>
                <span>
                  <LockKeyhole size={14} /> {tx('No contact details invented', 'ไม่มีข้อมูลติดต่อใดถูกสร้างขึ้น')}
                </span>
              </div>
            </div>

            <div className="hero-stats" aria-label={tx('Report summary', 'สรุปรายงาน')}>
              <div className="stat-card">
                <span>{tx('Curated listings', 'ประกาศที่คัดสรร')}</span>
                <strong>{stats.total}</strong>
                <small>
                  {tx(
                    `Across ${stats.categoryCount} product categories`,
                    `ใน ${stats.categoryCount} หมวดสินค้า`,
                  )}
                </small>
              </div>
              <div className="stat-card stat-card--green">
                <span>{tx('Platform verified', 'แพลตฟอร์มยืนยัน')}</span>
                <strong>{stats.verifiedActive}</strong>
                <small>{tx('KYC still required before contracting', 'ยังต้องทำ KYC ก่อนทำธุรกรรม')}</small>
              </div>
              <div className="stat-card stat-card--amber">
                <span>{tx('Needs identity check', 'ต้องตรวจสอบตัวตน')}</span>
                <strong>{stats.pending}</strong>
                <small>{tx('Insufficient data / unverified account', 'ข้อมูลไม่พอ / บัญชีไม่ผ่านการยืนยัน')}</small>
              </div>
              <div className="stat-card stat-card--red">
                <span>{tx('Flagged', 'ติดธงความเสี่ยง')}</span>
                <strong>{stats.flagged}</strong>
                <small>{tx('Includes expired listings', 'รวมประกาศที่หมดอายุแล้ว')}</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="leads-body" id="lead-table">
        <div className="container">
          <div className="callout callout--amber">
            <Info size={20} />
            <div>
              {lang === 'th' ? (
                <>
                  <strong>อ่านก่อนติดต่อ:</strong> ทุกแถวคือประกาศสาธารณะ ณ วันที่ค้นหา ไม่ใช่การรับรองจาก ShopP2P
                  และไม่ใช่รายชื่อที่เราไปสอบถามมาเอง ผู้ซื้อส่วนใหญ่ถูกปิดชื่อบางส่วนและไม่แสดงอีเมล/เบอร์โทรบนหน้าเว็บ —
                  ต้องส่งข้อความผ่านแพลตฟอร์มต้นทาง (อาจต้องสมัครสมาชิกหรือซื้อแพ็กเกจ) ราคา ปริมาณ และสถานะอาจเปลี่ยนได้ทุกวัน
                  โปรดตรวจสอบซ้ำที่ลิงก์ต้นฉบับก่อนเสนอราคา
                </>
              ) : (
                <>
                  <strong>Read before contacting:</strong> every row is a public listing as at the search date. It is not an
                  endorsement by ShopP2P and not a buyer we have pre-qualified. Most buyer names are partially masked and no
                  email/phone is shown publicly — you must message through the source platform (account or paid plan may be
                  required). Prices, quantities and status change daily; re-check the original listing before quoting.
                </>
              )}
            </div>
            <a href="#access" className="callout__link">
              {tx('Fees & access', 'ดูค่าใช้จ่าย')} <ArrowRight size={14} />
            </a>
          </div>

          <div className="toolbar">
            <div className="toolbar__search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={tx(
                  'Search product, country or category — e.g. lentils, solar, packaging…',
                  'ค้นหาสินค้า ประเทศ หรือหมวด เช่น lentils, solar, packaging…',
                )}
                aria-label={tx('Search buyer leads', 'ค้นหาประกาศซื้อ')}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label={tx('Clear search', 'ล้างการค้นหา')}>
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="toolbar__selects">
              <label className="select-wrap">
                <span className="sr-only">{tx('Category', 'หมวดสินค้า')}</span>
                <select value={category} onChange={(e) => clearCategoryFilter(e.target.value)}>
                  <option value="all">{tx('All categories', 'ทุกหมวดสินค้า')}</option>
                  {categoryOptions.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">{tx('Subcategory', 'หมวดย่อย')}</span>
                <select
                  value={subcategoryOptions.some((s) => s.value === subcategory) ? subcategory : 'all'}
                  onChange={(e) => setSubcategory(e.target.value)}
                  disabled={category === 'all' || subcategoryOptions.length === 0}
                  title={category === 'all' ? tx('Choose a category first to filter by subcategory', 'เลือกหมวดหมู่หลักก่อนเพื่อกรองตามหมวดย่อย') : undefined}
                >
                  <option value="all">{tx('All subcategories', 'ทุกหมวดย่อย')}</option>
                  {subcategoryOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label} ({s.count})
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">{tx('Source', 'แพลตฟอร์ม')}</span>
                <select value={source} onChange={(e) => setSource(e.target.value as typeof source)}>
                  <option value="all">{tx('All platforms', 'ทุกแพลตฟอร์ม')}</option>
                  <option value="go4WorldBusiness">go4WorldBusiness</option>
                  <option value="Freshdi">Freshdi</option>
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">{tx('Sort', 'เรียงลำดับ')}</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                  <option value="score">{tx('Sort by opportunity score', 'เรียงตามคะแนนโอกาส')}</option>
                  <option value="newest">{tx('Sort by newest first', 'เรียงตามวันที่ล่าสุด')}</option>
                </select>
                <ChevronDown size={14} />
              </label>
              <button
                type="button"
                className={`saved-toggle ${savedOnly ? 'is-active' : ''}`}
                onClick={() => setSavedOnly((v) => !v)}
                disabled={saved.length === 0 && !savedOnly}
                title={saved.length === 0 ? tx('Bookmark a row first to use this filter', 'กดไอคอนบุ๊กมาร์กในตารางเพื่อบันทึกก่อน') : undefined}
              >
                <Bookmark size={15} /> {tx('Saved only', 'เฉพาะที่บันทึก')} ({saved.length})
              </button>
            </div>
          </div>

          <div className="chips-row">
            {filterChips.map((chip) => (
              <button
                key={chip.id}
                type="button"
                className={`filter-chip ${verification === chip.id ? 'is-active' : ''} ${
                  chip.id === 'risk' ? 'filter-chip--risk' : ''
                } ${chip.id === 'pending' ? 'filter-chip--pending' : ''} ${
                  chip.id === 'verified' ? 'filter-chip--verified' : ''
                }`}
                onClick={() => setVerification(chip.id)}
              >
                {chip.label} <em>{chip.count}</em>
              </button>
            ))}
            {activeFilterCount > 0 && (
              <button type="button" className="clear-filters" onClick={clearFilters}>
                <X size={14} /> {tx('Clear filters', 'ล้างตัวกรอง')} ({activeFilterCount})
              </button>
            )}
            <div className="result-meta">
              {lang === 'th' ? (
                <>
                  แสดง <strong>{filtered.length}</strong> จาก {visibleLeads.length} รายการ ·{' '}
                  {sort === 'score' ? 'คะแนนโอกาสมาก → น้อย' : 'ประกาศล่าสุด → เก่าสุด'}
                </>
              ) : (
                <>
                  Showing <strong>{filtered.length}</strong> of {visibleLeads.length} listings ·{' '}
                  {sort === 'score' ? 'highest score first' : 'newest first'}
                </>
              )}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">
                <Search size={28} />
              </div>
              <h3>{tx('No listings match your filters', 'ไม่พบประกาศที่ตรงกับเงื่อนไข')}</h3>
              <p>
                {tx(
                  'Try a broader keyword such as “pulses”, “solar” or “packaging”, or clear the filters to see all listings — we never fabricate rows to fill results.',
                  'ลองค้นหาด้วยคำที่กว้างขึ้น เช่น “pulses”, “solar”, “packaging” หรือล้างตัวกรองเพื่อดูทั้งหมด — เราไม่สร้างรายการสมมติเพื่อเติมผลลัพธ์',
                )}
              </p>
              <div>
                <button type="button" className="btn btn--primary" onClick={clearFilters}>
                  <RefreshCw size={16} /> {tx('Clear all filters', 'ล้างตัวกรองทั้งหมด')}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => openRfq({ product: query || '' })}>
                  <Target size={16} /> {tx('Create an RFQ for this product', 'สร้าง RFQ สำหรับสินค้านี้')}
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="leads-table-wrap">
                <table className="leads-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>{tx('Product / buying need', 'สินค้า / ความต้องการซื้อ')}</th>
                      <th>{tx('Buyer & country', 'ผู้ซื้อ & ประเทศ')}</th>
                      <th>{tx('Quantity & terms', 'ปริมาณ & เงื่อนไข')}</th>
                      <th>{tx('Verification', 'การตรวจสอบ')}</th>
                      <th>{tx('Opportunity score', 'คะแนนโอกาส')}</th>
                      <th>{tx('Posted', 'ประกาศเมื่อ')}</th>
                      <th>
                        <span className="sr-only">{tx('Actions', 'การทำงาน')}</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((l) => {
                      const globalRank = visibleLeads.findIndex((x) => x.id === l.id) + 1;
                      const isSaved = saved.includes(l.id);
                      const days = daysAgo(l.postedDate);
                      return (
                        <tr
                          key={l.id}
                          className={l.status === 'expired' ? 'is-expired' : ''}
                          tabIndex={0}
                          onClick={() => setSelectedId(l.id)}
                          onKeyDown={(e) => onRowKey(e, l.id)}
                        >
                          <td>
                            <span className={`rank-pill ${globalRank <= 3 ? 'rank-pill--top' : ''}`}>{globalRank}</span>
                          </td>
                          <td>
                            <div className="lead-product">
                              <strong>{l.product}</strong>
                              <small>
                                {(lang === 'th' ? `${l.productTh} · ` : '') + l.categoryLabel}
                                {l.subcategoryLabel ? ` › ${l.subcategoryLabel}` : ''}
                              </small>
                            </div>
                          </td>
                          <td>
                            <div className="lead-country">
                              <span className="flag">{flagEmoji(l.countryCode)}</span>
                              <div>
                                <strong>{l.buyerCountry}</strong>
                                <small>{l.buyerName}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="lead-terms">
                              <strong>{l.quantity}</strong>
                              <small>
                                {l.tradeTerm} · {l.paymentTerm}
                              </small>
                            </div>
                          </td>
                          <td>
                            <VBadge lead={l} />
                            <small className="source-mini">
                              {l.sourceName} {l.sourceId.length < 8 ? `#${l.sourceId}` : ''}
                            </small>
                          </td>
                          <td>
                            <div className="score-cell">
                              <strong>{l.score}</strong>
                              <div className="score-mini">
                                <span style={{ width: `${l.score}%` }} />
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="lead-date">
                              <strong>{lang === 'th' ? formatDateTh(l.postedDate) : formatDateEn(l.postedDate)}</strong>
                              <small>{days === 0 ? tx('Today', 'วันนี้') : tx(`${days} days ago`, `${days} วันก่อน`)}</small>
                            </div>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className={`icon-btn icon-btn--sm ${isSaved ? 'is-saved' : ''}`}
                                aria-label={isSaved ? tx('Remove from pipeline', 'นำออกจาก Pipeline') : tx('Save to pipeline', 'บันทึกใน Pipeline')}
                                title={isSaved ? tx('Remove from pipeline', 'นำออกจาก Pipeline') : tx('Save to pipeline', 'บันทึกใน Pipeline')}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleSave(l.id);
                                }}
                              >
                                {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                              </button>
                              <a
                                className="icon-btn icon-btn--sm"
                                href={l.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                                aria-label={tx('Open original listing', 'เปิดประกาศต้นฉบับ')}
                                title={tx('Open original listing', 'เปิดประกาศต้นฉบับ')}
                                onClick={(e) => e.stopPropagation()}
                              >
                                <ExternalLink size={16} />
                              </a>
                              <button
                                type="button"
                                className="row-view"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setSelectedId(l.id);
                                }}
                              >
                                {tx('View details', 'ดูรายละเอียด')} <ArrowRight size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="lead-cards">
                {filtered.map((l) => {
                  const globalRank = visibleLeads.findIndex((x) => x.id === l.id) + 1;
                  const isSaved = saved.includes(l.id);
                  return (
                    <article
                      key={l.id}
                      className={`lead-card ${l.status === 'expired' ? 'is-expired' : ''}`}
                      onClick={() => setSelectedId(l.id)}
                    >
                      <div className="lead-card__top">
                        <span className={`rank-pill ${globalRank <= 3 ? 'rank-pill--top' : ''}`}>{globalRank}</span>
                        <VBadge lead={l} />
                        <div className="lead-card__score">
                          <strong>{l.score}</strong>
                          <small>/100</small>
                        </div>
                      </div>
                      <h3>{l.product}</h3>
                      <p className="lead-card__th">
                        {lang === 'th' ? `${l.productTh} · ${l.categoryLabel}` : l.categoryLabel}
                        {l.subcategoryLabel ? ` › ${l.subcategoryLabel}` : ''}
                      </p>
                      <div className="lead-card__facts">
                        <span>
                          {flagEmoji(l.countryCode)} {l.buyerCountry}
                        </span>
                        <span>{l.quantity}</span>
                        <span>
                          {l.tradeTerm} · {l.paymentTerm}
                        </span>
                      </div>
                      <div className="lead-card__foot">
                        <small>
                          {l.sourceName} · {lang === 'th' ? formatDateTh(l.postedDate) : formatDateEn(l.postedDate)}
                        </small>
                        <div>
                          <button
                            type="button"
                            className={`icon-btn icon-btn--sm ${isSaved ? 'is-saved' : ''}`}
                            aria-label={isSaved ? tx('Remove from pipeline', 'นำออกจาก Pipeline') : tx('Save to pipeline', 'บันทึกใน Pipeline')}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSave(l.id);
                            }}
                          >
                            {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                          </button>
                          <button type="button" className="row-view">
                            {tx('View details', 'ดูรายละเอียด')} <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </>
          )}

          <div className="table-note">
            <ShieldAlert size={16} />
            <p>
              {lang === 'th' ? (
                <>
                  <strong>หมายเหตุด้านความปลอดภัย:</strong> อย่าโอนเงินหรือเปิดเผยข้อมูลบริษัท/ธนาคารก่อนยืนยันนิติบุคคล คู่สัญญา และบัญชีผู้รับเงิน
                  หากพบการเรียกเก็บ “ค่าธรรมเนียมประมูล” “ค่าเอกสาร” หรือ “ค่าประกัน” ล่วงหน้าโดยไม่เกี่ยวกับสัญญาซื้อขาย ให้ถือเป็นสัญญาณอันตราย
                </>
              ) : (
                <>
                  <strong>Safety note:</strong> never transfer money or share company/bank details before verifying the legal
                  entity, contract party and beneficiary account. Any request for an upfront “tender fee”, “document fee” or
                  “guarantee” unrelated to the sale contract should be treated as a red flag.
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* ACCESS & FEES */}
      <section className="section section--access" id="access">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <CreditCard size={14} /> {tx('Do I need an account or paid plan?', 'สมัครหรือเสียค่าใช้จ่ายก่อนหรือไม่?')}
            </span>
            <h2>{tx('Sources, costs and access limits', 'แหล่งที่มา ค่าใช้จ่าย และข้อจำกัดในการเข้าถึง')}</h2>
            <p>
              {lang === 'th' ? (
                <>
                  เราใช้เฉพาะประกาศที่ดูได้สาธารณะโดยไม่ต้องล็อกอินในการจัดทำรายงานนี้ แต่การตอบกลับหรือขอข้อมูลติดต่อผู้ซื้อจริง
                  มักต้องมีบัญชีหรือแพ็กเกจบนแพลตฟอร์มต้นทาง ตัวเลขด้านล่างตรวจสอบเมื่อ {formatDateTh(FOUND_DATE)}
                </>
              ) : (
                <>
                  This report uses only listings that are publicly viewable without logging in. Replying or obtaining a buyer’s
                  contact details usually requires an account or paid plan on the source platform. Figures below were checked on{' '}
                  {formatDateEn(FOUND_DATE)}.
                </>
              )}
            </p>
          </div>

          <div className="access-grid">
            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--blue">
                    {tx('Used for 10 listings in this report', 'ใช้กับ 10 รายการในรายงาน')}
                  </span>
                  <h3>go4WorldBusiness</h3>
                </div>
                <a href="https://www.go4worldbusiness.com/pricing" target="_blank" rel="noreferrer" className="text-link">
                  {tx('View pricing', 'ดูราคา')} <ExternalLink size={13} />
                </a>
              </div>
              {lang === 'th' ? (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> สมัครสมาชิกฟรี และดู Buy Leads สาธารณะได้
                  </li>
                  <li>
                    <CreditCard size={16} /> แพ็กเกจพรีเมียม (ราคา ณ 30 ธ.ค. 2026): Silver <strong>$75/เดือน</strong>{' '}
                    (ชำระ 6 เดือนล่วงหน้า <strong>$449</strong>) · Gold <strong>$92/เดือน</strong> ($549/6 เดือน) · Gold+{' '}
                    <strong>$100/เดือน</strong> ($599/6 เดือน)
                  </li>
                  <li>
                    <LockKeyhole size={16} /> การติดต่อผู้ซื้อโดยตรงและตอบ Buy Lead ขึ้นอยู่กับสิทธิ์ของแพ็กเกจ (เช่น Silver 10 ครั้ง/วัน, Gold 50 ครั้ง/วัน)
                  </li>
                  <li>
                    <Info size={16} /> หน้า pricing ระบุว่าแพ็กเกจพรีเมียมไม่รับประกันคำสั่งซื้อ และมีเงื่อนไขคืนเงิน 60 วันตามข้อกำหนดของแพลตฟอร์ม
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> Free membership; public Buy Leads can be viewed without upgrading.
                  </li>
                  <li>
                    <CreditCard size={16} /> Premium plans (checked 30 Dec 2026): Silver <strong>$75/month</strong> ($449 paid
                    upfront for 6 months) · Gold <strong>$92/month</strong> ($549/6 months) · Gold+ <strong>$100/month</strong>{' '}
                    ($599/6 months).
                  </li>
                  <li>
                    <LockKeyhole size={16} /> Direct buyer contact and Buy Lead responses depend on your plan (e.g. Silver 10/day,
                    Gold 50/day).
                  </li>
                  <li>
                    <Info size={16} /> The pricing page states that premium membership does not guarantee orders and refers to a
                    60-day money-back guarantee under its terms.
                  </li>
                </ul>
              )}
              <p className="access-note">
                {tx(
                  'Advice: start with the free account, study the leads and only upgrade once you can see the lead quality and your capacity to respond.',
                  'คำแนะนำ: เริ่มจากสมัครฟรี ศึกษารายละเอียดก่อนซื้อแพ็กเกจ และอย่าจ่ายเงินจนกว่าจะเห็นคุณภาพของ lead และความพร้อมในการตอบกลับของคุณ',
                )}
              </p>
            </article>

            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--green">
                    {tx('Used for 3 listings in this report', 'ใช้กับ 3 รายการในรายงาน')}
                  </span>
                  <h3>Freshdi</h3>
                </div>
                <a href="https://freshdi.com/register?acc-type=Seller" target="_blank" rel="noreferrer" className="text-link">
                  {tx('Sign-up page', 'หน้าสมัคร')} <ExternalLink size={13} />
                </a>
              </div>
              {lang === 'th' ? (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> ดูรายละเอียด RFQ สาธารณะได้ และสมัครบัญชีผู้ขายฟรี
                  </li>
                  <li>
                    <LockKeyhole size={16} /> ต้องกด “Send Quotation” ผ่านแพลตฟอร์ม บางประกาศระบุว่าผู้ซื้อไม่อนุญาตให้แชร์ข้อมูลติดต่อโดยตรง
                  </li>
                  <li>
                    <CreditCard size={16} /> หน้าเว็บสาธารณะไม่แสดงราคาแพ็กเกจ/เครดิตที่ชัดเจน —{' '}
                    <strong>ตรวจสอบค่าบริการและการหักเครดิตก่อนชำระเงินทุกครั้ง</strong>
                  </li>
                  <li>
                    <Info size={16} /> Freshdi ระบุว่าข้อมูลบางส่วนอาจถูกรวบรวมโดย AI จากแหล่งสาธารณะ ดังนั้นต้องตรวจสอบตัวตนผู้ซื้อซ้ำ
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> Public RFQ details can be viewed; seller registration is free.
                  </li>
                  <li>
                    <LockKeyhole size={16} /> Quotes must be sent through the platform’s “Send Quotation” form; some listings state
                    that the buyer does not allow direct contact details to be shared.
                  </li>
                  <li>
                    <CreditCard size={16} /> The public site does not clearly show plan or credit prices —{' '}
                    <strong>confirm all fees and credit deductions before paying</strong>.
                  </li>
                  <li>
                    <Info size={16} /> Freshdi states that some information may be collected by AI from public sources, so verify
                    the buyer’s identity independently.
                  </li>
                </ul>
              )}
              <p className="access-note">
                {tx(
                  'Advice: use Send Quotation as the first channel, and never pay a “tender fee” or document fee to a buyer who contacts you back.',
                  'คำแนะนำ: ใช้ปุ่ม Send Quotation เป็นช่องทางแรก และอย่าจ่าย “ค่าธรรมเนียมประมูล” หรือค่าเอกสารใด ๆ ให้ผู้ซื้อที่ติดต่อกลับมา',
                )}
              </p>
            </article>

            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--grey">
                    {tx('Not used as a lead source in this report', 'ยังไม่ใช้เป็นแหล่งในรายงานฉบับนี้')}
                  </span>
                  <h3>Alibaba · Global Sources · Made-in-China · IndiaMART · Europages · Kompass · TradeKey · EC21</h3>
                </div>
              </div>
              {lang === 'th' ? (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> ใช้ค้นหาซัพพลายเออร์และเปรียบเทียบสินค้าได้ฟรีในระดับหนึ่ง
                  </li>
                  <li>
                    <LockKeyhole size={16} /> การดูข้อมูลติดต่อเต็มรูปแบบ การขอใบเสนอราคา หรือโควต้าติดต่อผู้ขายมักต้องสมัครสมาชิก/ซื้อแพ็กเกจ
                  </li>
                  <li>
                    <CreditCard size={16} /> ค่าธรรมเนียมแตกต่างกันตามแพลตฟอร์ม ประเทศ และประเภทบัญชี — เราจะไม่ระบุตัวเลขที่ไม่ได้ตรวจสอบจากหน้าทางการ
                  </li>
                  <li>
                    <Info size={16} /> รายงานฉบับนี้เลือกใช้ go4WorldBusiness และ Freshdi เพราะดูรายละเอียดประกาศและวันที่ได้โดยไม่ต้องล็อกอิน
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <CheckCircle2 size={16} /> Useful for supplier discovery and product comparison, with some free browsing.
                  </li>
                  <li>
                    <LockKeyhole size={16} /> Full contact details, RFQ responses and seller-contact quotas usually require an
                    account or paid package.
                  </li>
                  <li>
                    <CreditCard size={16} /> Fees vary by platform, country and account type — we do not quote figures we have not
                    verified on the official pages.
                  </li>
                  <li>
                    <Info size={16} /> This report uses go4WorldBusiness and Freshdi because their listing details and dates are
                    viewable without logging in.
                  </li>
                </ul>
              )}
              <p className="access-note">
                {tx(
                  'Advice: before buying any plan, confirm pricing on the official site and request an invoice and written terms.',
                  'คำแนะนำ: ก่อนสมัครแพ็กเกจใด ๆ ให้ตรวจสอบราคาบนหน้าทางการของแพลตฟอร์มนั้นและขอใบแจ้งหนี้/เงื่อนไขเป็นลายลักษณ์อักษร',
                )}
              </p>
            </article>

            <article className="access-card access-card--stance">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--red">{tx('Our position', 'จุดยืนของเรา')}</span>
                  <h3>
                    {tx(
                      'No fabricated names — no hidden commissions',
                      'ไม่มีรายชื่อปลอม — ไม่มีค่าคอมมิชชันแอบแฝง',
                    )}
                  </h3>
                </div>
              </div>
              {lang === 'th' ? (
                <ul>
                  <li>
                    <ShieldCheck size={16} /> เราไม่ขายอีเมล เบอร์โทร หรือรายชื่อผู้ซื้อที่สร้างขึ้นเอง และไม่รับประกันว่าจะปิดการขายได้
                  </li>
                  <li>
                    <Wallet size={16} /> เราไม่ได้รับค่าคอมมิชชันจากการสมัครแพ็กเกจของแพลตฟอร์มที่กล่าวถึง
                  </li>
                  <li>
                    <LockKeyhole size={16} /> เว็บไซต์นี้เป็นเดโมสำหรับวางแผนงาน sourcing ไม่มีระบบรับชำระเงินหรือ حفظข้อมูลบนเซิร์ฟเวอร์
                  </li>
                  <li>
                    <FileText size={16} /> ข้อมูลที่คุณกรอกในฟอร์ม RFQ ถูกเก็บในเบราว์เซอร์ของคุณเท่านั้น
                  </li>
                </ul>
              ) : (
                <ul>
                  <li>
                    <ShieldCheck size={16} /> We do not sell emails, phone numbers or invented buyer lists, and we do not guarantee
                    that a deal will close.
                  </li>
                  <li>
                    <Wallet size={16} /> We receive no commission from any marketplace plan mentioned here.
                  </li>
                  <li>
                    <LockKeyhole size={16} /> This website is a planning demo with no payment processing and no server-side data
                    storage.
                  </li>
                  <li>
                    <FileText size={16} /> RFQ drafts you create are stored only in your own browser.
                  </li>
                </ul>
              )}
            </article>
          </div>
        </div>
      </section>

      {/* METHODOLOGY */}
      <section className="section section--methodology" id="methodology">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <SlidersHorizontal size={14} /> {tx('Methodology', 'ระเบียบวิธี')}
            </span>
            <h2>
              {tx(
                'How we rank leads and classify verification status',
                'วิธีจัดอันดับและแยกสถานะความน่าเชื่อถือ',
              )}
            </h2>
            <p>
              {tx(
                'Transparent criteria and limits, so you invest time and money in the opportunities that deserve it first.',
                'โปร่งใสเรื่องเกณฑ์และข้อจำกัด เพื่อให้คุณตัดสินใจลงแรงและลงทุนกับ lead ที่คุ้มที่สุดก่อน',
              )}
            </p>
          </div>

          <div className="method-grid">
            <article className="method-card method-card--verified">
              <div className="method-card__icon">
                <ShieldCheck size={22} />
              </div>
              <h3>{tx('Platform verified', 'แพลตฟอร์มยืนยัน')}</h3>
              <p>
                {tx(
                  'Active listing + platform VERIFIED / Confirmed / Verification L2–L3 badge + reasonably clear requirement + payment terms that are not overly risky.',
                  'ประกาศยังใช้งานได้ + แพลตฟอร์มติดป้าย VERIFIED / Confirmed / Verification L2–L3 + ความต้องการชัดพอสมควร และเงื่อนไขการชำระเงินไม่เสี่ยงเกินไป',
                )}
              </p>
              <small>
                {tx(
                  'Our own KYC is still required before contracting — a platform badge is not a guarantee.',
                  'ยังต้องทำ KYC ของเราเองก่อนทำสัญญา — ป้ายแพลตฟอร์มไม่ใช่การรับประกัน',
                )}
              </small>
            </article>
            <article className="method-card method-card--pending">
              <div className="method-card__icon">
                <AlertTriangle size={22} />
              </div>
              <h3>{tx('Need verification', 'ต้องตรวจสอบ')}</h3>
              <p>
                {tx(
                  'Unverified account (e.g. Freshdi L0) or key information is missing, such as payment terms/Incoterms or a clear company name.',
                  'บัญชีไม่ผ่านการยืนยัน (เช่น Freshdi L0) หรือข้อมูลสำคัญขาด เช่น ไม่ระบุเงื่อนไขชำระเงิน/Incoterms หรือชื่อบริษัทไม่ชัดเจน',
                )}
              </p>
              <small>
                {tx(
                  'Do not invest in sourcing or book freight until identity and payment terms are confirmed.',
                  'ห้ามลงทุนจัดหาสินค้าหรือจองขนส่งจนกว่าจะยืนยันตัวตนและเงื่อนไขการชำระเงินได้',
                )}
              </small>
            </article>
            <article className="method-card method-card--risk">
              <div className="method-card__icon">
                <ShieldAlert size={22} />
              </div>
              <h3>{tx('High risk / expired', 'ความเสี่ยงสูง / หมดอายุ')}</h3>
              <p>
                {tx(
                  'Expired listing or strongly negative supplier reviews (e.g. “Fake buying request” or an allegation of an upfront fee) or contradictory information.',
                  'ประกาศหมดอายุ มีรีวิวผู้ขายเชิงลบรุนแรง (เช่น “Fake buying request” หรือกล่าวหาเรื่องค่าธรรมเนียมล่วงหน้า) หรือมีข้อมูลขัดแย้งกันเอง',
                )}
              </p>
              <small>
                {tx(
                  'Do not spend time or resources unless credible new evidence is independently verified.',
                  'ไม่ควรใช้เวลาและทรัพยากร เว้นแต่มีหลักฐานใหม่ที่น่าเชื่อถือและผ่านการตรวจสอบหลายชั้น',
                )}
              </small>
            </article>
          </div>

          <div className="scoring-explainer">
            <div className="scoring-explainer__copy">
              <h3>
                <Target size={18} /> {tx('Opportunity score: 100 points', 'สูตรคะแนนโอกาส 100 คะแนน')}
              </h3>
              <p>
                {tx(
                  'Five criteria score 0–20 each. A higher score means you should contact that buyer earlier, but it does not mean the deal will close or that the buyer will pay — it is only a prioritisation tool.',
                  'แต่ละด้านให้ 0–20 คะแนน รวม 5 ด้าน คะแนนยิ่งสูงยิ่งควรติดต่อก่อน แต่ไม่ได้แปลว่าปิดการขายได้ง่าย หรือผู้ซื้อจะจ่ายเงินจริง — เป็นเพียงเครื่องมือจัดลำดับความสำคัญของทีม sourcing',
                )}
              </p>
              <div className="scoring-pills">
                <span>
                  <strong>20</strong> {tx('Requirement clarity', 'ความชัดเจนของความต้องการ')}
                </span>
                <span>
                  <strong>20</strong> {tx('Listing freshness', 'ความสดใหม่ของประกาศ')}
                </span>
                <span>
                  <strong>20</strong> {tx('Order-size fit', 'ความเหมาะกับขนาดออร์เดอร์')}
                </span>
                <span>
                  <strong>20</strong> {tx('Payment security', 'ความปลอดภัยการชำระเงิน')}
                </span>
                <span>
                  <strong>20</strong> {tx('Trust / risk', 'ความน่าเชื่อถือ / ความเสี่ยง')}
                </span>
              </div>
            </div>
            <div className="scoring-side">
              <h4>{tx('Limitations you should know', 'ข้อจำกัดที่ต้องทราบ')}</h4>
              <ul>
                <li>
                  {tx(
                    'Listing data belongs to the poster or platform, not to a ShopP2P entity verification.',
                    'ข้อมูลประกาศเป็นของผู้ประกาศหรือแพลตฟอร์ม ไม่ใช่ผลตรวจสอบนิติบุคคลโดย ShopP2P',
                  )}
                </li>
                <li>
                  {tx(
                    'Freshdi states that some data may come from AI collection of public sources, so errors are possible.',
                    'Freshdi ระบุว่าข้อมูลบางส่วนอาจมาจาก AI ที่รวบรวมจากแหล่งสาธารณะ จึงมีความคลาดเคลื่อนได้',
                  )}
                </li>
                <li>
                  {tx(
                    'Masked buyer names, emails and phones are shown as “not disclosed”. We never guess or fill in missing contacts.',
                    'ชื่อผู้ซื้อ/อีเมล/เบอร์โทรที่ถูกปิดจะแสดงตามจริงว่า “ไม่เปิดเผย” เราจะไม่เดาหรือเติมข้อมูล',
                  )}
                </li>
                <li>
                  {tx(
                    'Listings may be removed, expire or change price after the search date of 30 Dec 2026.',
                    'ประกาศอาจถูกลบ หมดอายุ หรือแก้ไขราคาได้หลังวันที่ค้นหา 30 ธ.ค. 2026',
                  )}
                </li>
                <li>
                  {tx(
                    'This report is not legal, tax or investment advice — consult your own advisers and bank.',
                    'รายงานนี้ไม่ใช่คำแนะนำทางกฎหมาย ภาษี หรือการลงทุน — โปรดปรึกษาผู้เชี่ยวชาญและธนาคารของท่าน',
                  )}
                </li>
              </ul>
            </div>
          </div>

          <div className="next-steps">
            <div>
              <span className="eyebrow eyebrow--red">{tx('7-day action plan', 'แผนปฏิบัติการ 7 วัน')}</span>
              <h3>{tx('Start with the first 3 leads and follow these steps', 'เริ่มจาก 3 leads แรก แล้วเดินตามขั้นตอนนี้')}</h3>
            </div>
            <ol>
              <li>
                <strong>{tx('Day 1:', 'วันที่ 1:')}</strong>{' '}
                {tx(
                  'Create free accounts on go4WorldBusiness and Freshdi; study the platforms before upgrading.',
                  'สมัครบัญชีฟรีบน go4WorldBusiness และ Freshdi ศึกษาข้อมูลก่อนอัปเกรด',
                )}
              </li>
              <li>
                <strong>{tx('Day 2:', 'วันที่ 2:')}</strong>{' '}
                {tx(
                  'Choose 3 high-scoring leads that match your supply capability (we suggest pulses, packaging, solar).',
                  'เลือก 3 leads ที่คะแนนสูงและตรงกับความสามารถของคุณ (แนะนำ Pulses, Packaging, Solar)',
                )}
              </li>
              <li>
                <strong>{tx('Day 3:', 'วันที่ 3:')}</strong>{' '}
                {tx(
                  'Prepare specs, quotation and samples, then send the inquiry through the source platform.',
                  'เตรียมสเปก ใบเสนอราคา และตัวอย่าง แล้วส่งข้อความผ่านแพลตฟอร์ม',
                )}
              </li>
              <li>
                <strong>{tx('Days 4–7:', 'วันที่ 4–7:')}</strong>{' '}
                {tx(
                  'Follow up using the Trade Desk sequence and record progress in your pipeline.',
                  'ติดตามผลตามลำดับใน Trade Desk และบันทึกความคืบหน้าใน Pipeline',
                )}
              </li>
            </ol>
            <div className="next-steps__actions">
              <Link to="/trade-desk" className="btn btn--primary">
                {tx('Go to Trade Desk', 'ไปที่ Trade Desk')} <ArrowRight size={16} />
              </Link>
              <Link to="/suppliers" className="btn btn--ghost">
                {tx('Find suppliers', 'ค้นหาซัพพลายเออร์')} <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <LeadDetailModal
        lead={selectedLead}
        rank={selectedRank}
        saved={!!selectedLead && saved.includes(selectedLead.id)}
        onClose={closeDetail}
        onToggleSave={toggleSave}
        onDraftEmail={(lead) => setEmailLead(lead)}
      />
      <EmailModal lead={emailLead} onClose={() => setEmailLead(null)} />
    </main>
  );
}
