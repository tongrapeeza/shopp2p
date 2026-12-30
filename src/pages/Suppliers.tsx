import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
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
  Info,
  Layers,
  ListChecks,
  MapPin,
  Search,
  ShieldAlert,
  ShieldCheck,
  Ship,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import { useApp } from '../AppContext';
import {
  platforms,
  sourcingIcons,
  supplierNeeds,
  supplierRedFlags,
  verificationChecks,
  workflowSteps,
} from '../data/suppliers';
import { leads } from '../data/leads';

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
  const [searchParams, setSearchParams] = useSearchParams();
  const qParam = searchParams.get('q') || '';
  const [input, setInput] = useState(qParam);
  const [activeQuery, setActiveQuery] = useState(qParam);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(supplierNeeds[0]?.id ?? null);

  useEffect(() => {
    document.title = 'Supplier Discovery & Verification | ShopP2P';
  }, []);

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
  }, [activeQuery]);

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
      showToast('คัดลอกเทมเพลต RFQ ซัพพลายเออร์แล้ว');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('คัดลอกไม่สำเร็จ — กรุณาเลือกข้อความในช่องแล้วคัดลอกด้วยตนเอง');
    }
  };

  return (
    <main className="suppliers-page">
      <section className="page-hero page-hero--suppliers">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span>/</span>
            <span>Supplier Discovery</span>
          </nav>
          <div className="page-hero__grid">
            <div className="page-hero__copy">
              <span className="eyebrow eyebrow--light">
                <Factory size={14} /> Supplier discovery &amp; verification
              </span>
              <h1>
                ค้นหาโรงงาน ผู้ผลิต และผู้ส่งออก
                <small>ที่จับคู่กับความต้องการซื้อจริง — พร้อมวิธีตรวจสอบก่อนจ่ายเงิน</small>
              </h1>
              <p>
                เราไม่สร้างรายชื่อซัพพลายเออร์ขึ้นเอง แต่ให้เครื่องมือที่ใช้ได้จริง: แพลตฟอร์มที่เชื่อถือได้
                คลัสเตอร์แหล่งผลิตตามสินค้า เอกสารที่ต้องขอ และเช็กลิสต์ตรวจโรงงานก่อนสั่งซื้อ
              </p>
              <form className="supplier-search" onSubmit={submitSearch}>
                <Search size={18} />
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="ค้นหาสินค้าที่ต้องการจัดหา เช่น solar panels, pulses, packaging…"
                  aria-label="Search supplier sourcing briefs"
                />
                {input && (
                  <button type="button" onClick={clearSearch} aria-label="Clear search">
                    <X size={16} />
                  </button>
                )}
                <button type="submit">ค้นหา</button>
              </form>
              <div className="page-hero__meta">
                <span>
                  <CheckCircle2 size={14} /> 10 แพลตฟอร์มที่คัดสรร
                </span>
                <span>
                  <CheckCircle2 size={14} /> 8 sourcing briefs ตามกลุ่มสินค้า
                </span>
                <span>
                  <CheckCircle2 size={14} /> ไม่มีรายชื่อโรงงานสมมติ
                </span>
              </div>
            </div>
            <div className="hero-side-card">
              <div className="hero-side-card__icon">
                <ShieldCheck size={26} />
              </div>
              <h3>หลักการเลือกซัพพลายเออร์ของเรา</h3>
              <ul>
                <li>
                  <Check size={15} /> ตรวจนิติบุคคลและบัญชีธนาคารก่อนจ่ายเงินทุกครั้ง
                </li>
                <li>
                  <Check size={15} /> ขอวิดีโอโรงงานสดหรือจ้างบุคคลที่สามเข้าตรวจ
                </li>
                <li>
                  <Check size={15} /> เริ่มจากออเดอร์ทดลองก่อนขยายปริมาณ
                </li>
                <li>
                  <Check size={15} /> เก็บเอกสารทุกฉบับให้ตรงชื่อคู่สัญญาและสินค้า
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
              <Globe2 size={14} /> Where to search
            </span>
            <h2>แพลตฟอร์มค้นหาซัพพลายเออร์ที่ใช้ได้จริง</h2>
            <p>
              ทุกแพลตฟอร์มด้านล่างเป็นเว็บไซต์จริง เราไม่ได้เป็นเจ้าของหรือได้รับค่าคอมมิชชัน
              ค่าใช้จ่ายและเงื่อนไขการเข้าถึงอาจเปลี่ยนแปลง — โปรดตรวจสอบบนหน้าทางการก่อนสมัครหรือชำระเงิน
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
                  {p.featured && <em className="platform-badge">แนะนำสำหรับผู้เริ่มต้น</em>}
                </div>
                <dl>
                  <div>
                    <dt>เหมาะกับ</dt>
                    <dd>{p.bestFor}</dd>
                  </div>
                  <div>
                    <dt>การเข้าถึง &amp; ค่าใช้จ่าย</dt>
                    <dd>{p.access}</dd>
                  </div>
                  <div className="platform-caution">
                    <dt>
                      <AlertTriangle size={13} /> ข้อควรระวัง
                    </dt>
                    <dd>{p.caution}</dd>
                  </div>
                </dl>
                <a href={p.url} target="_blank" rel="noreferrer" className="platform-link">
                  เปิด {p.name} <ExternalLink size={14} />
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
                <FileSearch size={14} /> Sourcing briefs
              </span>
              <h2>
                {activeQuery ? (
                  <>
                    แหล่งผลิตที่แนะนำสำหรับ “{activeQuery}”
                  </>
                ) : (
                  'แหล่งผลิตและเอกสารที่ต้องขอ แยกตามสินค้า'
                )}
              </h2>
              <p>
                ข้อมูลเชิงแหล่งผลิตเป็นความรู้ทั่วไปของอุตสาหกรรม ไม่ใช่รายชื่อโรงงานเฉพาะเจาะจง — ใช้เป็นแนวทางตั้งคำถามและคัดกรองซัพพลายเออร์
              </p>
            </div>
            {activeQuery && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={clearSearch}>
                <X size={14} /> ล้างการค้นหา
              </button>
            )}
          </div>

          {matchingNeeds.length === 0 ? (
            <div className="empty-state empty-state--compact">
              <div className="empty-state__icon">
                <FileSearch size={28} />
              </div>
              <h3>ยังไม่มี sourcing brief สำหรับ “{activeQuery}”</h3>
              <p>
                ลองค้นหาด้วยคำใกล้เคียง เช่น pulses, cashew, solar, packaging, foam machine, barley, cardamom หรือ tuna
                — หรือใช้แพลตฟอร์มด้านบนเพื่อค้นหาซัพพลายเออร์จริง แล้วนำ RFQ ไปปรับใช้ได้ทันที
              </p>
              <div>
                <button type="button" className="btn btn--primary" onClick={clearSearch}>
                  ดู brief ทั้ง 8 กลุ่ม
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  onClick={() => openRfq({ product: activeQuery, note: 'ต้องการจัดหาซัพพลายเออร์สำหรับสินค้านี้' })}
                >
                  <Target size={15} /> สร้าง RFQ สำหรับ {activeQuery}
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
                            <MapPin size={15} /> คลัสเตอร์แหล่งผลิตที่ควรพิจารณา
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
                              <ClipboardCheck size={15} /> เอกสารสำคัญที่ต้องขอ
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
                              <ListChecks size={15} /> จุดตรวจคุณภาพ (QC)
                            </h4>
                            <ul className="dot-list">
                              {need.qc.map((q) => (
                                <li key={q}>{q}</li>
                              ))}
                            </ul>
                            <div className="proof-box">
                              <ShieldCheck size={17} />
                              <p>
                                <strong>หลักฐานที่ควรได้ก่อนตัดสินใจ:</strong> {need.proof}
                              </p>
                            </div>
                          </div>
                        </div>
                        <div className="brief-card__actions">
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            onClick={() => openRfq({ product: need.product, category: need.category, note: `ต้องการซัพพลายเออร์: ${need.product} — เอกสารที่ต้องขอ: ${need.mustHave[0]}` })}
                          >
                            <Sparkles size={15} /> สร้าง RFQ สำหรับสินค้านี้
                          </button>
                          <Link to={`/buyer-leads?q=${encodeURIComponent(need.keywords[0])}`} className="btn btn--ghost btn--sm">
                            ดูความต้องการซื้อที่เกี่ยวข้อง <ArrowRight size={15} />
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
              <Ship size={14} /> From search to first shipment
            </span>
            <h2>ขั้นตอนคัดเลือกและตรวจสอบซัพพลายเออร์ 7 ขั้น</h2>
            <p>ทำตามลำดับ อย่าข้ามขั้นตรวจสอบเพียงเพราะต้องการให้ทันดีล — ความเสียหายจากการจ่ายเงินผิดคนสูงกว่าค่าเสียเวลาหลายเท่า</p>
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
                  <ClipboardCheck size={14} /> Supplier due diligence
                </span>
                <h2>เช็กลิสต์ตรวจซัพพลายเออร์ก่อนจ่ายเงิน</h2>
                <p>ใช้รายการนี้เป็นไฟล์ทำงานร่วมกับทีมจัดซื้อหรือที่ปรึกษา กฎง่าย ๆ คือ “ชื่อในสัญญา ชื่อบัญชี และชื่อผู้ออกใบรับรอง ต้องตรงกัน”</p>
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
                  <h3>สัญญาณอันตรายจากซัพพลายเออร์</h3>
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
                หากพบข้อใดข้อหนึ่ง: หยุดเจรจา เก็บหลักฐานเป็นลายลักษณ์อักษร และตรวจสอบผ่านช่องทางอิสระ (เว็บไซต์ทางการ โทรศัพท์บริษัท ทะเบียนพาณิชย์ หรือธนาคาร) ก่อนดำเนินการต่อ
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
                <Sparkles size={14} /> Copy-ready template
              </span>
              <h2>เทมเพลต RFQ ซัพพลายเออร์ (ภาษาอังกฤษ)</h2>
              <p>
                ส่งข้อความเดียวกันนี้ให้ซัพพลายเออร์ทุกเจ้าโดยแก้เฉพาะวงเล็บเหลี่ยม เพื่อให้ได้ใบเสนอราคาในรูปแบบเดียวกันและเปรียบเทียบได้จริง
              </p>
              <ul>
                <li>
                  <Check size={15} /> ระบุสเปก ปริมาณ Incoterms และวันส่งมอบ
                </li>
                <li>
                  <Check size={15} /> ขอราคา MOQ lead time ใบรับรอง และเงื่อนไขตัวอย่าง
                </li>
                <li>
                  <Check size={15} /> ประกาศว่ากำลังพิจารณาออเดอร์ทดลองและระยะยาว
                </li>
              </ul>
              <button type="button" className="btn btn--white" onClick={copyRfq}>
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'คัดลอกแล้ว' : 'คัดลอกเทมเพลต RFQ'}
              </button>
            </div>
            <div className="rfq-template__pre">
              <div className="rfq-template__bar">
                <span>
                  <ClipboardCopy size={15} /> Supplier RFQ — English
                </span>
                <em>{leads.length} buyer leads in our live report</em>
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
              <h2>มีซัพพลายเออร์ที่ผ่านการคัดกรองแล้ว? ไปต่อที่ต้นทุนและสัญญา</h2>
              <p>คำนวณต้นทุนนำเข้าถึงมือ ตรวจสอบเงื่อนไขชำระเงิน และดูเอกสารที่ต้องออกก่อนสั่งซื้อจริง</p>
            </div>
            <div>
              <Link to="/trade-desk#calculator" className="btn btn--primary btn--lg">
                คำนวณต้นทุนและกำไร <ArrowRight size={17} />
              </Link>
              <Link to="/buyer-leads" className="btn btn--ghost btn--lg">
                ดู Buyer Leads <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
