import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  ClipboardCopy,
  Copy,
  ExternalLink,
  Factory,
  FileSearch,
  Globe2,
  Layers,
  ListChecks,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';
import {
  platforms as platformsTh,
  supplierNeeds as supplierNeedsTh,
  supplierRedFlags as supplierRedFlagsTh,
  verificationChecks as verificationChecksTh,
  workflowSteps as workflowStepsTh,
} from '../data/suppliers';
import {
  platformsEn,
  supplierNeedsEn,
  supplierRedFlagsEn,
  verificationChecksEn,
  workflowStepsEn,
} from '../data/suppliersEn';

const rfqCategoryByNeed: Record<string, string> = {
  pulses: 'Agriculture & Food',
  cardamom: 'Agriculture & Food',
  cashew: 'Agriculture & Food',
  barley: 'Agriculture & Food',
  foam: 'Machinery & Equipment',
  solar: 'Energy & Solar',
  packaging: 'Packaging & Printing',
  tuna: 'Other',
};

const genericRfq = `Subject: RFQ — [Product] — [Quantity] — [Destination]

Dear Sales Team,

We are [Your Company], sourcing [product] for an export order to [destination]. Please send your best factory-direct offer for:

• Product / specification: [grade, size, material, certification]
• Quantity: [e.g. 1 × 20-ft container or 20 MT] — estimated annual volume: [___]
• Trade term: FOB [port] / CIF [destination port]
• Target price: USD [___] per [unit]
• Packaging: [25 kg PP bag / master carton / palletised]
• Certifications required: [ISO / HACCP / CE / FSC / phytosanitary / other]
• Required delivery: [date or __ days after deposit]

Please include in your quotation:
1. Unit price, price validity and payment terms;
2. MOQ, production lead time and monthly capacity;
3. Packing details, net/gross weight and carton dimensions;
4. Certificates and latest test reports;
5. Sample cost and sample lead time;
6. Warranty, after-sales support and spare-parts terms (for machinery).

We are evaluating a first trial order and a long-term supply programme. Kindly reply by [date].

Best regards,
[Your Name]
[Company] · [Email] · [Phone / WhatsApp] · [City, Country]`;

export default function Suppliers() {
  const { showToast, openRfq } = useApp();
  const { lang, tx } = useI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const [input, setInput] = useState(qParam);
  const [activeQuery, setActiveQuery] = useState(qParam);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(supplierNeedsTh[0]?.id ?? null);

  const platforms = lang === 'th' ? platformsTh : platformsEn;
  const supplierNeeds = lang === 'th' ? supplierNeedsTh : supplierNeedsEn;
  const workflowSteps = lang === 'th' ? workflowStepsTh : workflowStepsEn;
  const verificationChecks = lang === 'th' ? verificationChecksTh : verificationChecksEn;
  const supplierRedFlags = lang === 'th' ? supplierRedFlagsTh : supplierRedFlagsEn;

  useEffect(() => {
    document.title = tx('Supplier Discovery & Verification | ShopP2P', 'ค้นหาซัพพลายเออร์และตรวจสอบ | ShopP2P');
  }, [lang, tx]);

  useEffect(() => {
    setInput(qParam);
    setActiveQuery(qParam);
  }, [qParam]);

  const matchingNeeds = useMemo(() => {
    if (!activeQuery.trim()) return supplierNeeds;
    const words = activeQuery.toLowerCase().split(/\s+/).filter(Boolean);
    return supplierNeeds.filter((n) => {
      const hay = `${n.product} ${n.category} ${n.keywords.join(' ')} ${n.clusters.join(' ')}`.toLowerCase();
      return words.some((w) => hay.includes(w));
    });
  }, [activeQuery, supplierNeeds]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    setActiveQuery(q);
    const next = new URLSearchParams(searchParams);
    if (q) next.set('q', q);
    else next.delete('q');
    setSearchParams(next, { replace: true });
    window.setTimeout(() => document.getElementById('sourcing-briefs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60);
  };

  const clearSearch = () => {
    setInput('');
    setActiveQuery('');
    const next = new URLSearchParams(searchParams);
    next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const copyRfq = async () => {
    try {
      await navigator.clipboard.writeText(genericRfq);
      setCopied(true);
      showToast(tx('Supplier RFQ template copied.', 'คัดลอกเทมเพลต RFQ ซัพพลายเออร์แล้ว'));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(tx('Copy failed — select the text and copy it manually.', 'คัดลอกไม่สำเร็จ — กรุณาเลือกข้อความในช่องแล้วคัดลอกด้วยตนเอง'));
    }
  };

  return (
    <main className="suppliers-page">
      <section className="page-hero page-hero--suppliers">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{tx('Home', 'หน้าแรก')}</Link>
            <span>/</span>
            <span>{tx('Supplier Discovery', 'ค้นหาซัพพลายเออร์')}</span>
          </nav>
          <div className="page-hero__grid">
            <div className="page-hero__copy">
              <span className="eyebrow eyebrow--light">
                <Factory size={14} /> {tx('Supplier discovery & verification', 'ค้นหาและตรวจสอบซัพพลายเออร์')}
              </span>
              <h1>
                {tx('Find factories, manufacturers and exporters', 'ค้นหาโรงงาน ผู้ผลิต และผู้ส่งออก')}
                <small>
                  {tx(
                    'matched to real buying demand — with a verification process before you pay',
                    'ที่จับคู่กับความต้องการซื้อจริง — พร้อมวิธีตรวจสอบก่อนจ่ายเงิน',
                  )}
                </small>
              </h1>
              <p>
                {tx(
                  'We do not invent supplier names. Instead you get practical tools: trusted marketplaces, manufacturing clusters by product, the documents to request and a factory-check checklist before ordering.',
                  'เราไม่สร้างรายชื่อซัพพลายเออร์ขึ้นเอง แต่ให้เครื่องมือที่ใช้ได้จริง: แพลตฟอร์มที่เชื่อถือได้ คลัสเตอร์แหล่งผลิตตามสินค้า เอกสารที่ต้องขอ และเช็กลิสต์ตรวจโรงงานก่อนสั่งซื้อ',
                )}
              </p>
              <form className="supplier-search" onSubmit={submitSearch}>
                <Search size={18} />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={tx(
                    'Search the product you need to source — e.g. solar panels, pulses, packaging…',
                    'ค้นหาสินค้าที่ต้องการจัดหา เช่น solar panels, pulses, packaging…',
                  )}
                  aria-label={tx('Search supplier sourcing briefs', 'ค้นหา sourcing brief ของซัพพลายเออร์')}
                />
                {input && (
                  <button type="button" onClick={clearSearch} aria-label={tx('Clear search', 'ล้างการค้นหา')}>
                    <X size={16} />
                  </button>
                )}
                <button type="submit">{tx('Search', 'ค้นหา')}</button>
              </form>
              <div className="page-hero__meta">
                <span>
                  <CheckCircle2 size={14} /> {tx('10 curated platforms', '10 แพลตฟอร์มที่คัดสรร')}
                </span>
                <span>
                  <CheckCircle2 size={14} /> {tx('8 sourcing briefs by product group', '8 sourcing briefs ตามกลุ่มสินค้า')}
                </span>
                <span>
                  <CheckCircle2 size={14} /> {tx('No made-up factory names', 'ไม่มีรายชื่อโรงงานสมมติ')}
                </span>
              </div>
            </div>
            <div className="hero-side-card">
              <div className="hero-side-card__icon">
                <ShieldCheck size={26} />
              </div>
              <h3>{tx('How we choose a supplier', 'หลักการเลือกซัพพลายเออร์ของเรา')}</h3>
              <ul>
                <li>
                  <Check size={15} /> {tx('Verify the legal entity and bank account before every payment', 'ตรวจนิติบุคคลและบัญชีธนาคารก่อนจ่ายเงินทุกครั้ง')}
                </li>
                <li>
                  <Check size={15} /> {tx('Ask for a live factory video or commission a third-party audit', 'ขอวิดีโอโรงงานสดหรือจ้างบุคคลที่สามเข้าตรวจ')}
                </li>
                <li>
                  <Check size={15} /> {tx('Start with a trial order before scaling volume', 'เริ่มจากออเดอร์ทดลองก่อนขยายปริมาณ')}
                </li>
                <li>
                  <Check size={15} /> {tx('Keep every document consistent with the contract party and product', 'เก็บเอกสารทุกฉบับให้ตรงชื่อคู่สัญญาและสินค้า')}
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PLATFORMS */}
      <section className="section section--platforms" id="platforms">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <Globe2 size={14} /> {tx('Where to search', 'ค้นหาที่ไหน')}
            </span>
            <h2>{tx('Supplier marketplaces that actually work', 'แพลตฟอร์มค้นหาซัพพลายเออร์ที่ใช้ได้จริง')}</h2>
            <p>
              {tx(
                'Every platform below is a real website. We do not own them or earn commission from them. Access rules and fees can change — always check the official page before registering or paying.',
                'ทุกแพลตฟอร์มด้านล่างเป็นเว็บไซต์จริง เราไม่ได้เป็นเจ้าของหรือได้รับค่าคอมมิชชัน ค่าใช้จ่ายและเงื่อนไขการเข้าถึงอาจเปลี่ยนแปลง — โปรดตรวจสอบบนหน้าทางการก่อนสมัครหรือชำระเงิน',
              )}
            </p>
          </div>

          <div className="platform-grid">
            {platforms.map((p) => (
              <article key={p.name} className={`platform-card ${p.featured ? 'platform-card--featured' : ''}`}>
                <div className="platform-card__top">
                  <span className="platform-logo" style={{ background: p.tone }}>
                    {p.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <h3>{p.name}</h3>
                    <span className="platform-region">
                      <MapPin size={12} /> {p.region}
                    </span>
                  </div>
                  {p.featured && <em className="platform-badge">{tx('Good for beginners', 'แนะนำสำหรับผู้เริ่มต้น')}</em>}
                </div>
                <dl>
                  <div>
                    <dt>{tx('Best for', 'เหมาะกับ')}</dt>
                    <dd>{p.bestFor}</dd>
                  </div>
                  <div>
                    <dt>{tx('Access & cost', 'การเข้าถึง & ค่าใช้จ่าย')}</dt>
                    <dd>{p.access}</dd>
                  </div>
                  <div className="platform-caution">
                    <dt>
                      <AlertTriangle size={13} /> {tx('Watch out', 'ข้อควรระวัง')}
                    </dt>
                    <dd>{p.caution}</dd>
                  </div>
                </dl>
                <a href={p.url} target="_blank" rel="noreferrer" className="platform-link">
                  {tx(`Open ${p.name}`, `เปิด ${p.name}`)} <ExternalLink size={14} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SOURCING BRIEFS */}
      <section className="section section--briefs" id="sourcing-briefs">
        <div className="container">
          <div className="section-head section-head--inline">
            <div>
              <span className="eyebrow eyebrow--red">
                <FileSearch size={14} /> {tx('Sourcing briefs', 'ข้อมูลการจัดหา')}
              </span>
              <h2>
                {activeQuery
                  ? tx(`Recommended sourcing clusters for “${activeQuery}”`, `แหล่งผลิตที่แนะนำสำหรับ “${activeQuery}”`)
                  : tx('Sourcing clusters and documents to request, by product', 'แหล่งผลิตและเอกสารที่ต้องขอ แยกตามสินค้า')}
              </h2>
              <p>
                {tx(
                  'Cluster information is general industry knowledge, not a list of specific factories — use it to ask better questions and screen suppliers.',
                  'ข้อมูลเชิงแหล่งผลิตเป็นความรู้ทั่วไปของอุตสาหกรรม ไม่ใช่รายชื่อโรงงานเฉพาะเจาะจง — ใช้เป็นแนวทางตั้งคำถามและคัดกรองซัพพลายเออร์',
                )}
              </p>
            </div>
            {activeQuery && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearSearch}>
                <X size={14} /> {tx('Clear search', 'ล้างการค้นหา')}
              </button>
            )}
          </div>

          {matchingNeeds.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <div className="empty-state__icon">
                <FileSearch size={28} />
              </div>
              <h3>{tx(`No sourcing brief for “${activeQuery}” yet`, `ยังไม่มี sourcing brief สำหรับ “${activeQuery}”`)}</h3>
              <p>
                {tx(
                  'Try a close term such as pulses, cashew, solar, packaging, foam machine, barley, cardamom or tuna — or use the platforms above to find real suppliers and adapt the RFQ template.',
                  'ลองค้นหาด้วยคำใกล้เคียง เช่น pulses, cashew, solar, packaging, foam machine, barley, cardamom หรือ tuna — หรือใช้แพลตฟอร์มด้านบนเพื่อค้นหาซัพพลายเออร์จริง แล้วนำ RFQ ไปปรับใช้ได้ทันที',
                )}
              </p>
              <div>
                <button type="button" className="btn btn--primary" onClick={clearSearch}>
                  {tx('View all 8 briefs', 'ดู brief ทั้ง 8 กลุ่ม')}
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => openRfq({ product: activeQuery, note: tx('Looking for suppliers for this product.', 'ต้องการจัดหาซัพพลายเออร์สำหรับสินค้านี้') })}
                >
                  <Target size={15} /> {tx(`Create an RFQ for ${activeQuery}`, `สร้าง RFQ สำหรับ ${activeQuery}`)}
                </button>
              </div>
            </div>
          ) : (
            <div className="brief-list">
              {matchingNeeds.map((need) => {
                const isOpen = expanded === need.id;
                return (
                  <article key={need.id} className={`brief-card ${isOpen ? 'is-open' : ''}`}>
                    <button
                      type="button"
                      className="brief-card__head"
                      onClick={() => setExpanded(isOpen ? null : need.id)}
                      aria-expanded={isOpen}
                    >
                      <span className="brief-card__icon">
                        <Layers size={20} />
                      </span>
                      <span className="brief-card__title">
                        <em>{need.category}</em>
                        <strong>{need.product}</strong>
                      </span>
                      <span className="brief-card__clusters">
                        {need.clusters.slice(0, 3).map((c) => (
                          <i key={c}>{c}</i>
                        ))}
                        {need.clusters.length > 3 && <i>+{need.clusters.length - 3}</i>}
                      </span>
                      <ChevronDown size={20} className="brief-card__chevron" />
                    </button>
                    {isOpen && (
                      <div className="brief-card__body">
                        <div className="brief-block">
                          <h4>
                            <MapPin size={15} /> {tx('Manufacturing clusters to consider', 'คลัสเตอร์แหล่งผลิตที่ควรพิจารณา')}
                          </h4>
                          <div className="cluster-chips">
                            {need.clusters.map((c) => (
                              <span key={c}>{c}</span>
                            ))}
                          </div>
                        </div>
                        <div className="brief-grid">
                          <div className="brief-block">
                            <h4>
                              <ClipboardCheck size={15} /> {tx('Key documents to request', 'เอกสารสำคัญที่ต้องขอ')}
                            </h4>
                            <ul className="check-list check-list--compact">
                              {need.mustHave.map((m) => (
                                <li key={m}>
                                  <CheckCircle2 size={15} /> <span>{m}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="brief-block">
                            <h4>
                              <ListChecks size={15} /> {tx('Quality control checks', 'จุดตรวจคุณภาพ (QC)')}
                            </h4>
                            <ul className="dot-list">
                              {need.qc.map((q) => (
                                <li key={q}>{q}</li>
                              ))}
                            </ul>
                            <div className="proof-box">
                              <ShieldCheck size={17} />
                              <p>
                                <strong>{tx('Evidence to get before deciding:', 'หลักฐานที่ควรได้ก่อนตัดสินใจ:')}</strong> {need.proof}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="brief-card__actions">
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() =>
                              openRfq({
                                product: need.product,
                                category: rfqCategoryByNeed[need.id] || 'Other',
                                note:
                                  lang === 'th'
                                    ? `ต้องการซัพพลายเออร์: ${need.product} — เอกสารที่ต้องขอ: ${need.mustHave[0]}`
                                    : `Looking for suppliers: ${need.product} — required document: ${need.mustHave[0]}`,
                              })
                            }
                          >
                            <Sparkles size={15} /> {tx('Create an RFQ for this product', 'สร้าง RFQ สำหรับสินค้านี้')}
                          </button>
                          <Link to={`/buyer-leads?q=${encodeURIComponent(need.keywords[0])}`} className="btn btn--ghost btn--sm">
                            {tx('See related buying requests', 'ดูความต้องการซื้อที่เกี่ยวข้อง')} <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* WORKFLOW */}
      <section className="section section--workflow" id="workflow">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <ShieldCheck size={14} /> {tx('From search to first shipment', 'ตั้งแต่ค้นหาจนถึงการส่งมอบครั้งแรก')}
            </span>
            <h2>{tx('7 steps to select and verify a supplier', 'ขั้นตอนคัดเลือกและตรวจสอบซัพพลายเออร์ 7 ขั้น')}</h2>
            <p>
              {tx(
                'Follow the order and do not skip verification just to move faster — paying the wrong party costs far more than the time you save.',
                'ทำตามลำดับ อย่าข้ามขั้นตรวจสอบเพียงเพราะต้องการให้ทันดีล — ความเสียหายจากการจ่ายเงินผิดคนสูงกว่าค่าเสียเวลาหลายเท่า',
              )}
            </p>
          </div>
          <div className="workflow-grid">
            {workflowSteps.map((s, i) => (
              <article key={s.step} className="workflow-step">
                <div className="workflow-step__top">
                  <span className="workflow-step__no">{s.step}</span>
                  <span className="workflow-step__icon">
                    <s.icon size={21} />
                  </span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
                {i < workflowSteps.length - 1 && <span className="workflow-step__line" aria-hidden="true" />}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CHECKLIST + RED FLAGS */}
      <section className="section section--checks" id="verification">
        <div className="container">
          <div className="checks-layout">
            <div className="checks-main">
              <div className="section-head">
                <span className="eyebrow eyebrow--red">
                  <ClipboardCheck size={14} /> {tx('Supplier due diligence', 'การตรวจสอบซัพพลายเออร์')}
                </span>
                <h2>{tx('Supplier checklist before you pay', 'เช็กลิสต์ตรวจซัพพลายเออร์ก่อนจ่ายเงิน')}</h2>
                <p>
                  {tx(
                    'Use this as a working file with your purchasing team or adviser. The simple rule: the name on the contract, the bank account and the certificate issuer must all match.',
                    'ใช้รายการนี้เป็นไฟล์ทำงานร่วมกับทีมจัดซื้อหรือที่ปรึกษา กฎง่าย ๆ คือ “ชื่อในสัญญา ชื่อบัญชี และชื่อผู้ออกใบรับรอง ต้องตรงกัน”',
                  )}
                </p>
              </div>
              <div className="checks-grid">
                {verificationChecks.map((group) => (
                  <article key={group.group} className="check-card">
                    <h3>
                      <ShieldCheck size={17} /> {group.group}
                    </h3>
                    <ul>
                      {group.items.map((item) => (
                        <li key={item}>
                          <span className="fake-check" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>

            <aside className="redflag-card">
              <div className="redflag-card__head">
                <ShieldAlert size={22} />
                <div>
                  <span>STOP &amp; VERIFY</span>
                  <h3>{tx('Supplier red flags', 'สัญญาณอันตรายจากซัพพลายเออร์')}</h3>
                </div>
              </div>
              <ul>
                {supplierRedFlags.map((flag) => (
                  <li key={flag}>
                    <AlertTriangle size={15} /> <span>{flag}</span>
                  </li>
                ))}
              </ul>
              <p>
                {tx(
                  'If you see any of these: pause, keep written evidence and verify through independent channels (official website, company phone, company registry or bank) before continuing.',
                  'หากพบข้อใดข้อหนึ่ง: หยุดเจรจา เก็บหลักฐานเป็นลายลักษณ์อักษร และตรวจสอบผ่านช่องทางอิสระ (เว็บไซต์ทางการ โทรศัพท์บริษัท ทะเบียนพาณิชย์ หรือธนาคาร) ก่อนดำเนินการต่อ',
                )}
              </p>
            </aside>
          </div>
        </div>
      </section>

      {/* RFQ TEMPLATE */}
      <section className="section section--rfq-template" id="rfq-template">
        <div className="container">
          <div className="rfq-template">
            <div className="rfq-template__copy">
              <span className="eyebrow eyebrow--light">
                <Sparkles size={14} /> {tx('Copy-ready template', 'เทมเพลตพร้อมคัดลอก')}
              </span>
              <h2>{tx('Supplier RFQ template (English)', 'เทมเพลต RFQ ซัพพลายเออร์ (ภาษาอังกฤษ)')}</h2>
              <p>
                {tx(
                  'Send the same message to every supplier, editing only the bracketed fields, so every quotation comes back in a comparable format.',
                  'ส่งข้อความเดียวกันนี้ให้ซัพพลายเออร์ทุกเจ้าโดยแก้เฉพาะวงเล็บเหลี่ยม เพื่อให้ได้ใบเสนอราคาในรูปแบบเดียวกันและเปรียบเทียบได้จริง',
                )}
              </p>
              <ul>
                <li>
                  <Check size={15} /> {tx('State specification, quantity, Incoterms and delivery date', 'ระบุสเปก ปริมาณ Incoterms และวันส่งมอบ')}
                </li>
                <li>
                  <Check size={15} /> {tx('Ask for price, MOQ, lead time, certificates and sample terms', 'ขอราคา MOQ lead time ใบรับรอง และเงื่อนไขตัวอย่าง')}
                </li>
                <li>
                  <Check size={15} /> {tx('Signal that a trial order and long-term supply are possible', 'ประกาศว่ากำลังพิจารณาออเดอร์ทดลองและระยะยาว')}
                </li>
              </ul>
              <button type="button" className="btn btn--white" onClick={copyRfq}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? tx('Copied', 'คัดลอกแล้ว') : tx('Copy RFQ template', 'คัดลอกเทมเพลต RFQ')}
              </button>
            </div>
            <div className="rfq-template__pre">
              <div className="rfq-template__bar">
                <span>
                  <ClipboardCopy size={15} /> Supplier RFQ — English
                </span>
                <em>{tx('13 buyer leads in our live report', '13 ประกาศซื้อในรายงานสดของเรา')}</em>
              </div>
              <pre>{genericRfq}</pre>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--next">
        <div className="container">
          <div className="next-band">
            <div>
              <h2>
                {tx(
                  'Found a supplier worth screening? Move on to costs and contracts.',
                  'มีซัพพลายเออร์ที่ผ่านการคัดกรองแล้ว? ไปต่อที่ต้นทุนและสัญญา',
                )}
              </h2>
              <p>
                {tx(
                  'Calculate your landed cost, check payment terms and review the documents you need before placing the order.',
                  'คำนวณต้นทุนนำเข้าถึงมือ ตรวจสอบเงื่อนไขชำระเงิน และดูเอกสารที่ต้องออกก่อนสั่งซื้อจริง',
                )}
              </p>
            </div>
            <div>
              <Link to="/trade-desk#calculator" className="btn btn--primary btn--lg">
                {tx('Calculate cost & profit', 'คำนวณต้นทุนและกำไร')} <ArrowRight size={17} />
              </Link>
              <Link to="/buyer-leads" className="btn btn--ghost btn--lg">
                {tx('View Buyer Leads', 'ดูประกาศซื้อ')} <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
