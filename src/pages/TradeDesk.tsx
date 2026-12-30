import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardCopy,
  Copy,
  FileText,
  Handshake,
  Info,
  Mail,
  RefreshCw,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { useI18n } from '../i18n';
import { leads } from '../data/leads';
import { localizeLead } from '../data/leadsEn';
import {
  incoterms as incotermsTh,
  negotiationLevers as negotiationLeversTh,
  negotiationSteps as negotiationStepsTh,
  paymentTerms as paymentTermsTh,
  tradeDocs as tradeDocsTh,
} from '../data/trade';
import {
  incotermsEn,
  negotiationLeversEn,
  negotiationStepsEn,
  paymentTermsEn,
  tradeDocsEn,
} from '../data/tradeEn';
import { buildEmail, buildSupplierRfq, emailSubject, rfqSubject, type EmailStage } from '../lib/outreach';
import { flagEmoji } from '../lib/format';

type CalcKey =
  | 'unitPrice'
  | 'quantity'
  | 'freight'
  | 'insurancePct'
  | 'dutyPct'
  | 'vatPct'
  | 'inland'
  | 'bankPct'
  | 'other'
  | 'commissionPct'
  | 'targetMarginPct';

type CalcState = Record<CalcKey, string>;

const pulsePreset: CalcState = {
  unitPrice: '0.85', quantity: '24000', freight: '2800', insurancePct: '0.3', dutyPct: '5', vatPct: '7',
  inland: '450', bankPct: '0.5', other: '300', commissionPct: '3', targetMarginPct: '10',
};

const emptyPreset: CalcState = {
  unitPrice: '1.00', quantity: '1000', freight: '500', insurancePct: '0.3', dutyPct: '5', vatPct: '7',
  inland: '150', bankPct: '0.5', other: '0', commissionPct: '2', targetMarginPct: '10',
};

const num = (v: string) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const usd = (v: number, digits = 2) =>
  v.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits });

export default function TradeDesk() {
  const { showToast, openRfq } = useApp();
  const { lang, tx } = useI18n();
  const [calc, setCalc] = useState<CalcState>(pulsePreset);
  const [preset, setPreset] = useState<'pulse' | 'custom'>('pulse');
  const [stage, setStage] = useState<EmailStage | 'supplier'>('first');
  const [leadId, setLeadId] = useState(leads[0].id);
  const [copied, setCopied] = useState(false);
  const [openDoc, setOpenDoc] = useState<string | null>('quotation');

  const tradeDocs = lang === 'th' ? tradeDocsTh : tradeDocsEn;
  const paymentTerms = lang === 'th' ? paymentTermsTh : paymentTermsEn;
  const incoterms = lang === 'th' ? incotermsTh : incotermsEn;
  const negotiationSteps = lang === 'th' ? negotiationStepsTh : negotiationStepsEn;
  const negotiationLevers = lang === 'th' ? negotiationLeversTh : negotiationLeversEn;

  useEffect(() => {
    document.title = tx(
      'Trade Desk — Cost, Outreach & Documents | ShopP2P',
      'Trade Desk — ต้นทุน อีเมลติดต่อ และเอกสารการค้า | ShopP2P',
    );
  }, [lang, tx]);

  const calcInputs: {
    group: string;
    note: string;
    fields: { key: CalcKey; label: string; hint: string; prefix?: string; suffix?: string; step?: string }[];
  }[] = [
    {
      group: tx('Product cost & quantity', 'ต้นทุนสินค้าและปริมาณ'),
      note: tx('Use the FOB/EXW price from your supplier quotation', 'ใช้ราคา FOB/EXW จากใบเสนอราคาซัพพลายเออร์'),
      fields: [
        { key: 'unitPrice', label: tx('Unit price (FOB/EXW)', 'ราคาต่อหน่วย (FOB/EXW)'), hint: tx('Price per piece / kg / ton', 'ราคาต่อ 1 ชิ้น/กก./ตัน'), prefix: '$', step: '0.01' },
        { key: 'quantity', label: tx('Total quantity in the order', 'ปริมาณรวมในออเดอร์'), hint: tx('Same unit as the unit price', 'จำนวนหน่วยเดียวกันกับราคาต่อหน่วย'), step: '1' },
      ],
    },
    {
      group: tx('Freight, taxes & landed costs', 'ค่าขนส่ง ภาษี และต้นทุนปลายทาง'),
      note: tx('Estimate with your forwarder and verify the real duty rate before quoting', 'ประเมินจาก Forwarder และพิกัดศุลกากรจริงก่อนเสนอราคา'),
      fields: [
        { key: 'freight', label: tx('Total international freight', 'ค่าขนส่งระหว่างประเทศรวม'), hint: tx('Container / air freight / forwarder fees', 'ค่าตู้/ค่าขนส่งทางอากาศ/ค่าธรรมเนียม Forwarder'), prefix: '$', step: '10' },
        { key: 'insurancePct', label: tx('Insurance rate', 'อัตราประกันภัย'), hint: tx('Charged on goods value + freight', 'คิดจากมูลค่าสินค้า + ค่าขนส่ง'), suffix: '%', step: '0.1' },
        { key: 'dutyPct', label: tx('Import duty rate', 'อัตราอากรนำเข้า'), hint: tx('Based on HS code and origin', 'ตาม HS Code และประเทศกำเนิด'), suffix: '%', step: '0.5' },
        { key: 'vatPct', label: tx('VAT / import tax', 'VAT / ภาษีมูลค่าเพิ่ม'), hint: tx('Charged on CIF + duty (may be recoverable later)', 'คิดจาก CIF + อากร (อาจขอคืนได้ภายหลัง)'), suffix: '%', step: '0.5' },
        { key: 'inland', label: tx('Inland transport & warehouse', 'ค่าขนส่งภายใน + คลังสินค้า'), hint: tx('Port→warehouse, THC and document fees', 'ค่าขนส่งท่าเรือ→คลัง ค่า THC/เอกสาร'), prefix: '$', step: '10' },
        { key: 'other', label: tx('Other costs', 'ต้นทุนอื่น ๆ'), hint: tx('Inspection, samples, certificates, bank charges', 'ค่าตรวจสอบ ตัวอย่าง ใบรับรอง ค่าธรรมเนียมธนาคาร'), prefix: '$', step: '10' },
      ],
    },
    {
      group: tx('Selling costs & target profit', 'ค่าดำเนินการและเป้าหมายกำไร'),
      note: tx('Commission is based on sales, so we divide by (1 − margin% − commission%)', 'ค่าคอมมิชชันคิดจากยอดขายสุทธิ จึงหารด้วย (1 − กำไร% − คอมมิชชัน%)'),
      fields: [
        { key: 'bankPct', label: tx('Bank / payment fees', 'ค่าธรรมเนียมธนาคาร/การชำระเงิน'), hint: tx('Estimated on goods value', 'ประมาณการจากมูลค่าสินค้า'), suffix: '%', step: '0.1' },
        { key: 'commissionPct', label: tx('Sales commission / agency fee', 'ค่าคอมมิชชัน/ค่าดำเนินการขาย'), hint: tx('As % of selling price', 'คิดเป็น % ของราคาขาย'), suffix: '%', step: '0.5' },
        { key: 'targetMarginPct', label: tx('Target net profit margin', 'กำไรสุทธิเป้าหมาย'), hint: tx('As % of selling price (not markup)', 'คิดเป็น % ของราคาขาย (ไม่ใช่ markup)'), suffix: '%', step: '0.5' },
      ],
    },
  ];

  const outreachStages: { id: EmailStage | 'supplier'; label: string; when: string; desc: string }[] = [
    { id: 'first', label: tx('First contact', 'ติดต่อครั้งแรก'), when: tx('Day 0', 'วันที่ 0'), desc: tx('Introduce yourself, mirror the buyer’s requirement and offer your price / key questions.', 'แนะนำตัว สะท้อนความต้องการของผู้ซื้อ และเสนอราคา/คำถามที่จำเป็น') },
    { id: 'followup1', label: tx('Follow-up 1', 'ติดตามผล 1'), when: tx('Day 3', 'วันที่ 3'), desc: tx('Politely follow up, recap the offer and propose a next step (sample / formal quotation).', 'ทวงอย่างสุภาพ สรุปข้อเสนอ และเสนอบันไดขั้นถัดไป (ตัวอย่าง/ใบเสนอราคา)') },
    { id: 'followup2', label: tx('Follow-up 2', 'ติดตามผล 2'), when: tx('Day 7', 'วันที่ 7'), desc: tx('Close the loop professionally: ask whether the need is still open and request a forward.', 'ปิดวงจรอย่างมืออาชีพ ถามว่ายังเปิดอยู่ไหมและขอให้ forward ต่อ') },
    { id: 'supplier', label: 'Supplier RFQ', when: tx('Before quoting', 'ก่อนเสนอราคา'), desc: tx('Send to suppliers to request price, MOQ, certificates and lead time.', 'ส่งซัพพลายเออร์เพื่อขอราคา MOQ ใบรับรอง และเวลาผลิต') },
  ];

  const goldenRules =
    lang === 'th'
      ? [
          'ชื่อในสัญญา ชื่อผู้ออกใบแจ้งหนี้ และชื่อบัญชีผู้รับเงิน ต้องเป็นนิติบุคคลเดียวกัน',
          'อย่าไว้ใจอีเมลแจ้งเปลี่ยนเลขบัญชี — โทรยืนยันกับบริษัทผ่านช่องทางทางการที่คุณหาเอง',
          'เริ่มจากออเดอร์ทดลองและใช้การตรวจสอบก่อนส่ง (Pre-shipment Inspection)',
          'ระบุ Incoterms ปี (2020) และสถานที่ให้ชัดทุกครั้ง เช่น “CIF Jebel Ali Port, Incoterms® 2020”',
          'เก็บสำเนาเอกสารทุกฉบับและตรวจความสอดคล้องระหว่าง PI, L/C, CI, B/L และ Packing List',
          'ซื้อประกันสินค้าและประกันสินเชื่อการค้าเมื่อมูลค่าสูงหรือเงื่อนไขชำระเสี่ยง',
        ]
      : [
          'The name on the contract, the invoice issuer and the bank-account holder must be the same legal entity',
          'Do not trust an email that changes bank details — call the company on an official number you found yourself',
          'Start with a trial order and require pre-shipment inspection',
          'Always state the Incoterms year (2020) and named place, e.g. “CIF Jebel Ali Port, Incoterms® 2020”',
          'Keep copies of every document and check that PI, L/C, CI, B/L and Packing List agree',
          'Buy cargo insurance and trade-credit insurance for high-value orders or risky payment terms',
        ];

  const setField = (key: CalcKey, value: string) => {
    setCalc((prev) => ({ ...prev, [key]: value }));
    setPreset('custom');
  };

  const applyPreset = (p: 'pulse' | 'empty') => {
    setCalc(p === 'pulse' ? pulsePreset : emptyPreset);
    setPreset(p === 'pulse' ? 'pulse' : 'custom');
    showToast(
      p === 'pulse'
        ? tx('Sample loaded — these numbers are illustrative, not real market prices.', 'โหลดตัวอย่างสมมติแล้ว — ตัวเลขเหล่านี้ไม่ใช่ราคาตลาดจริง')
        : tx('Generic starting values loaded.', 'ตั้งค่าตัวอย่างเริ่มต้นสำหรับสินค้าทั่วไปแล้ว'),
    );
  };

  const c = useMemo(() => {
    const unitPrice = num(calc.unitPrice);
    const quantity = num(calc.quantity);
    const freight = num(calc.freight);
    const insurancePct = num(calc.insurancePct);
    const dutyPct = num(calc.dutyPct);
    const vatPct = num(calc.vatPct);
    const inland = num(calc.inland);
    const bankPct = num(calc.bankPct);
    const other = num(calc.other);
    const commissionPct = num(calc.commissionPct);
    const targetMarginPct = num(calc.targetMarginPct);

    const goods = unitPrice * quantity;
    const insurance = (goods + freight) * (insurancePct / 100);
    const cif = goods + freight + insurance;
    const duty = cif * (dutyPct / 100);
    const vat = (cif + duty) * (vatPct / 100);
    const bank = goods * (bankPct / 100);
    const landed = goods + freight + insurance + duty + vat + inland + bank + other;
    const landedPerUnit = quantity > 0 ? landed / quantity : 0;
    const denominator = 1 - (commissionPct + targetMarginPct) / 100;
    const feasible = denominator > 0.05 && quantity > 0;
    const sellPerUnit = feasible ? landedPerUnit / denominator : 0;
    const revenue = sellPerUnit * quantity;
    const commission = revenue * (commissionPct / 100);
    const netProfit = revenue - landed - commission;
    const netMargin = revenue > 0 ? (netProfit / revenue) * 100 : 0;
    const markup = landed > 0 ? (netProfit / landed) * 100 : 0;
    const grossProfitPerUnit = sellPerUnit - landedPerUnit;
    return {
      quantity, goods, freight, insurance, cif, duty, vat, inland, bank, other, commissionPct, targetMarginPct,
      landed, landedPerUnit, feasible, sellPerUnit, revenue, commission, netProfit, netMargin, markup, grossProfitPerUnit,
    };
  }, [calc]);

  const costItems = [
    { label: tx('Product cost', 'ต้นทุนสินค้า'), value: c.goods, color: '#2563eb' },
    { label: tx('International freight', 'ค่าขนส่งระหว่างประเทศ'), value: c.freight, color: '#0ea5e9' },
    { label: tx('Insurance', 'ประกันภัย'), value: c.insurance, color: '#14b8a6' },
    { label: tx('Import duty', 'อากรนำเข้า'), value: c.duty, color: '#f59e0b' },
    { label: tx('VAT / import tax', 'VAT / ภาษีนำเข้า'), value: c.vat, color: '#f97316' },
    { label: tx('Inland transport & warehouse', 'ค่าขนส่งภายใน & คลัง'), value: c.inland, color: '#8b5cf6' },
    { label: tx('Bank fees', 'ค่าธรรมเนียมธนาคาร'), value: c.bank, color: '#ec4899' },
    { label: tx('Other costs', 'ต้นทุนอื่น ๆ'), value: c.other, color: '#64748b' },
  ];

  const selectedLead = localizeLead(leads.find((l) => l.id === leadId) || leads[0], lang);
  const subject = stage === 'supplier' ? rfqSubject(selectedLead) : emailSubject(selectedLead, stage as EmailStage);
  const body = stage === 'supplier' ? buildSupplierRfq(selectedLead) : buildEmail(selectedLead, stage as EmailStage);

  const copyOutreach = async () => {
    try {
      await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
      setCopied(true);
      showToast(tx('Subject and body copied.', 'คัดลอกหัวเรื่องและเนื้อหาแล้ว'));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(tx('Copy failed — select the text and copy it manually.', 'คัดลอกไม่สำเร็จ — กรุณาเลือกข้อความในช่องแล้วคัดลอกด้วยตนเอง'));
    }
  };

  return (
    <main className="desk-page">
      <section className="page-hero page-hero--desk">
        <div className="page-hero__pattern" aria-hidden="true" />
        <div className="container page-hero__inner">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">{tx('Home', 'หน้าแรก')}</Link>
            <span>/</span>
            <span>Trade Desk</span>
          </nav>
          <div className="page-hero__grid">
            <div className="page-hero__copy">
              <span className="eyebrow eyebrow--light">
                <Handshake size={14} /> {tx('International trade execution toolkit', 'ชุดเครื่องมือบริหารการค้าระหว่างประเทศ')}
              </span>
              <h1>
                Trade Desk
                <small>
                  {tx(
                    'Calculate costs, negotiate, follow up and close with confidence',
                    'คำนวณต้นทุน เจรจา ติดตามผล และปิดการขายอย่างมืออาชีพ',
                  )}
                </small>
              </h1>
              <p>
                {tx(
                  'A working toolkit for traders and sourcing agents: turn landed cost into a selling price, draft a three-step follow-up sequence, plan the negotiation and check every trade document before paying.',
                  'เครื่องมือทำงานสำหรับเทรดเดอร์และตัวแทนจัดหา: คำนวณราคาขายจากต้นทุนนำเข้าจริง ร่างอีเมลติดตาม 3 จังหวะ วางแผนเจรจา และตรวจเอกสารการค้าระหว่างประเทศให้ครบก่อนโอนเงิน',
                )}
              </p>
              <div className="page-hero__actions">
                <a href="#calculator" className="btn btn--white">
                  <Calculator size={16} /> {tx('Start with landed cost', 'เริ่มคำนวณต้นทุน')}
                </a>
                <a href="#outreach" className="btn btn--outline-light">
                  <Mail size={16} /> {tx('View email templates', 'ดูเทมเพลตอีเมล')}
                </a>
              </div>
            </div>
            <div className="hero-side-card hero-side-card--desk">
              <div className="hero-side-card__icon">
                <ShieldCheck size={26} />
              </div>
              <h3>{tx('Target for every deal', 'เป้าหมายของทุกดีล')}</h3>
              <div className="desk-goals">
                <div>
                  <strong>10–20%</strong>
                  <span>{tx('Target net margin per order after all costs', 'กำไรสุทธิเป้าหมายต่อออเดอร์ (หลังหักทุกต้นทุน)')}</span>
                </div>
                <div>
                  <strong>≤ 30%</strong>
                  <span>{tx('Capital tied up before delivery — use L/C or a partial deposit', 'เงินทุนจมก่อนส่งมอบ — ใช้ L/C หรือมัดจำบางส่วน')}</span>
                </div>
                <div>
                  <strong>0</strong>
                  <span>{tx('Payments to an account not matching the contracting party', 'การโอนเงินเข้าบัญชีที่ไม่ตรงชื่อคู่สัญญา')}</span>
                </div>
              </div>
              <p className="desk-goals__note">
                {tx('These figures are a starting guideline, not investment advice.', 'ตัวเลขเป็นแนวทางตั้งต้น ไม่ใช่คำแนะนำการลงทุน')}
              </p>
            </div>
          </div>
          <nav className="desk-anchors" aria-label={tx('Trade desk sections', 'ส่วนต่าง ๆ ของ Trade Desk')}>
            <a href="#calculator"><Calculator size={15} /> {tx('Cost & Margin', 'ต้นทุน & กำไร')}</a>
            <a href="#outreach"><Mail size={15} /> {tx('Email Sequence', 'ลำดับอีเมล')}</a>
            <a href="#negotiation"><Handshake size={15} /> {tx('Negotiation Plan', 'แผนเจรจา')}</a>
            <a href="#documents"><FileText size={15} /> {tx('Documents', 'เอกสาร')}</a>
            <a href="#risk"><ShieldAlert size={15} /> {tx('Payment & Risk', 'ชำระเงิน & ความเสี่ยง')}</a>
          </nav>
        </div>
      </section>

      {/* CALCULATOR */}
      <section className="section section--calculator" id="calculator">
        <div className="container">
          <div className="section-head section-head--inline">
            <div>
              <span className="eyebrow eyebrow--red">
                <Calculator size={14} /> {tx('Landed cost & selling price', 'ต้นทุนถึงมือและราคาขาย')}
              </span>
              <h2>{tx('Landed cost, selling price, profit and commission calculator', 'เครื่องคำนวณต้นทุนนำเข้า ราคาขาย กำไร และค่าคอมมิชชัน')}</h2>
              <p>
                {tx(
                  'Enter real costs from supplier quotations and your forwarder; the tool calculates landed cost, the required selling price and net profit after commission.',
                  'ใส่ต้นทุนจริงจากใบเสนอราคาและ Forwarder ระบบจะคำนวณต้นทุนถึงมือ ราคาขายที่ต้องเสนอ และกำไรสุทธิหลังหักค่าคอมมิชชัน',
                )}
              </p>
            </div>
            <div className="preset-buttons">
              <button type="button" className={`btn btn--sm ${preset === 'pulse' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => applyPreset('pulse')}>
                <Sparkles size={14} /> {tx('Illustrative example: 24 MT pulses', 'ตัวอย่างสมมติ: พัลส์ 24 ตัน')}
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => applyPreset('empty')}>
                <RefreshCw size={14} /> {tx('Generic starting values', 'ค่าเริ่มต้นทั่วไป')}
              </button>
            </div>
          </div>

          <div className="calc-layout">
            <div className="calc-inputs">
              <div className="calc-warning">
                <Info size={17} />
                <span>
                  {lang === 'th' ? (
                    <>
                      ตัวอย่างพัลส์ 24 ตันเป็น <strong>ตัวเลขสมมติเพื่อสาธิตสูตร</strong> ไม่ใช่ราคาตลาดจริงหรือคำแนะนำการลงทุน
                      โปรดแทนที่ด้วยราคาจากใบเสนอราคาและอัตราภาษีที่ตรวจสอบแล้ว
                    </>
                  ) : (
                    <>
                      The 24 MT pulses example is <strong>illustrative data for demonstrating the formula</strong>, not a market
                      price or investment advice. Replace every input with real quotation and tax figures.
                    </>
                  )}
                </span>
              </div>

              {calcInputs.map((group) => (
                <fieldset key={group.group} className="calc-group">
                  <legend>
                    {group.group} <small>{group.note}</small>
                  </legend>
                  <div className="calc-fields">
                    {group.fields.map((f) => (
                      <label key={f.key} className="calc-field">
                        <span>{f.label}</span>
                        <div className="calc-input">
                          {f.prefix && <i>{f.prefix}</i>}
                          <input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step={f.step || '0.01'}
                            value={calc[f.key]}
                            onChange={(e) => setField(f.key, e.target.value)}
                          />
                          {f.suffix && <i>{f.suffix}</i>}
                        </div>
                        <small>{f.hint}</small>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>

            <aside className="calc-result" aria-live="polite">
              <div className="calc-result__head">
                <span>{tx('Suggested selling price', 'ราคาขายที่แนะนำ')}</span>
                <h3>
                  {usd(c.sellPerUnit, 3)} <small>/ {tx('unit', 'หน่วย')}</small>
                </h3>
                <p>
                  {tx(
                    `Selling price per unit needed for ${c.targetMarginPct.toFixed(1)}% net profit after ${c.commissionPct.toFixed(1)}% commission`,
                    `ราคาขายต่อหน่วยที่ต้องเสนอเพื่อให้ได้กำไร ${c.targetMarginPct.toFixed(1)}% หลังหักค่าคอมมิชชัน ${c.commissionPct.toFixed(1)}%`,
                  )}
                </p>
              </div>

              {!c.feasible && (
                <div className="calc-error">
                  <AlertTriangle size={17} />
                  <span>
                    {tx(
                      'Target margin + commission must be below 95%, and quantity must be greater than 0.',
                      'กำไรเป้าหมาย + ค่าคอมมิชชันต้องน้อยกว่า 95% และปริมาณต้องมากกว่า 0',
                    )}
                  </span>
                </div>
              )}

              <div className="calc-kpis">
                <div>
                  <span>{tx('Landed cost / unit', 'ต้นทุนถึงมือ / หน่วย')}</span>
                  <strong>{usd(c.landedPerUnit, 3)}</strong>
                </div>
                <div>
                  <span>{tx('Net profit / unit', 'กำไรสุทธิ / หน่วย')}</span>
                  <strong>{usd(c.grossProfitPerUnit, 3)}</strong>
                </div>
                <div>
                  <span>{tx('Total net profit', 'กำไรสุทธิรวม')}</span>
                  <strong className={c.netProfit >= 0 ? 'is-positive' : 'is-negative'}>{usd(c.netProfit, 0)}</strong>
                </div>
                <div>
                  <span>{tx('Net margin on sales', 'อัตรากำไรสุทธิต่อยอดขาย')}</span>
                  <strong>{c.netMargin.toFixed(1)}%</strong>
                </div>
              </div>

              <div className="calc-stack" aria-label={tx('Landed cost breakdown', 'สัดส่วนต้นทุนถึงมือ')}>
                {costItems.map((item) => {
                  const pct = c.landed > 0 ? (item.value / c.landed) * 100 : 0;
                  return pct > 0 ? (
                    <span key={item.label} style={{ width: `${pct}%`, background: item.color }} title={`${item.label}: ${pct.toFixed(1)}%`} />
                  ) : null;
                })}
              </div>

              <table className="calc-breakdown">
                <tbody>
                  {costItems.map((item) => (
                    <tr key={item.label}>
                      <td>
                        <i style={{ background: item.color }} /> {item.label}
                      </td>
                      <td>{usd(item.value)}</td>
                      <td>{c.landed > 0 ? ((item.value / c.landed) * 100).toFixed(1) : '0.0'}%</td>
                    </tr>
                  ))}
                  <tr className="calc-breakdown__total">
                    <td>{tx('Total landed cost', 'ต้นทุนรวมถึงมือ (Landed cost)')}</td>
                    <td>{usd(c.landed)}</td>
                    <td>100%</td>
                  </tr>
                  <tr>
                    <td>{tx('Sales revenue', 'รายได้จากการขาย (Revenue)')}</td>
                    <td>{usd(c.revenue)}</td>
                    <td>—</td>
                  </tr>
                  <tr>
                    <td>{tx('Less commission / agency fee', 'หัก ค่าคอมมิชชัน/ค่าดำเนินการขาย')}</td>
                    <td>− {usd(c.commission)}</td>
                    <td>—</td>
                  </tr>
                  <tr className="calc-breakdown__profit">
                    <td>{tx('Net profit', 'กำไรสุทธิ (Net profit)')}</td>
                    <td>{usd(c.netProfit)}</td>
                    <td>{c.netMargin.toFixed(1)}%</td>
                  </tr>
                </tbody>
              </table>

              <div className="calc-notes">
                <p>
                  <strong>Markup on cost:</strong> {c.markup.toFixed(1)}% · <strong>CIF value:</strong> {usd(c.cif)} ·{' '}
                  <strong>{tx('Duty', 'อากร')}:</strong> {usd(c.duty)} · <strong>VAT:</strong> {usd(c.vat)}
                </p>
                <p>
                  <Info size={13} />{' '}
                  {tx(
                    'VAT may be recoverable if you are VAT-registered; here it is treated as cash tied up before recovery. Duty rates and tax bases must be verified against the real HS code and customs rules.',
                    'VAT อาจขอคืนได้หากคุณเป็นผู้ประกอบการจดทะเบียน ที่นี่คิดเป็นกระแสเงินสดก่อนขอคืน อัตราอากรและฐานภาษีต้องตรวจสอบกับพิกัด HS และกฎศุลกากรจริง',
                  )}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* OUTREACH */}
      <section className="section section--outreach" id="outreach">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <Mail size={14} /> {tx('Outreach sequence', 'ลำดับการติดต่อ')}
            </span>
            <h2>{tx('Three English follow-up emails + a supplier RFQ', 'อีเมลภาษาอังกฤษ 3 จังหวะ + RFQ ซัพพลายเออร์')}</h2>
            <p>
              {tx(
                'Pick a source lead and the tool fills in product, quantity, trade terms and the source link automatically — just replace the [bracketed] sections.',
                'เลือก lead ต้นแบบ ระบบจะเติมชื่อสินค้า ปริมาณ เงื่อนไขการค้า และลิงก์แหล่งที่มาให้อัตโนมัติ — คุณเพียงแก้ข้อความในวงเล็บเหลี่ยม',
              )}
            </p>
          </div>

          <div className="outreach-layout">
            <div className="outreach-controls">
              <label className="field">
                <span>{tx('Choose a sample lead', 'เลือก lead ต้นแบบ')}</span>
                <div className="select-wrap select-wrap--full">
                  <select value={leadId} onChange={(e) => setLeadId(e.target.value)}>
                    {leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.countryCode} · {l.product} · {l.buyerCountry}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} />
                </div>
              </label>

              <div className="outreach-timeline">
                {outreachStages.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`outreach-stage ${stage === s.id ? 'is-active' : ''}`}
                    onClick={() => setStage(s.id)}
                  >
                    <span className="outreach-stage__when">{s.when}</span>
                    <span className="outreach-stage__body">
                      <strong>{s.label}</strong>
                      <small>{s.desc}</small>
                    </span>
                    <ChevronDown size={16} />
                  </button>
                ))}
              </div>

              <div className="outreach-note">
                <ShieldCheck size={17} />
                <p>
                  {lang === 'th' ? (
                    <>
                      <strong>ส่งผ่านช่องทางที่ถูกต้อง:</strong> ประกาศส่วนใหญ่ไม่เปิดเผยอีเมลผู้ซื้อ ให้ใช้ฟอร์ม Send Quotation / Inquire Now
                      บนแพลตฟอร์มต้นทาง หรืออีเมลที่ผู้ซื้อให้คุณโดยตรง ระบบนี้ไม่ส่งอีเมลอัตโนมัติ
                    </>
                  ) : (
                    <>
                      <strong>Use the right channel:</strong> most listings hide the buyer’s email. Send through the platform’s
                      Send Quotation / Inquire Now form, or to an email the buyer gives you directly. This tool never sends email
                      automatically.
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="email-preview">
              <div className="email-preview__bar">
                <span>
                  <Mail size={15} /> {tx('Draft preview', 'ตัวอย่างร่างอีเมล')}
                </span>
                <button type="button" className="btn btn--white btn--sm" onClick={copyOutreach}>
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                  {copied ? tx('Copied', 'คัดลอกแล้ว') : tx('Copy all', 'คัดลอกทั้งหมด')}
                </button>
              </div>
              <div className="email-preview__meta">
                <div>
                  <span>To</span>
                  <p>
                    {flagEmoji(selectedLead.countryCode)} {selectedLead.contactPerson} —{' '}
                    {lang === 'th' ? 'ส่งผ่านแพลตฟอร์มต้นทาง (อีเมลไม่เปิดเผย)' : 'send via the source platform (email not public)'}
                  </p>
                </div>
                <div>
                  <span>Subject</span>
                  <p>{subject}</p>
                </div>
              </div>
              <pre className="email-preview__body">{body}</pre>
            </div>
          </div>
        </div>
      </section>

      {/* NEGOTIATION */}
      <section className="section section--negotiation" id="negotiation">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <Handshake size={14} /> {tx('Negotiation playbook', 'คู่มือเจรจา')}
            </span>
            <h2>{tx('A 7-step negotiation plan and what you can trade away without losing margin', 'แผนเจรจา 7 ขั้น และสิ่งที่แลกได้โดยไม่เสียกำไร')}</h2>
            <p>
              {tx(
                'The goal is not the lowest or highest price — it is a deal where both sides feel they gained and you still make a profit after every risk.',
                'เป้าหมายไม่ใช่ราคาต่ำที่สุดหรือแพงที่สุด แต่คือดีลที่ทั้งสองฝ่ายรู้สึกว่าได้ และคุณยังมีกำไรหลังหักทุกความเสี่ยง',
              )}
            </p>
          </div>

          <div className="negotiation-grid">
            {negotiationSteps.map((s) => (
              <article key={s.no} className="negotiation-card">
                <div className="negotiation-card__top">
                  <span className="negotiation-card__no">{s.no}</span>
                  <span className="negotiation-card__icon">
                    <s.icon size={20} />
                  </span>
                </div>
                <h3>{s.title}</h3>
                <p>{s.detail}</p>
                <div className="negotiation-card__action">
                  <Target size={14} /> <span>{s.action}</span>
                </div>
              </article>
            ))}
            <article className="negotiation-card negotiation-card--levers">
              <div className="negotiation-card__top">
                <span className="negotiation-card__no">Levers</span>
                <span className="negotiation-card__icon">
                  <Scale size={20} />
                </span>
              </div>
              <h3>{tx('Give ↔ Get levers', 'ตารางแลกเปลี่ยน (Give ↔ Get)')}</h3>
              <div className="levers-table">
                {negotiationLevers.map(([give, get]) => (
                  <div key={give}>
                    <strong>{give}</strong>
                    <ArrowRight size={14} />
                    <span>{get}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* DOCUMENTS */}
      <section className="section section--documents" id="documents">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <FileText size={14} /> {tx('Trade documentation', 'เอกสารการค้า')}
            </span>
            <h2>{tx('Know your trade documents and the order they are issued', 'เอกสารที่ต้องรู้จักและลำดับการออกเอกสาร')}</h2>
            <p>
              {tx(
                'Quotation → Proforma Invoice → Purchase Order → Sales Contract → Commercial Invoice + Packing List → B/L → CO / Inspection / Insurance',
                'Quotation → Proforma Invoice → Purchase Order → Sales Contract → Commercial Invoice + Packing List → B/L → CO / Inspection / Insurance',
              )}
            </p>
          </div>

          <div className="doc-flow" aria-label={tx('Document flow', 'ลำดับเอกสาร')}>
            {[
              'Quotation',
              'Proforma Invoice',
              'Purchase Order',
              'Sales Contract',
              'Commercial Invoice + Packing List',
              'B/L · CO · Inspection · Insurance',
            ].map((step, i) => (
              <div key={step} className="doc-flow__step">
                <span>{i + 1}</span>
                <strong>{step}</strong>
                {i < 5 && <ArrowRight size={16} />}
              </div>
            ))}
          </div>

          <div className="docs-layout">
            <div className="docs-list">
              {tradeDocs.map((doc) => {
                const isOpen = openDoc === doc.id;
                return (
                  <article key={doc.id} className={`doc-item ${isOpen ? 'is-open' : ''}`} style={{ ['--doc-tone' as string]: doc.tone }}>
                    <button
                      type="button"
                      className="doc-item__head"
                      onClick={() => setOpenDoc(isOpen ? null : doc.id)}
                      aria-expanded={isOpen}
                    >
                      <span className="doc-item__no">{doc.no}</span>
                      <span className="doc-item__icon">
                        <doc.icon size={19} />
                      </span>
                      <span className="doc-item__title">
                        <strong>{doc.name}</strong>
                        <small>
                          {doc.thai} · {tx('Issued by', 'ออกโดย')} {doc.issuer}
                        </small>
                      </span>
                      <ChevronDown size={18} className="doc-item__chevron" />
                    </button>
                    {isOpen && (
                      <div className="doc-item__body">
                        <div className="doc-when">
                          <span>
                            <Info size={14} /> {tx('When to use:', 'ใช้เมื่อ:')} {doc.when}
                          </span>
                          <p>{doc.purpose}</p>
                        </div>
                        <ul>
                          {doc.fields.map((f) => (
                            <li key={f}>
                              <CheckCircle2 size={15} /> {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <aside className="doc-tip">
              <div className="doc-tip__icon">
                <ClipboardCopy size={24} />
              </div>
              <h3>{tx('Golden rules of trade documents', 'กฎเหล็กของเอกสารการค้า')}</h3>
              <ul>
                {(lang === 'th'
                  ? [
                      ['ชื่อและที่อยู่ต้องตรงกันทุกฉบับ', 'ผู้ซื้อ ผู้ขาย ผู้ออกเอกสาร และผู้รับผลประโยชน์'],
                      ['ตัวเลขต้องกระทบกัน', 'ปริมาณ น้ำหนัก มูลค่า และเลขที่อ้างอิงระหว่าง CI, PL, B/L และ L/C'],
                      ['ระบุ Incoterms และสถานที่ให้ชัด', 'เช่น “CIF Jebel Ali Port, Incoterms® 2020”'],
                      ['ห้ามออกเอกสารย้อนหลังหรือแก้ไขด้วยปากกา', 'หากผิดให้ออกฉบับใหม่หรือใช้ขั้นตอนที่ถูกต้อง'],
                      ['ส่งร่างให้ธนาคารตรวจก่อน', 'หากชำระด้วย L/C เพื่อเลี่ยง discrepancy fees'],
                    ]
                  : [
                      ['Names and addresses must match on every document', 'Buyer, seller, issuer and beneficiary'],
                      ['Figures must reconcile', 'Quantity, weight, value and reference numbers across CI, PL, B/L and L/C'],
                      ['State Incoterms and named place precisely', 'e.g. “CIF Jebel Ali Port, Incoterms® 2020”'],
                      ['Never backdate or hand-amend documents', 'Reissue correctly or use the proper procedure'],
                      ['Ask your bank to check drafts first', 'Especially for L/C shipments, to avoid discrepancy fees'],
                    ]
                ).map(([strong, rest]) => (
                  <li key={strong}>
                    <strong>{strong}</strong> — {rest}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn--primary btn--block"
                onClick={() =>
                  openRfq({
                    product: tx('Trade documentation review', 'ตรวจเอกสารการค้า'),
                    note: tx(
                      'Need a review of: Quotation, PI, PO, CI, Packing List, B/L, CO',
                      'ต้องการตรวจเอกสาร: Quotation, PI, PO, CI, Packing List, B/L, CO',
                    ),
                  })
                }
              >
                <FileText size={16} /> {tx('Get help with documents', 'ขอความช่วยเหลือเรื่องเอกสาร')}
              </button>
            </aside>
          </div>
        </div>
      </section>

      {/* RISK / PAYMENT / INCOTERMS */}
      <section className="section section--risk" id="risk">
        <div className="container">
          <div className="section-head section-head--center">
            <span className="eyebrow eyebrow--red">
              <ShieldAlert size={14} /> {tx('Payment terms, Incoterms & risk', 'เงื่อนไขชำระเงิน Incoterms และความเสี่ยง')}
            </span>
            <h2>{tx('Payment terms and Incoterms: who carries which risk?', 'เงื่อนไขชำระเงินและ Incoterms: ใครเสี่ยงอะไร')}</h2>
            <p>
              {tx(
                'Match the terms to order value, relationship and bargaining power — never trade short-term margin for the risk of losing the whole payment.',
                'เลือกเงื่อนไขให้สมดุลกับมูลค่าออเดอร์ ความสัมพันธ์ และอำนาจต่อรองของคุณ — อย่าแลกกำไรระยะสั้นกับความเสี่ยงที่อาจเสียเงินทั้งก้อน',
              )}
            </p>
          </div>

          <div className="table-scroll">
            <table className="payment-table">
              <thead>
                <tr>
                  <th>{tx('Payment term', 'เงื่อนไขชำระเงิน')}</th>
                  <th>{tx('Buyer risk', 'ความเสี่ยงผู้ซื้อ')}</th>
                  <th>{tx('Seller risk', 'ความเสี่ยงผู้ขาย')}</th>
                  <th>{tx('Best for', 'เหมาะกับ')}</th>
                  <th>{tx('How to use it', 'คำแนะนำในการใช้')}</th>
                </tr>
              </thead>
              <tbody>
                {paymentTerms.map((p) => (
                  <tr key={p.term}>
                    <td>
                      <strong>{p.term}</strong>
                    </td>
                    <td>{p.buyerRisk}</td>
                    <td>{p.sellerRisk}</td>
                    <td>{p.fit}</td>
                    <td>{p.advice}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h3 className="subhead">
            <Scale size={19} /> {tx('Incoterms 2020 most used in goods trading', 'Incoterms 2020 ที่ใช้บ่อยในการซื้อขายสินค้า')}
          </h3>
          <div className="incoterms-grid">
            {incoterms.map((inc) => (
              <article key={inc.code} className={`incoterm-card ${['FOB', 'CIF'].includes(inc.code) ? 'incoterm-card--common' : ''}`}>
                <div className="incoterm-card__head">
                  <strong>{inc.code}</strong>
                  <span>{inc.name}</span>
                </div>
                <dl>
                  <div>
                    <dt>{tx('Seller responsibility', 'ผู้ขายรับผิดชอบ')}</dt>
                    <dd>{inc.seller}</dd>
                  </div>
                  <div>
                    <dt>{tx('Best for', 'เหมาะกับ')}</dt>
                    <dd>{inc.bestFor}</dd>
                  </div>
                  <div className="incoterm-card__watch">
                    <dt>
                      <AlertTriangle size={13} /> {tx('Watch', 'ระวัง')}
                    </dt>
                    <dd>{inc.watch}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>

          <div className="rules-band">
            <div className="rules-band__head">
              <ShieldCheck size={24} />
              <div>
                <span>Golden rules</span>
                <h3>{tx('6 golden rules to reduce risk before paying', 'กฎเหล็ก 6 ข้อ ลดความเสี่ยงก่อนโอนเงิน')}</h3>
              </div>
            </div>
            <ul>
              {goldenRules.map((rule) => (
                <li key={rule}>
                  <Check size={16} /> <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--next">
        <div className="container">
          <div className="next-band next-band--warm">
            <div>
              <span className="eyebrow eyebrow--light">
                <TrendingUp size={14} /> {tx('Ready to run your first deal?', 'พร้อมเริ่มดีลแรกของคุณหรือยัง?')}
              </span>
              <h2>{tx('Choose the right lead, price it properly and send the first message today', 'เลือก lead ที่ใช่ คำนวณราคา แล้วส่งข้อความแรกวันนี้')}</h2>
              <p>
                {tx(
                  'Start with a small trial order, measure the result and then scale volume and the relationship.',
                  'เริ่มจากออเดอร์ทดลองเล็ก ๆ เก็บผลลัพธ์ แล้วค่อยขยายปริมาณและความสัมพันธ์กับคู่ค้า',
                )}
              </p>
            </div>
            <div>
              <Link to="/buyer-leads" className="btn btn--white btn--lg">
                <Target size={17} /> {tx('View all Buyer Leads', 'ดู Buyer Leads ทั้งหมด')}
              </Link>
              <button type="button" className="btn btn--outline-light btn--lg" onClick={() => openRfq()}>
                <Wallet size={17} /> {tx('Post My RFQ', 'สร้างคำขอซื้อ (RFQ)')}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
