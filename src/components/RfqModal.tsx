import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Copy, FilePlus2, RotateCcw } from 'lucide-react';
import Modal from './Modal';
import { useApp, type RfqPrefill } from '../AppContext';
import { useI18n } from '../i18n';

interface RfqModalProps {
  open: boolean;
  onClose: () => void;
  prefill?: RfqPrefill;
}

const emptyForm = {
  product: '',
  category: 'Agriculture & Food',
  quantity: '',
  unit: 'Metric tons',
  destination: '',
  targetPrice: '',
  tradeTerm: 'CIF',
  paymentTerm: 'L/C at sight',
  details: '',
  name: '',
  company: '',
  email: '',
  whatsapp: '',
};

type RfqForm = typeof emptyForm;

const categories = [
  ['Agriculture & Food', 'เกษตรและอาหาร'],
  ['Packaging & Printing', 'บรรจุภัณฑ์และการพิมพ์'],
  ['Machinery & Equipment', 'เครื่องจักรและอุปกรณ์'],
  ['Energy & Solar', 'พลังงานและโซลาร์'],
  ['Transportation', 'ยานพาหนะและขนส่ง'],
  ['Consumer Electronics', 'อิเล็กทรอนิกส์ผู้บริโภค'],
  ['Construction & Decoration', 'ก่อสร้างและตกแต่ง'],
  ['Health & Medicine', 'สุขภาพและเวชภัณฑ์'],
  ['Other', 'อื่น ๆ'],
] as const;

const units = [
  ['Metric tons', 'เมตริกตัน'],
  ['20-ft container', 'ตู้ 20 ฟุต'],
  ['40-ft container', 'ตู้ 40 ฟุต'],
  ['Pieces', 'ชิ้น'],
  ['Cartons', 'กล่อง/คาร์ตัน'],
  ['Sets', 'ชุด'],
  ['Bags', 'กระสอบ'],
  ['Kilograms', 'กิโลกรัม'],
] as const;

const paymentTerms = [
  ['L/C at sight', 'L/C at sight (เห็นเอกสารแล้วจ่าย)'],
  ['30% T/T deposit + 70% against B/L copy', 'มัดจำ 30% + ส่วนที่เหลือ 70% เทียบ B/L copy'],
  ['100% T/T before shipment', 'โอน 100% ก่อนส่งสินค้า'],
  ['T/T / L/C to be agreed', 'T/T หรือ L/C ตามตกลง'],
  ['Open account (not recommended for new buyers)', 'Open account (ไม่แนะนำสำหรับผู้ซื้อใหม่)'],
] as const;

export default function RfqModal({ open, onClose, prefill }: RfqModalProps) {
  const { showToast } = useApp();
  const { lang, tx } = useI18n();
  const [form, setForm] = useState<RfqForm>(emptyForm);
  const [summary, setSummary] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSummary(null);
    setForm({
      ...emptyForm,
      product: prefill?.product ?? '',
      quantity: prefill?.quantity ?? '',
      category: prefill?.category ?? emptyForm.category,
      details: prefill?.note ?? '',
    });
  }, [open, prefill]);

  const update = (key: keyof RfqForm, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ref = `RFQ-${Date.now().toString().slice(-6)}`;
    const record = { ...form, ref, createdAt: new Date().toISOString(), status: 'draft', lang };
    try {
      const prev = JSON.parse(localStorage.getItem('shopp2p_rfqs') || '[]');
      localStorage.setItem('shopp2p_rfqs', JSON.stringify([record, ...prev].slice(0, 30)));
    } catch {
      // Storage can be unavailable in hardened browsers; the summary is still shown.
    }
    const text = [
      `RFQ ${ref}`,
      `Product: ${form.product}`,
      `Category: ${form.category}`,
      `Quantity: ${form.quantity} ${form.unit}`,
      `Destination: ${form.destination}`,
      `Target price: ${form.targetPrice || 'Open / to be quoted'}`,
      `Trade term: ${form.tradeTerm}`,
      `Payment term: ${form.paymentTerm}`,
      form.details ? `Details: ${form.details}` : '',
      `Contact: ${form.name}${form.company ? `, ${form.company}` : ''} · ${form.email}${
        form.whatsapp ? ` · WhatsApp ${form.whatsapp}` : ''
      }`,
      '',
      'Saved from ShopP2P demo. This draft has not been sent to any supplier or buyer.',
    ]
      .filter(Boolean)
      .join('\n');
    setSummary(text);
  };

  const copySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      showToast(
        tx(
          'RFQ summary copied — send it by email or through your chosen platform.',
          'คัดลอกสรุป RFQ แล้ว — นำไปส่งต่อผ่านอีเมลหรือแพลตฟอร์มที่คุณใช้งาน',
        ),
      );
    } catch {
      showToast(
        tx(
          'Copy failed in this browser — please select the text and copy it manually.',
          'คัดลอกไม่สำเร็จในเบราว์เซอร์นี้ — กรุณาเลือกข้อความแล้วคัดลอกด้วยตนเอง',
        ),
      );
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      eyebrow={summary ? tx('RFQ draft saved locally', 'บันทึกร่าง RFQ ในเครื่องแล้ว') : tx('Easy Sourcing', 'จัดหาง่ายนัดเดียว')}
      title={summary ? tx('Your sourcing request has been saved as a draft', 'คำขอซื้อของคุณถูกบันทึกเป็นร่างแล้ว') : tx('Post Your Sourcing Request', 'ส่งคำขอจัดหาสินค้า')}
    >
      {summary ? (
        <div className="rfq-success">
          <div className="rfq-success__icon">
            <CheckCircle2 size={34} />
          </div>
          <p>
            {lang === 'th' ? (
              <>
                ระบบบันทึกคำขอไว้ในเบราว์เซอร์นี้เพื่อให้คุณนำไปส่งต่อได้ทันที{' '}
                <strong>ยังไม่ได้ส่งไปยังซัพพลายเออร์หรือบุคคลภายนอก</strong> เพราะเว็บไซต์นี้เป็นเดโมที่ไม่มีเซิร์ฟเวอร์หลังบ้าน
              </>
            ) : (
              <>
                This request is saved in your browser so you can forward it immediately.{' '}
                <strong>It has not been sent to any supplier or third party</strong> — this demo has no backend server.
              </>
            )}
          </p>
          <pre className="rfq-summary">{summary}</pre>
          <div className="rfq-success__actions">
            <button type="button" className="btn btn--primary" onClick={copySummary}>
              <Copy size={16} /> {tx('Copy RFQ summary', 'คัดลอกสรุป RFQ')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setSummary(null)}>
              <RotateCcw size={16} /> {tx('Edit request', 'แก้ไขคำขอ')}
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              {tx('Close', 'ปิด')}
            </button>
          </div>
          <p className="form-hint">
            {lang === 'th' ? (
              <>
                ขั้นตอนถัดไป: เปิด <strong>Supplier Discovery</strong> เพื่อเลือกแพลตฟอร์ม หรือไปที่ <strong>Buyer Leads</strong> เพื่อดูความต้องการซื้อที่มีลิงก์ต้นฉบับ
              </>
            ) : (
              <>
                Next: open <strong>Supplier Discovery</strong> to choose a platform, or go to <strong>Buyer Leads</strong> to review buying requests with original source links.
              </>
            )}
          </p>
        </div>
      ) : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-note form-grid__full">
            <FilePlus2 size={17} />
            <span>
              {lang === 'th' ? (
                <>
                  กรอกความต้องการซื้อเพื่อสร้าง RFQ draft และสรุปสำหรับส่งต่อ{' '}
                  <strong>เดโมนี้เก็บข้อมูลในเบราว์เซอร์ของคุณเท่านั้น</strong> ไม่มีการส่งออกไปยังอินเทอร์เน็ต
                </>
              ) : (
                <>
                  Describe what you need to buy to create an RFQ draft and copy-ready summary.{' '}
                  <strong>This demo stores data only in your browser</strong> and sends nothing over the internet.
                </>
              )}
            </span>
          </div>

          <label className="field form-grid__full">
            <span>{tx('Product / keywords *', 'ชื่อสินค้า / Keywords *')}</span>
            <input
              required
              value={form.product}
              onChange={(e) => update('product', e.target.value)}
              placeholder={tx('e.g. Red lentils, 20-ft container, CIF Jebel Ali', 'เช่น ถั่วแดง 1 ตู้ 20 ฟุต CIF เจเบลอาลี')}
            />
          </label>

          <label className="field">
            <span>{tx('Category', 'หมวดหมู่')}</span>
            <select value={form.category} onChange={(e) => update('category', e.target.value)}>
              {categories.map(([value, th]) => (
                <option key={value} value={value}>
                  {lang === 'th' ? th : value}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>{tx('Destination country', 'ประเทศปลายทาง')}</span>
            <input
              value={form.destination}
              onChange={(e) => update('destination', e.target.value)}
              placeholder={tx('e.g. United Arab Emirates', 'เช่น สหรัฐอาหรับเอมิเรตส์')}
            />
          </label>

          <div className="field field--split">
            <span>{tx('Quantity required *', 'ปริมาณที่ต้องการ *')}</span>
            <div className="split-row">
              <input
                required
                value={form.quantity}
                onChange={(e) => update('quantity', e.target.value)}
                placeholder={tx('e.g. 1', 'เช่น 1')}
                aria-label={tx('Quantity', 'ปริมาณ')}
              />
              <select value={form.unit} onChange={(e) => update('unit', e.target.value)} aria-label={tx('Unit', 'หน่วย')}>
                {units.map(([value, th]) => (
                  <option key={value} value={value}>
                    {lang === 'th' ? th : value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="field">
            <span>{tx('Target price (optional)', 'ราคาเป้าหมาย (ถ้ามี)')}</span>
            <input
              value={form.targetPrice}
              onChange={(e) => update('targetPrice', e.target.value)}
              placeholder="e.g. USD 1.20 / kg"
            />
          </label>

          <label className="field">
            <span>Incoterms</span>
            <select value={form.tradeTerm} onChange={(e) => update('tradeTerm', e.target.value)}>
              <option>EXW</option>
              <option>FOB</option>
              <option>CFR</option>
              <option>CIF</option>
              <option>DAP</option>
              <option>DDP</option>
            </select>
          </label>

          <label className="field">
            <span>{tx('Payment terms', 'เงื่อนไขชำระเงิน')}</span>
            <select value={form.paymentTerm} onChange={(e) => update('paymentTerm', e.target.value)}>
              {paymentTerms.map(([value, th]) => (
                <option key={value} value={value}>
                  {lang === 'th' ? th : value}
                </option>
              ))}
            </select>
          </label>

          <label className="field form-grid__full">
            <span>{tx('Product details and requirements', 'รายละเอียดสินค้าและข้อกำหนด')}</span>
            <textarea
              rows={3}
              value={form.details}
              onChange={(e) => update('details', e.target.value)}
              placeholder={tx(
                'Specification, grade, packaging, certifications, delivery timeline, sample requirement…',
                'สเปก เกรด บรรจุภัณฑ์ ใบรับรอง กำหนดส่งมอบ ต้องการตัวอย่าง…',
              )}
            />
          </label>

          <label className="field">
            <span>{tx('Contact name *', 'ชื่อผู้ติดต่อ *')}</span>
            <input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder={tx('Your name', 'ชื่อของคุณ')} />
          </label>

          <label className="field">
            <span>{tx('Company', 'บริษัท')}</span>
            <input value={form.company} onChange={(e) => update('company', e.target.value)} placeholder={tx('Company name', 'ชื่อบริษัท')} />
          </label>

          <label className="field">
            <span>{tx('Email *', 'อีเมล *')}</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="you@company.com"
            />
          </label>

          <label className="field">
            <span>{tx('WhatsApp (optional)', 'WhatsApp (ถ้ามี)')}</span>
            <input value={form.whatsapp} onChange={(e) => update('whatsapp', e.target.value)} placeholder="+66…" />
          </label>

          <div className="form-grid__full form-actions">
            <p className="form-hint">
              {tx(
                'Submitting creates an RFQ draft and a copy-ready summary — no payment is taken and no data leaves this device.',
                'เมื่อกดส่ง ระบบจะสร้าง RFQ draft และสรุปให้คัดลอก — ไม่มีการเรียกเก็บเงินและไม่มีการส่งข้อมูลออกจากเครื่อง',
              )}
            </p>
            <button type="submit" className="btn btn--primary btn--lg">
              <FilePlus2 size={17} /> {tx('Save RFQ Draft', 'บันทึก RFQ Draft')}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
