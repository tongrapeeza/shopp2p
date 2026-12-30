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
  Mail,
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
import { FOUND_DATE, leadCounts, leads, type Lead, type Verification } from '../data/leads';
import { daysAgo, flagEmoji, formatDateTh } from '../lib/format';
import { useApp } from '../AppContext';

type SortKey = 'score' | 'newest';

const categoryOptions = Array.from(new Set(leads.map((l) => l.category))).map((c) => ({
  value: c,
  label: leads.find((l) => l.category === c)?.categoryLabel || c,
}));

function VBadge({ lead, short = false }: { lead: Lead; short?: boolean }) {
  if (lead.verification === 'verified') {
    return (
      <span className="vbadge vbadge--verified">
        <ShieldCheck size={13} /> {short ? 'Verified' : 'Platform verified'}
      </span>
    );
  }
  if (lead.verification === 'pending') {
    return (
      <span className="vbadge vbadge--pending">
        <AlertTriangle size={13} /> {short ? 'Pending' : 'Need verification'}
      </span>
    );
  }
  return (
    <span className="vbadge vbadge--risk">
      <ShieldAlert size={13} /> {lead.status === 'expired' ? 'Expired · risk' : 'High risk'}
    </span>
  );
}

export default function BuyerLeads() {
  const { showToast, openRfq } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const qParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'all';
  const leadParam = searchParams.get('lead');

  const [query, setQuery] = useState(qParam);
  const [verification, setVerification] = useState<'all' | Verification>('all');
  const [category, setCategory] = useState(categoryParam);
  const [source, setSource] = useState<'all' | Lead['sourceName']>('all');
  const [sort, setSort] = useState<SortKey>('score');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [emailLead, setEmailLead] = useState<Lead | null>(null);

  useEffect(() => {
    document.title = 'Buyer Leads — Live RFQ Report | ShopP2P';
  }, []);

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
    if (!leadParam) return;
    const lead = leads.find((l) => l.id === leadParam);
    if (lead) {
      setSelectedId(lead.id);
      setVerification('all');
      setCategory('all');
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
        ? 'บันทึกใน Pipeline แล้ว — รายการจะคงอยู่ในเบราว์เซอร์นี้'
        : 'นำออกจาก Pipeline แล้ว',
    );
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    let list = leads.filter((l) => {
      if (verification !== 'all' && l.verification !== verification) return false;
      if (category !== 'all' && l.category !== category) return false;
      if (source !== 'all' && l.sourceName !== source) return false;
      if (savedOnly && !saved.includes(l.id)) return false;
      if (!term) return true;
      return `${l.product} ${l.productTh} ${l.buyerCountry} ${l.categoryLabel} ${l.buyerName} ${l.summary} ${l.quantity}`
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
  }, [query, verification, category, source, savedOnly, saved, sort]);

  const selectedLead = selectedId ? leads.find((l) => l.id === selectedId) || null : null;
  const selectedRank = selectedLead ? leads.findIndex((l) => l.id === selectedLead.id) + 1 : 0;

  const closeDetail = () => {
    setSelectedId(null);
    if (leadParam) {
      const next = new URLSearchParams(searchParams);
      next.delete('lead');
      setSearchParams(next, { replace: true });
    }
  };

  const clearFilters = () => {
    setQuery('');
    setVerification('all');
    setCategory('all');
    setSource('all');
    setSavedOnly(false);
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    next.delete('category');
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
    { id: 'all', label: 'ทั้งหมด', count: leads.length },
    { id: 'verified', label: 'Platform verified', count: leads.filter((l) => l.verification === 'verified').length },
    { id: 'pending', label: 'ต้องตรวจสอบ', count: leads.filter((l) => l.verification === 'pending').length },
    { id: 'risk', label: 'เสี่ยง / หมดอายุ', count: leads.filter((l) => l.verification === 'risk').length },
  ];

  const activeFilterCount =
    (verification !== 'all' ? 1 : 0) +
    (category !== 'all' ? 1 : 0) +
    (source !== 'all' ? 1 : 0) +
    (query.trim() ? 1 : 0) +
    (savedOnly ? 1 : 0);

  return (
    <main className="leads-page">
      <section className="page-hero page-hero--leads">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Buyer Leads</span>
          </nav>
          <div className="page-hero__grid">
            <div className="page-hero__copy">
              <span className="eyebrow eyebrow--light">
                <TrendingUp size={14} /> Global buyer intelligence · ค้นหาและตรวจสอบล่าสุด {formatDateTh(FOUND_DATE)}
              </span>
              <h1>
                Global Buyer Leads
                <small>ตารางประกาศความต้องการซื้อที่คัดสรรพร้อมลิงก์ต้นฉบับ</small>
              </h1>
              <p>
                เรียงลำดับจากโอกาสที่เป็นไปได้สูงสุด โดยพิจารณาความชัดเจนของความต้องการ ความสดใหม่ ขนาดออร์เดอร์
                ความปลอดภัยของการชำระเงิน และสถานะการตรวจสอบบนแพลตฟอร์ม — ไม่มีการแต่งชื่อบริษัท อีเมล หรือคำสั่งซื้อขึ้นเอง
              </p>
              <div className="page-hero__actions">
                <a href="#lead-table" className="btn btn--white">
                  <Filter size={16} /> ดูตารางจัดอันดับ
                </a>
                <a href="#methodology" className="btn btn--outline-light">
                  <ShieldCheck size={16} /> วิธีตรวจสอบและให้คะแนน
                </a>
              </div>
              <div className="page-hero__meta">
                <span>
                  <Clock3 size={14} /> วันที่ค้นหา: {formatDateTh(FOUND_DATE)}
                </span>
                <span>
                  <Globe2 size={14} /> แหล่งข้อมูล: go4WorldBusiness + Freshdi
                </span>
                <span>
                  <LockKeyhole size={14} /> ไม่มีข้อมูลติดต่อใดถูกสร้างขึ้น
                </span>
              </div>
            </div>

            <div className="hero-stats" aria-label="Report summary">
              <div className="stat-card">
                <span>ประกาศที่คัดสรร</span>
                <strong>{leadCounts.total}</strong>
                <small>ใน {new Set(leads.map((l) => l.category)).size} หมวดสินค้า</small>
              </div>
              <div className="stat-card stat-card--green">
                <span>Platform verified</span>
                <strong>{leadCounts.verifiedActive}</strong>
                <small>ยังต้องทำ KYC ก่อนทำธุรกรรม</small>
              </div>
              <div className="stat-card stat-card--amber">
                <span>ต้องตรวจสอบตัวตน</span>
                <strong>{leadCounts.pending}</strong>
                <small>ข้อมูลไม่พอ / บัญชีไม่ผ่านการยืนยัน</small>
              </div>
              <div className="stat-card stat-card--red">
                <span>ติดธงความเสี่ยง</span>
                <strong>{leadCounts.flagged}</strong>
                <small>รวมประกาศที่หมดอายุแล้ว</small>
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
              <strong>อ่านก่อนติดต่อ:</strong> ทุกแถวคือประกาศสาธารณะ ณ วันที่ค้นหา ไม่ใช่การรับรองจาก ShopP2P
              และไม่ใช่รายชื่อที่เราไปสอบถามมาเอง ผู้ซื้อส่วนใหญ่ถูกปิดชื่อบางส่วนและไม่แสดงอีเมล/เบอร์โทรบนหน้าเว็บ —
              ต้องส่งข้อความผ่านแพลตฟอร์มต้นทาง (อาจต้องสมัครสมาชิกหรือซื้อแพ็กเกจ) ราคา ปริมาณ และสถานะอาจเปลี่ยนได้ทุกวัน
              โปรดตรวจสอบซ้ำที่ลิงก์ต้นฉบับก่อนเสนอราคา
            </div>
            <a href="#access" className="callout__link">
              ดูค่าใช้จ่าย <ArrowRight size={14} />
            </a>
          </div>

          <div className="toolbar">
            <div className="toolbar__search">
              <Search size={18} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาสินค้า ประเทศ หรือหมวด เช่น lentils, solar, packaging…"
                aria-label="Search buyer leads"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>
            <div className="toolbar__selects">
              <label className="select-wrap">
                <span className="sr-only">Category</span>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="all">ทุกหมวดสินค้า</option>
                  {categoryOptions.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">Source</span>
                <select value={source} onChange={(e) => setSource(e.target.value as typeof source)}>
                  <option value="all">ทุกแพลตฟอร์ม</option>
                  <option value="go4WorldBusiness">go4WorldBusiness</option>
                  <option value="Freshdi">Freshdi</option>
                </select>
                <ChevronDown size={14} />
              </label>
              <label className="select-wrap">
                <span className="sr-only">Sort</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
                  <option value="score">เรียงตามคะแนนโอกาส</option>
                  <option value="newest">เรียงตามวันที่ล่าสุด</option>
                </select>
                <ChevronDown size={14} />
              </label>
              <button
                type="button"
                className={`saved-toggle ${savedOnly ? 'is-active' : ''}`}
                onClick={() => setSavedOnly((v) => !v)}
                disabled={saved.length === 0 && !savedOnly}
                title={saved.length === 0 ? 'กดไอคอนบุ๊กมาร์กในตารางเพื่อบันทึกก่อน' : undefined}
              >
                <Bookmark size={15} /> เฉพาะที่บันทึก ({saved.length})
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
                <X size={14} /> ล้างตัวกรอง ({activeFilterCount})
              </button>
            )}
            <div className="result-meta">
              แสดง <strong>{filtered.length}</strong> จาก {leads.length} รายการ ·{' '}
              {sort === 'score' ? 'คะแนนโอกาสมาก → น้อย' : 'ประกาศล่าสุด → เก่าสุด'}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state__icon">
                <Search size={28} />
              </div>
              <h3>ไม่พบประกาศที่ตรงกับเงื่อนไข</h3>
              <p>
                ลองค้นหาด้วยคำที่กว้างขึ้น เช่น “pulses”, “solar”, “packaging” หรือล้างตัวกรองเพื่อดูทั้ง 13 รายการ
                — เราไม่สร้างรายการสมมติเพื่อเติมผลลัพธ์
              </p>
              <div>
                <button type="button" className="btn btn--primary" onClick={clearFilters}>
                  <RefreshCw size={16} /> ล้างตัวกรองทั้งหมด
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => openRfq({ product: query || '' })}>
                  <Target size={16} /> สร้าง RFQ สำหรับสินค้านี้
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
                      <th>สินค้า / ความต้องการซื้อ</th>
                      <th>ผู้ซื้อ &amp; ประเทศ</th>
                      <th>ปริมาณ &amp; เงื่อนไข</th>
                      <th>การตรวจสอบ</th>
                      <th>คะแนนโอกาส</th>
                      <th>ประกาศเมื่อ</th>
                      <th>
                        <span className="sr-only">Actions</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((l) => {
                      const globalRank = leads.findIndex((x) => x.id === l.id) + 1;
                      const isSaved = saved.includes(l.id);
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
                                {l.productTh} · {l.categoryLabel}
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
                              <strong>{formatDateTh(l.postedDate)}</strong>
                              <small>
                                {daysAgo(l.postedDate) === 0 ? 'วันนี้' : `${daysAgo(l.postedDate)} วันก่อน`}
                              </small>
                            </div>
                          </td>
                          <td>
                            <div className="row-actions">
                              <button
                                type="button"
                                className={`icon-btn icon-btn--sm ${isSaved ? 'is-saved' : ''}`}
                                aria-label={isSaved ? 'Remove from pipeline' : 'Save to pipeline'}
                                title={isSaved ? 'นำออกจาก Pipeline' : 'บันทึกใน Pipeline'}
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
                                aria-label="Open original listing"
                                title="เปิดประกาศต้นฉบับ"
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
                                ดูรายละเอียด <ArrowRight size={14} />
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
                  const globalRank = leads.findIndex((x) => x.id === l.id) + 1;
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
                      <p className="lead-card__th">{l.productTh}</p>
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
                          {l.sourceName} · {formatDateTh(l.postedDate)}
                        </small>
                        <div>
                          <button
                            type="button"
                            className={`icon-btn icon-btn--sm ${isSaved ? 'is-saved' : ''}`}
                            aria-label={isSaved ? 'Remove from pipeline' : 'Save to pipeline'}
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleSave(l.id);
                            }}
                          >
                            {isSaved ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}
                          </button>
                          <button type="button" className="row-view">
                            ดูรายละเอียด <ArrowRight size={14} />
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
              <strong>หมายเหตุด้านความปลอดภัย:</strong> อย่าโอนเงินหรือเปิดเผยข้อมูลบริษัท/ธนาคารก่อนยืนยันนิติบุคคล คู่สัญญา และบัญชีผู้รับเงิน
              หากพบการเรียกเก็บ “ค่าธรรมเนียมประมูล” “ค่าเอกสาร” หรือ “ค่าประกัน” ล่วงหน้าโดยไม่เกี่ยวกับสัญญาซื้อขาย ให้ถือเป็นสัญญาณอันตราย
            </p>
          </div>
        </div>
      </section>

      {/* ACCESS & FEES */}
      <section className="section section--access" id="access">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <CreditCard size={14} /> สมัครหรือเสียค่าใช้จ่ายก่อนหรือไม่?
            </span>
            <h2>แหล่งที่มา ค่าใช้จ่าย และข้อจำกัดในการเข้าถึง</h2>
            <p>
              เราใช้เฉพาะประกาศที่ดูได้สาธารณะโดยไม่ต้องล็อกอินในการจัดทำรายงานนี้ แต่การตอบกลับหรือขอข้อมูลติดต่อผู้ซื้อจริง
              มักต้องมีบัญชีหรือแพ็กเกจบนแพลตฟอร์มต้นทาง ตัวเลขด้านล่างตรวจสอบเมื่อ {formatDateTh(FOUND_DATE)}
            </p>
          </div>

          <div className="access-grid">
            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--blue">ใช้กับ 10 รายการในรายงาน</span>
                  <h3>go4WorldBusiness</h3>
                </div>
                <a href="https://www.go4worldbusiness.com/pricing" target="_blank" rel="noreferrer" className="text-link">
                  ดูราคา <ExternalLink size={13} />
                </a>
              </div>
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
              <p className="access-note">
                คำแนะนำ: เริ่มจากสมัครฟรี ศึกษารายละเอียดก่อนซื้อแพ็กเกจ และอย่าจ่ายเงินจนกว่าจะเห็นคุณภาพของ lead และความพร้อมในการตอบกลับของคุณ
              </p>
            </article>

            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--green">ใช้กับ 3 รายการในรายงาน</span>
                  <h3>Freshdi</h3>
                </div>
                <a href="https://freshdi.com/register?acc-type=Seller" target="_blank" rel="noreferrer" className="text-link">
                  หน้าสมัคร <ExternalLink size={13} />
                </a>
              </div>
              <ul>
                <li>
                  <CheckCircle2 size={16} /> ดูรายละเอียด RFQ สาธารณะได้ และสมัครบัญชีผู้ขายฟรี
                </li>
                <li>
                  <LockKeyhole size={16} /> ต้องกด “Send Quotation” ผ่านแพลตฟอร์ม บางประกาศระบุว่าผู้ซื้อไม่อนุญาตให้แชร์ข้อมูลติดต่อโดยตรง
                </li>
                <li>
                  <CreditCard size={16} /> หน้าเว็บสาธารณะไม่แสดงราคาแพ็กเกจ/เครดิตที่ชัดเจน — <strong>ตรวจสอบค่าบริการและการหักเครดิตก่อนชำระเงินทุกครั้ง</strong>
                </li>
                <li>
                  <Info size={16} /> Freshdi ระบุว่าข้อมูลบางส่วนอาจถูกรวบรวมโดย AI จากแหล่งสาธารณะ ดังนั้นต้องตรวจสอบตัวตนผู้ซื้อซ้ำ
                </li>
              </ul>
              <p className="access-note">
                คำแนะนำ: ใช้ปุ่ม Send Quotation เป็นช่องทางแรก และอย่าจ่าย “ค่าธรรมเนียมประมูล” หรือค่าเอกสารใด ๆ ให้ผู้ซื้อที่ติดต่อกลับมา
              </p>
            </article>

            <article className="access-card">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--grey">ยังไม่ใช้เป็นแหล่งในรายงานฉบับนี้</span>
                  <h3>Alibaba · Global Sources · Made-in-China · IndiaMART · Europages · Kompass · TradeKey · EC21</h3>
                </div>
              </div>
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
              <p className="access-note">
                คำแนะนำ: ก่อนสมัครแพ็กเกจใด ๆ ให้ตรวจสอบราคาบนหน้าทางการของแพลตฟอร์มนั้นและขอใบแจ้งหนี้/เงื่อนไขเป็นลายลักษณ์อักษร
              </p>
            </article>

            <article className="access-card access-card--stance">
              <div className="access-card__head">
                <div>
                  <span className="access-tag access-tag--red">จุดยืนของเรา</span>
                  <h3>ไม่มีรายชื่อปลอม — ไม่มีค่าคอมมิชชันแอบแฝง</h3>
                </div>
              </div>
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
            </article>
          </div>
        </div>
      </section>

      {/* METHODOLOGY */}
      <section className="section section--methodology" id="methodology">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <SlidersHorizontal size={14} /> Methodology
            </span>
            <h2>วิธีจัดอันดับและแยกสถานะความน่าเชื่อถือ</h2>
            <p>โปร่งใสเรื่องเกณฑ์และข้อจำกัด เพื่อให้คุณตัดสินใจลงแรงและลงทุนกับ lead ที่คุ้มที่สุดก่อน</p>
          </div>

          <div className="method-grid">
            <article className="method-card method-card--verified">
              <div className="method-card__icon">
                <ShieldCheck size={22} />
              </div>
              <h3>Platform verified</h3>
              <p>
                ประกาศยังใช้งานได้ + แพลตฟอร์มติดป้าย VERIFIED / Confirmed / Verification L2–L3 + ความต้องการชัดพอสมควร
                และเงื่อนไขการชำระเงินไม่เสี่ยงเกินไป
              </p>
              <small>ยังต้องทำ KYC ของเราเองก่อนทำสัญญา — ป้ายแพลตฟอร์มไม่ใช่การรับประกัน</small>
            </article>
            <article className="method-card method-card--pending">
              <div className="method-card__icon">
                <AlertTriangle size={22} />
              </div>
              <h3>Need verification</h3>
              <p>
                บัญชีไม่ผ่านการยืนยัน (เช่น Freshdi L0) หรือข้อมูลสำคัญขาด เช่น ไม่ระบุเงื่อนไขชำระเงิน/Incoterms
                หรือชื่อบริษัทไม่ชัดเจน
              </p>
              <small>ห้ามลงทุนจัดหาสินค้าหรือจองขนส่งจนกว่าจะยืนยันตัวตนและเงื่อนไขการชำระเงินได้</small>
            </article>
            <article className="method-card method-card--risk">
              <div className="method-card__icon">
                <ShieldAlert size={22} />
              </div>
              <h3>High risk / expired</h3>
              <p>
                ประกาศหมดอายุ มีรีวิวผู้ขายเชิงลบรุนแรง (เช่น “Fake buying request” หรือกล่าวหาเรื่องค่าธรรมเนียมล่วงหน้า)
                หรือมีข้อมูลขัดแย้งกันเอง
              </p>
              <small>ไม่ควรใช้เวลาและทรัพยากร เว้นแต่มีหลักฐานใหม่ที่น่าเชื่อถือและผ่านการตรวจสอบหลายชั้น</small>
            </article>
          </div>

          <div className="scoring-explainer">
            <div className="scoring-explainer__copy">
              <h3>
                <Target size={18} /> สูตรคะแนนโอกาส 100 คะแนน
              </h3>
              <p>
                แต่ละด้านให้ 0–20 คะแนน รวม 5 ด้าน คะแนนยิ่งสูงยิ่งควรติดต่อก่อน แต่ไม่ได้แปลว่าปิดการขายได้ง่าย
                หรือผู้ซื้อจะจ่ายเงินจริง — เป็นเพียงเครื่องมือจัดลำดับความสำคัญของทีม sourcing
              </p>
              <div className="scoring-pills">
                <span>
                  <strong>20</strong> ความชัดเจนของความต้องการ
                </span>
                <span>
                  <strong>20</strong> ความสดใหม่ของประกาศ
                </span>
                <span>
                  <strong>20</strong> ความเหมาะกับขนาดออร์เดอร์
                </span>
                <span>
                  <strong>20</strong> ความปลอดภัยการชำระเงิน
                </span>
                <span>
                  <strong>20</strong> ความน่าเชื่อถือ / ความเสี่ยง
                </span>
              </div>
            </div>
            <div className="scoring-side">
              <h4>ข้อจำกัดที่ต้องทราบ</h4>
              <ul>
                <li>ข้อมูลประกาศเป็นของผู้ประกาศหรือแพลตฟอร์ม ไม่ใช่ผลตรวจสอบนิติบุคคลโดย ShopP2P</li>
                <li>Freshdi ระบุว่าข้อมูลบางส่วนอาจมาจาก AI ที่รวบรวมจากแหล่งสาธารณะ จึงมีความคลาดเคลื่อนได้</li>
                <li>ชื่อผู้ซื้อ/อีเมล/เบอร์โทรที่ถูกปิดจะแสดงตามจริงว่า “ไม่เปิดเผย” เราจะไม่เดาหรือเติมข้อมูล</li>
                <li>ประกาศอาจถูกลบ หมดอายุ หรือแก้ไขราคาได้หลังวันที่ค้นหา 30 ธ.ค. 2026</li>
                <li>รายงานนี้ไม่ใช่คำแนะนำทางกฎหมาย ภาษี หรือการลงทุน — โปรดปรึกษาผู้เชี่ยวชาญและธนาคารของท่าน</li>
              </ul>
            </div>
          </div>

          <div className="next-steps">
            <div>
              <span className="eyebrow eyebrow--red">แผนปฏิบัติการ 7 วัน</span>
              <h3>เริ่มจาก 3 leads แรก แล้วเดินตามขั้นตอนนี้</h3>
            </div>
            <ol>
              <li>
                <strong>วันที่ 1:</strong> สมัครบัญชีฟรีบน go4WorldBusiness และ Freshdi ศึกษาข้อมูลก่อนอัปเกรด
              </li>
              <li>
                <strong>วันที่ 2:</strong> เลือก 3 leads ที่คะแนนสูงและตรงกับความสามารถของคุณ (แนะนำ Pulses, Packaging, Solar)
              </li>
              <li>
                <strong>วันที่ 3:</strong> เตรียมสเปก ใบเสนอราคา และตัวอย่าง แล้วส่งข้อความผ่านแพลตฟอร์ม
              </li>
              <li>
                <strong>วันที่ 4–7:</strong> ติดตามผลตามลำดับใน Trade Desk และบันทึกความคืบหน้าใน Pipeline
              </li>
            </ol>
            <div className="next-steps__actions">
              <Link to="/trade-desk" className="btn btn--primary">
                ไปที่ Trade Desk <ArrowRight size={16} />
              </Link>
              <Link to="/suppliers" className="btn btn--ghost">
                ค้นหาซัพพลายเออร์ <ArrowRight size={16} />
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
