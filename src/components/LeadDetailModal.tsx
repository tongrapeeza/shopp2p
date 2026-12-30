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
import { useI18n } from '../i18n';

interface LeadDetailModalProps {
  lead: Lead | null;
  rank: number;
  saved: boolean;
  onClose: () => void;
  onToggleSave: (id: string) => void;
  onDraftEmail: (lead: Lead) => void;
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
  const { lang, tx } = useI18n();
  const [checks, setChecks] = useState<Record<number, boolean>>({});

  const scoreLabels: { key: keyof Lead['breakdown']; label: string; hint: string }[] =
    lang === 'th'
      ? [
          { key: 'clarity', label: 'ความชัดเจนของความต้องการ', hint: 'สเปก ปริมาณ Incoterms และเงื่อนไข' },
          { key: 'recency', label: 'ความสดใหม่', hint: 'เทียบกับวันที่ค้นหา 30 ธ.ค. 2026' },
          { key: 'fit', label: 'ความเหมาะกับขนาดออร์เดอร์', hint: 'ความสามารถในการจัดหาและทุนหมุนเวียน' },
          { key: 'payment', label: 'ความปลอดภัยของการชำระเงิน', hint: 'L/C ดีกว่า T/T ล่วงหน้า หรือ PayPal' },
          { key: 'trust', label: 'ความน่าเชื่อถือ / ความเสี่ยง', hint: 'ป้ายรับรอง รีวิว และสัญญาณเตือน' },
        ]
      : [
          { key: 'clarity', label: 'Requirement clarity', hint: 'Specification, quantity, Incoterms and terms' },
          { key: 'recency', label: 'Freshness', hint: 'Measured against the search date, 30 Dec 2026' },
          { key: 'fit', label: 'Order-size fit', hint: 'Sourcing capability and working capital needed' },
          { key: 'payment', label: 'Payment security', hint: 'L/C over advance T/T or PayPal' },
          { key: 'trust', label: 'Trust / risk', hint: 'Platform badges, reviews and warning signs' },
        ];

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
  const date = (iso: string) => (lang === 'th' ? formatDateTh(iso) : formatDateEn(iso));

  const verificationText = () => {
    if (lead.verification === 'verified') return tx('Platform verified', 'แพลตฟอร์มยืนยัน');
    if (lead.verification === 'pending') return tx('Need verification', 'ต้องตรวจสอบ');
    return lead.status === 'expired' ? tx('Expired · High risk', 'หมดอายุ · ความเสี่ยงสูง') : tx('High risk', 'ความเสี่ยงสูง');
  };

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
      showToast(tx('Source link copied.', 'คัดลอกลิงก์แหล่งที่มาแล้ว'));
    } catch {
      showToast(tx('Copy failed — please copy the link from the source box below.', 'คัดลอกไม่สำเร็จ — กรุณาคัดลอกจากช่องแหล่งที่มาด้านล่าง'));
    }
  };

  const emailMuted = /not publicly|ไม่เปิดเผย/i.test(lead.email);
  const phoneMuted = /not publicly|not public|ไม่เปิดเผย|ไม่แสดง/i.test(lead.phone);
  const websiteMuted = /not disclosed|ไม่เปิดเผย/i.test(lead.website);
  const extra = lead.quantityNote || tx('No further detail provided', 'ไม่ระบุเพิ่มเติม');

  const footer = (
    <div className="lead-modal-actions">
      <button type="button" className="btn btn--ghost" onClick={copySource}>
        <Copy size={16} /> {tx('Copy source link', 'คัดลอกลิงก์ต้นฉบับ')}
      </button>
      <button
        type="button"
        className={`btn ${saved ? 'btn--saved' : 'btn--ghost'}`}
        onClick={() => onToggleSave(lead.id)}
      >
        {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
        {saved ? tx('Saved in pipeline', 'บันทึกใน Pipeline แล้ว') : tx('Save to pipeline', 'บันทึกใน Pipeline')}
      </button>
      <a className="btn btn--ghost" href={lead.sourceUrl} target="_blank" rel="noreferrer">
        <Globe2 size={16} /> {tx('Open original listing', 'เปิดประกาศต้นฉบับ')}
      </a>
      <button
        type="button"
        className="btn btn--primary"
        onClick={() => {
          onClose();
          onDraftEmail(lead);
        }}
      >
        <Send size={16} /> {tx('Draft outreach email', 'ร่างอีเมลติดต่อ')}
      </button>
    </div>
  );

  return (
    <Modal
      open={!!lead}
      onClose={onClose}
      size="xl"
      eyebrow={`${tx('Rank', 'อันดับ')} #${rank} · ${lead.categoryLabel} · ${tx('Opportunity score', 'คะแนนโอกาส')} ${lead.score}/100`}
      title={
        <span className="lead-modal-title">
          {lead.product} <small>{lang === 'th' ? lead.productTh : lead.categoryLabel}</small>
        </span>
      }
      footer={footer}
    >
      <div className="lead-detail">
        <div className="lead-detail__hero">
          <div className="lead-detail__cover">
            <Photo src={lead.image} alt={lang === 'th' ? lead.productTh : lead.product} icon={Scale} />
            <div className="lead-detail__cover-shade" />
            <div className="lead-detail__cover-text">
              <span className={`vbadge vbadge--${lead.verification}`}>
                {lead.verification === 'verified' ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                {verificationText()}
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
              <h3>{tx('Opportunity summary', 'สรุปโอกาสทางธุรกิจ')}</h3>
              <p>{lead.summary}</p>
              <p className="lead-detail__verified-note">{lead.verificationNote}</p>
            </div>
          </div>
        </div>

        <div className="lead-facts">
          <div className="fact">
            <span>
              <UserRound size={15} /> {tx('Buyer / company', 'ผู้ซื้อ / บริษัท')}
            </span>
            <strong>{lead.buyerName}</strong>
            <small>{lead.buyerNameNote}</small>
          </div>
          <div className="fact">
            <span>
              <MapPin size={15} /> {tx('Buyer country → destination', 'ประเทศผู้ซื้อ → ปลายทาง')}
            </span>
            <strong>
              {flagEmoji(lead.countryCode)} {lead.buyerCountry}
            </strong>
            <small>
              {tx('Destination:', 'ปลายทาง:')} {lead.destination}
            </small>
          </div>
          <div className="fact">
            <span>
              <Scale size={15} /> {tx('Quantity', 'ปริมาณ')}
            </span>
            <strong>{lead.quantity}</strong>
            <small>{extra}</small>
          </div>
          <div className="fact">
            <span>
              <Target size={15} /> {tx('Target price', 'ราคาเป้าหมาย')}
            </span>
            <strong>{lead.targetPrice || tx('Not specified', 'ไม่ระบุ')}</strong>
            <small>{tx('Confirm price and specification with the buyer', 'ต้องยืนยันราคาและสเปกกับผู้ซื้อ')}</small>
          </div>
          <div className="fact">
            <span>
              <Wallet size={15} /> {tx('Trade / payment', 'การค้า / ชำระเงิน')}
            </span>
            <strong>
              {lead.tradeTerm} · {lead.paymentTerm}
            </strong>
            <small>
              {tx('Supplier origin on listing:', 'แหล่งผู้ขายที่ประกาศระบุ:')} {lead.supplierOrigin}
            </small>
          </div>
          <div className="fact">
            <span>
              <CalendarClock size={15} /> {tx('Posted / expires', 'วันที่ประกาศ / หมดอายุ')}
            </span>
            <strong>
              {date(lead.postedDate)}
              {lead.expiresDate ? ` → ${date(lead.expiresDate)}` : ` · ${tx('no expiry stated', 'ไม่ระบุวันหมดอายุ')}`}
            </strong>
            <small>
              {tx('Checked', 'ค้นหาและตรวจสอบเมื่อ')} {date(lead.foundDate)} · {lead.hsCode ? `HS ${lead.hsCode}` : tx('HS code not stated', 'ไม่ระบุ HS code')}
            </small>
          </div>
        </div>

        <div className="lead-detail__cols">
          <section className="detail-panel">
            <h3>
              <ClipboardCopy size={17} /> {tx('Published requirement', 'ความต้องการที่ประกาศ')}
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
              <Building2 size={17} /> {tx('Publicly disclosed contact channels', 'ช่องทางติดต่อที่เปิดเผย')}
            </h3>
            <dl className="contact-list">
              <div>
                <dt>
                  <UserRound size={14} /> {tx('Contact', 'ผู้ติดต่อ')}
                </dt>
                <dd>{lead.contactPerson}</dd>
              </div>
              <div>
                <dt>
                  <Mail size={14} /> {tx('Business email', 'อีเมลธุรกิจ')}
                </dt>
                <dd className={emailMuted ? 'is-muted' : ''}>{lead.email}</dd>
              </div>
              <div>
                <dt>
                  <Phone size={14} /> {tx('Phone / WhatsApp', 'โทรศัพท์ / WhatsApp')}
                </dt>
                <dd className={phoneMuted ? 'is-muted' : ''}>{lead.phone}</dd>
              </div>
              <div>
                <dt>
                  <Globe2 size={14} /> {tx('Company website', 'เว็บไซต์บริษัท')}
                </dt>
                <dd className={websiteMuted ? 'is-muted' : ''}>{lead.website}</dd>
              </div>
              <div>
                <dt>
                  <MessageSquareText size={14} /> {tx('Working channel', 'ช่องทางที่ใช้ได้จริง')}
                </dt>
                <dd>{lead.contactChannel}</dd>
              </div>
            </dl>
            <p className="detail-disclaimer">
              {tx(
                'We never add emails, phone numbers or names that do not appear in the public source. To contact the buyer directly, request the details through the platform channel above.',
                'เราไม่เติมอีเมล เบอร์โทร หรือชื่อบุคคลที่ไม่ได้ปรากฏในแหล่งข้อมูลสาธารณะ — หากต้องการติดต่อโดยตรง ให้ขอข้อมูลผ่านช่องทางแพลตฟอร์มด้านบน',
              )}
            </p>
          </section>
        </div>

        <div className="lead-detail__cols">
          <section className="detail-panel">
            <h3>
              <CheckCircle2 size={17} /> {tx('Check before quoting', 'สิ่งที่ต้องตรวจสอบก่อนเสนอราคา')}{' '}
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
              <AlertTriangle size={17} /> {tx('Risks and limitations', 'ความเสี่ยงและข้อจำกัด')}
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
                <span>{tx('Data source', 'แหล่งที่มาของข้อมูล')}</span>
                <strong>
                  {lead.sourceName} · Ref {lead.sourceId}
                </strong>
                <small>
                  {tx('Posted', 'ประกาศ')} {date(lead.postedDate)} · {tx('Checked', 'ค้นหา')} {date(lead.foundDate)}
                </small>
              </div>
              <a href={lead.sourceUrl} target="_blank" rel="noreferrer" className="source-box__link">
                {tx('Open source', 'เปิดต้นฉบับ')} <Globe2 size={14} />
              </a>
            </div>
          </section>
        </div>

        <section className="detail-panel score-panel">
          <h3>
            <Target size={17} /> {tx('Opportunity score components (full score 100)', 'องค์ประกอบคะแนนโอกาส (Full score 100)')}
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
            {tx(
              'This score is ShopP2P’s internal prioritisation heuristic. It is not a guarantee of orders and not an official trust score from the source platform.',
              'คะแนนนี้เป็นเกณฑ์ภายในของ ShopP2P เพื่อจัดลำดับความสำคัญในการติดตาม ไม่ใช่การรับประกันคำสั่งซื้อ และไม่ใช่คะแนนความน่าเชื่อถืออย่างเป็นทางการจากแพลตฟอร์มต้นทาง',
            )}
          </p>
        </section>

        {lead.verification === 'risk' && (
          <div className="danger-note">
            <ShieldAlert size={20} />
            <div>
              <strong>
                {lang === 'th'
                  ? `มีสัญญาณความเสี่ยง: ${
                      lead.status === 'expired' ? 'ประกาศหมดอายุและมีรีวิวเชิงลบ' : 'มีรีวิวกล่าวหาว่าเรียกเก็บค่าธรรมเนียมล่วงหน้า'
                    }`
                  : `Risk signal: ${
                      lead.status === 'expired' ? 'expired listing with a negative review' : 'review alleges an upfront fee request'
                    }`}
              </strong>
              <p>
                {tx(
                  'Never pay a deposit, tender fee or document fee before completing entity and trade-evidence checks. If identity cannot be verified, skip this listing.',
                  'ห้ามโอนเงินมัดจำ ค่าธรรมเนียมประมูล หรือค่าเอกสารใด ๆ ก่อนตรวจสอบนิติบุคคลและหลักฐานการค้าให้ครบถ้วน หากไม่สามารถยืนยันตัวตนได้ ให้ข้ามประกาศนี้',
                )}
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
