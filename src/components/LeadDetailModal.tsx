import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Building2,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCopy,
  Clock3,
  Copy,
  Globe2,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Scale,
  Send,
  ShieldAlert,
  ShieldCheck,
  Target,
  UserRound,
  Wallet,
} from 'lucide-react';
import Modal from './Modal';
import Photo from './Photo';
import type { Lead } from '../data/leads';
import { formatDateEn, formatDateTh, flagEmoji } from '../lib/format';
import { useApp } from '../AppContext';

interface LeadDetailModalProps {
  lead: Lead | null;
  rank: number;
  saved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onDraftEmail: (lead: Lead) => void;
}

const scoreLabels: { key: keyof Lead['breakdown']; label: string; hint: string }[] = [
  { key: 'clarity', label: 'ความชัดเจนของความต้องการ', hint: 'สเปก ปริมาณ Incoterms และเงื่อนไข' },
  { key: 'recency', label: 'ความสดใหม่', hint: 'เทียบกับวันที่ค้นหา 30 ธ.ค. 2026' },
  { key: 'fit', label: 'ความเหมาะกับขนาดออร์เดอร์', hint: 'ความสามารถในการจัดหาและทุนหมุนเวียน' },
  { key: 'payment', label: 'ความปลอดภัยของการชำระเงิน', hint: 'L/C ดีกว่า T/T ล่วงหน้า หรือ PayPal' },
  { key: 'trust', label: 'ความน่าเชื่อถือ / ความเสี่ยง', hint: 'ป้ายรับรอง รีวิว และสัญญาณเตือน' },
];

function verificationText(lead: Lead) {
  if (lead.verification === 'verified') return 'Platform verified';
  if (lead.verification === 'pending') return 'Need verification';
  return lead.status === 'expired' ? 'Expired · High risk' : 'High risk';
}

export default function LeadDetailModal({
  lead,
  rank,
  saved,
  onClose,
  onToggleSave,
  onDraftEmail,
}: LeadDetailModalProps) {
  const { showToast } = useApp();
  const [checks, setChecks] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!lead) return;
    try {
      const all = JSON.parse(localStorage.getItem('shopp2p_diligence') || '{}');
      setChecks(all[lead.id] || {});
    } catch {
      setChecks({});
    }
  }, [lead]);

  if (!lead) return null;

  const doneCount = Object.values(checks).filter(Boolean).length;

  const toggleCheck = (index: number) => {
    const next = { ...checks, [index]: !checks[index] };
    setChecks(next);
    try {
      const all = JSON.parse(localStorage.getItem('shopp2p_diligence') || '{}');
      all[lead.id] = next;
      localStorage.setItem('shopp2p_diligence', JSON.stringify(all));
    } catch {
      // ignore storage errors
    }
  };

  const copySource = async () => {
    try {
      await navigator.clipboard.writeText(lead.sourceUrl);
      showToast('คัดลอกลิงก์แหล่งที่มาแล้ว');
    } catch {
      showToast('คัดลอกไม่สำเร็จ — กรุณาคัดลอกจากช่องแหล่งที่มาด้านล่าง');
    }
  };

  const footer = (
    <div className="lead-modal-actions">
      <button type="button" className="btn btn--ghost" onClick={copySource}>
        <Copy size={16} /> คัดลอกลิงก์ต้นฉบับ
      </button>
      <button
        type="button"
        className={`btn ${saved ? 'btn--saved' : 'btn--ghost'}`}
        onClick={() => onToggleSave(lead.id)}
      >
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        {saved ? 'บันทึกใน Pipeline แล้ว' : 'บันทึกใน Pipeline'}
      </button>
      <a className="btn btn--ghost" href={lead.sourceUrl} target="_blank" rel="noreferrer">
        <Globe2 size={16} /> เปิดประกาศต้นฉบับ
      </a>
      <button
        type="button"
        className="btn btn--primary"
        onClick={() => {
          onClose();
          onDraftEmail(lead);
        }}
      >
        <Send size={16} /> ร่างอีเมลติดต่อ
      </button>
    </div>
  );

  return (
    <Modal
      open={!!lead}
      onClose={onClose}
      size="xl"
      eyebrow={`อันดับ #${rank} · ${lead.categoryLabel} · Opportunity score ${lead.score}/100`}
      title={
        <span className="lead-modal-title">
          {lead.product} <small>{lead.productTh}</small>
        </span>
      }
      footer={footer}
    >
      <div className="lead-detail">
        <div className="lead-detail__hero">
          <div className="lead-detail__cover">
            <Photo src={lead.image} alt={lead.productTh} icon={Scale} />
            <div className="lead-detail__cover-shade" />
            <div className="lead-detail__cover-text">
              <span className={`vbadge vbadge--${lead.verification}`}>
                {lead.verification === 'verified' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                {verificationText(lead)}
              </span>
              <span className="lead-detail__platform">{lead.platformLabel}</span>
            </div>
          </div>
          <div className="lead-detail__summary">
            <div className="score-ring" style={{ ['--score' as string]: `${lead.score * 3.6}deg` }}>
              <div>
                <strong>{lead.score}</strong>
                <small>/ 100</small>
              </div>
            </div>
            <div>
              <h3>สรุปโอกาสทางธุรกิจ</h3>
              <p>{lead.summary}</p>
              <p className="lead-detail__verified-note">{lead.verificationNote}</p>
            </div>
          </div>
        </div>

        <div className="lead-facts">
          <div className="fact">
            <span>
              <UserRound size={15} /> ผู้ซื้อ / บริษัท
            </span>
            <strong>{lead.buyerName}</strong>
            <small>{lead.buyerNameNote}</small>
          </div>
          <div className="fact">
            <span>
              <MapPin size={15} /> ประเทศผู้ซื้อ → ปลายทาง
            </span>
            <strong>
              {flagEmoji(lead.countryCode)} {lead.buyerCountry}
            </strong>
            <small>ปลายทาง: {lead.destination}</small>
          </div>
          <div className="fact">
            <span>
              <Scale size={15} /> ปริมาณ
            </span>
            <strong>{lead.quantity}</strong>
            <small>{lead.quantityNote || 'ไม่ระบุเพิ่มเติม'}</small>
          </div>
          <div className="fact">
            <span>
              <Target size={15} /> ราคาเป้าหมาย
            </span>
            <strong>{lead.targetPrice || 'ไม่ระบุ'}</strong>
            <small>ต้องยืนยันราคาและสเปกกับผู้ซื้อ</small>
          </div>
          <div className="fact">
            <span>
              <Wallet size={15} /> การค้า / ชำระเงิน
            </span>
            <strong>
              {lead.tradeTerm} · {lead.paymentTerm}
            </strong>
            <small>แหล่งผู้ขายที่ประกาศระบุ: {lead.supplierOrigin}</small>
          </div>
          <div className="fact">
            <span>
              <CalendarClock size={15} /> วันที่ประกาศ / หมดอายุ
            </span>
            <strong>
              {formatDateTh(lead.postedDate)}
              {lead.expiresDate ? ` → ${formatDateTh(lead.expiresDate)}` : ' · ไม่ระบุวันหมดอายุ'}
            </strong>
            <small>
              ค้นหาและตรวจสอบเมื่อ {formatDateTh(lead.foundDate)} · {lead.hsCode ? `HS ${lead.hsCode}` : 'ไม่ระบุ HS code'}
            </small>
          </div>
        </div>

        <div className="lead-detail__cols">
          <section className="detail-panel">
            <h3>
              <ClipboardCopy size={17} /> ความต้องการที่ประกาศ
            </h3>
            <ul className="check-list">
              {lead.requirementHighlights.map((item) => (
                <li key={item}>
                  <CheckCircle2 size={16} /> <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="detail-panel">
            <h3>
              <Building2 size={17} /> ช่องทางติดต่อที่เปิดเผย
            </h3>
            <dl className="contact-list">
              <div>
                <dt>
                  <UserRound size={14} /> ผู้ติดต่อ
                </dt>
                <dd>{lead.contactPerson}</dd>
              </div>
              <div>
                <dt>
                  <Mail size={14} /> อีเมลธุรกิจ
                </dt>
                <dd className={/ไม่เปิดเผย/.test(lead.email) ? 'is-muted' : ''}>{lead.email}</dd>
              </div>
              <div>
                <dt>
                  <Phone size={14} /> โทรศัพท์ / WhatsApp
                </dt>
                <dd className={/ไม่เปิดเผย|ไม่แสดง/.test(lead.phone) ? 'is-muted' : ''}>{lead.phone}</dd>
              </div>
              <div>
                <dt>
                  <Globe2 size={14} /> เว็บไซต์บริษัท
                </dt>
                <dd className={/ไม่เปิดเผย/.test(lead.website) ? 'is-muted' : ''}>{lead.website}</dd>
              </div>
              <div>
                <dt>
                  <MessageSquareText size={14} /> ช่องทางที่ใช้ได้จริง
                </dt>
                <dd>{lead.contactChannel}</dd>
              </div>
            </dl>
            <p className="detail-disclaimer">
              เราไม่เติมอีเมล เบอร์โทร หรือชื่อบุคคลที่ไม่ได้ปรากฏในแหล่งข้อมูลสาธารณะ — หากต้องการติดต่อโดยตรง ให้ขอข้อมูลผ่านช่องทางแพลตฟอร์มด้านบน
            </p>
          </section>
        </div>

        <div className="lead-detail__cols">
          <section className="detail-panel">
            <h3>
              <CheckCircle2 size={17} /> สิ่งที่ต้องตรวจสอบก่อนเสนอราคา{' '}
              <span className="panel-count">
                {doneCount}/{lead.diligence.length}
              </span>
            </h3>
            <div className="diligence-list">
              {lead.diligence.map((item, i) => (
                <label key={item} className={`diligence-item ${checks[i] ? 'is-done' : ''}`}>
                  <input type="checkbox" checked={!!checks[i]} onChange={() => toggleCheck(i)} />
                  <span className="diligence-box">{checks[i] && <Check size={13} />}</span>
                  <span>{item}</span>
                </label>
              ))}
            </div>
          </section>

          <section className="detail-panel">
            <h3>
              <AlertTriangle size={17} /> ความเสี่ยงและข้อจำกัด
            </h3>
            <ul className="risk-list">
              {lead.riskFlags.map((flag) => (
                <li key={flag}>
                  <AlertTriangle size={15} /> <span>{flag}</span>
                </li>
              ))}
            </ul>
            <div className="source-box">
              <div>
                <span>แหล่งที่มาของข้อมูล</span>
                <strong>
                  {lead.sourceName} · Ref {lead.sourceId}
                </strong>
                <small>
                  ประกาศ {formatDateEn(lead.postedDate)} · ค้นหา {formatDateEn(lead.foundDate)}
                </small>
              </div>
              <a href={lead.sourceUrl} target="_blank" rel="noreferrer" className="source-box__link">
                เปิดต้นฉบับ <Globe2 size={14} />
              </a>
            </div>
          </section>
        </div>

        <section className="detail-panel score-panel">
          <h3>
            <Target size={17} /> องค์ประกอบคะแนนโอกาส (Full score 100)
          </h3>
          <div className="score-bars">
            {scoreLabels.map((s) => (
              <div key={s.key} className="score-bar">
                <div className="score-bar__top">
                  <span>
                    <strong>{s.label}</strong>
                    <small>{s.hint}</small>
                  </span>
                  <em>{lead.breakdown[s.key]}/20</em>
                </div>
                <div className="score-bar__track">
                  <div className="score-bar__fill" style={{ width: `${(lead.breakdown[s.key] / 20) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <p className="panel-footnote">
            คะแนนนี้เป็นเกณฑ์ภายในของ ShopP2P เพื่อจัดลำดับความสำคัญในการติดตาม ไม่ใช่การรับประกันคำสั่งซื้อ และไม่ใช่คะแนนความน่าเชื่อถืออย่างเป็นทางการจากแพลตฟอร์มต้นทาง
          </p>
        </section>

        {lead.verification === 'risk' && (
          <div className="danger-note">
            <ShieldAlert size={20} />
            <div>
              <strong>มีสัญญาณความเสี่ยง: {lead.status === 'expired' ? 'ประกาศหมดอายุและมีรีวิวเชิงลบ' : 'มีรีวิวกล่าวหาว่าเรียกเก็บค่าธรรมเนียมล่วงหน้า'}</strong>
              <p>
                ห้ามโอนเงินมัดจำ ค่าธรรมเนียมประมูล หรือค่าเอกสารใด ๆ ก่อนตรวจสอบนิติบุคคลและหลักฐานการค้าให้ครบถ้วน
                หากไม่สามารถยืนยันตัวตนได้ ให้ข้ามประกาศนี้
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
