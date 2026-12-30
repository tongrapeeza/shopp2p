import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Copy, FilePlus2, RotateCcw } from 'lucide-react';
import Modal from './Modal';
import { useApp, type RfqPrefill } from '../AppContext';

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

export default function RfqModal({ open, onClose, prefill }: RfqModalProps) {
  const { showToast } = useApp();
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
    const record = { ...form, ref, createdAt: new Date().toISOString(), status: 'draft' };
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
      showToast('คัดลอกสรุป RFQ แล้ว — นำไปส่งต่อผ่านอีเมลหรือแพลตฟอร์มที่คุณใช้งาน');
    } catch {
      showToast('คัดลอกไม่สำเร็จในเบราว์เซอร์นี้ — กรุณาเลือกข้อความแล้วคัดลอกด้วยตนเอง');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      eyebrow={summary ? 'RFQ draft saved locally' : 'Easy Sourcing'}
      title={summary ? 'คำขอซื้อของคุณถูกบันทึกเป็นร่างแล้ว' : 'Post Your Sourcing Request'}
    >
      {summary ? (
        <div className="rfq-success">
          <div className="rfq-success__icon">
            <CheckCircle2 size={34} />
          </div>
          <p>
            ระบบบันทึกคำขอไว้ในเบราว์เซอร์นี้เพื่อให้คุณนำไปส่งต่อได้ทันที{' '}
            <strong>ยังไม่ได้ส่งไปยังซัพพลายเออร์หรือบุคคลภายนอก</strong> เพราะเว็บไซต์นี้เป็นเดโมที่ไม่มีเซิร์ฟเวอร์หลังบ้าน
          </p>
          <pre className="rfq-summary">{summary}</pre>
          <div className="rfq-success__actions">
            <button type="button" className="btn btn--primary" onClick={copySummary}>
              <Copy size={16} /> คัดลอกสรุป RFQ
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => setSummary(null)}>
              <RotateCcw size={16} /> แก้ไขคำขอ
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              ปิด
            </button>
          </div>
          <p className="form-hint">
            ขั้นตอนถัดไป: เปิด <strong>Supplier Discovery</strong> เพื่อเลือกแพลตฟอร์ม หรือไปที่{' '}
            <strong>Buyer Leads</strong> เพื่อดูความต้องการซื้อที่มีลิงก์ต้นฉบับ
          </p>
        </div>
      ) : (
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="form-note form-grid__full">
            <FilePlus2 size={17} />
            <span>
              กรอกความต้องการซื้อเพื่อสร้าง RFQ draft และสรุปสำหรับส่งต่อ{' '}
              <strong>เดโมนี้เก็บข้อมูลในเบราว์เซอร์ของคุณเท่านั้น</strong> ไม่มีการส่งออกไปยังอินเทอร์เน็ต
            </span>
          </div>

          <label className="field form-grid__full">
            <span>ชื่อสินค้า / Keywords *</span>
            <input
              required
              value={form.product}
              onChange={(e) => update('product', e.target.value)}
              placeholder="e.g. Red lentils, 20-ft container, CIF Jebel Ali"
            />
          </label>

          <label className="field">
            <span>หมวดหมู่</span>
            <select value={form.category} onChange={(e) => update('category', e.target.value)}>
              <option>Agriculture & Food</option>
              <option>Packaging & Printing</option>
              <option>Machinery & Equipment</option>
              <option>Energy & Solar</option>
              <option>Transportation</option>
              <option>Consumer Electronics</option>
              <option>Construction & Decoration</option>
              <option>Health & Medicine</option>
              <option>Other</option>
            </select>
          </label>

          <label className="field">
            <span>ประเทศปลายทาง</span>
            <input
              value={form.destination}
              onChange={(e) => update('destination', e.target.value)}
              placeholder="e.g. United Arab Emirates"
            />
          </label>

          <div className="field field--split">
            <span>ปริมาณที่ต้องการ *</span>
            <div className="split-row">
              <input
                required
                value={form.quantity}
                onChange={(e) => update('quantity', e.target.value)}
                placeholder="e.g. 1"
                aria-label="Quantity"
              />
              <select value={form.unit} onChange={(e) => update('unit', e.target.value)} aria-label="Unit">
                <option>Metric tons</option>
                <option>20-ft container</option>
                <option>40-ft container</option>
                <option>Pieces</option>
                <option>Cartons</option>
                <option>Sets</option>
                <option>Bags</option>
                <option>Kilograms</option>
              </select>
            </div>
          </div>

          <label className="field">
            <span>ราคาเป้าหมาย (ถ้ามี)</span>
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
            <span>เงื่อนไขชำระเงิน</span>
            <select value={form.paymentTerm} onChange={(e) => update('paymentTerm', e.target.value)}>
              <option>L/C at sight</option>
              <option>30% T/T deposit + 70% against B/L copy</option>
              <option>100% T/T before shipment</option>
              <option>T/T / L/C to be agreed</option>
              <option>Open account (not recommended for new buyers)</option>
            </select>
          </label>

          <label className="field form-grid__full">
            <span>รายละเอียดสินค้าและข้อกำหนด</span>
            <textarea
              rows={3}
              value={form.details}
              onChange={(e) => update('details', e.target.value)}
              placeholder="Specification, grade, packaging, certifications, delivery timeline, sample requirement…"
            />
          </label>

          <label className="field">
            <span>ชื่อผู้ติดต่อ *</span>
            <input required value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Your name" />
          </label>

          <label className="field">
            <span>บริษัท</span>
            <input value={form.company} onChange={(e) => update('company', e.target.value)} placeholder="Company name" />
          </label>

          <label className="field">
            <span>อีเมล *</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => update('email', e.target.value)}
              placeholder="you@company.com"
            />
          </label>

          <label className="field">
            <span>WhatsApp (ถ้ามี)</span>
            <input
              value={form.whatsapp}
              onChange={(e) => update('whatsapp', e.target.value)}
              placeholder="+66…"
            />
          </label>

          <div className="form-grid__full form-actions">
            <p className="form-hint">
              เมื่อกดส่ง ระบบจะสร้าง RFQ draft และสรุปให้คัดลอก — ไม่มีการเรียกเก็บเงินและไม่มีการส่งข้อมูลออกจากเครื่อง
            </p>
            <button type="submit" className="btn btn--primary btn--lg">
              <FilePlus2 size={17} /> บันทึก RFQ Draft
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
