import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Check, Copy, Mail, Send, ShieldCheck, Sparkles } from 'lucide-react';
import Modal from './Modal';
import type { Lead } from '../data/leads';
import { buildEmail, emailSubject, type EmailStage } from '../lib/outreach';
import { useApp } from '../AppContext';
import { flagEmoji } from '../lib/format';
import { useI18n } from '../i18n';

interface EmailModalProps {
  lead: Lead | null;
  onClose: () => void;
}

export default function EmailModal({ lead, onClose }: EmailModalProps) {
  const { showToast } = useApp();
  const { tx } = useI18n();
  const [stage, setStage] = useState<EmailStage>('first');
  const [recipient, setRecipient] = useState('');
  const [copied, setCopied] = useState<'subject' | 'body' | null>(null);
  const recipientRef = useRef<HTMLInputElement>(null);

  const stages: { id: EmailStage; label: string; when: string }[] = [
    { id: 'first', label: tx('First contact', 'ติดต่อครั้งแรก'), when: tx('Day 0', 'วันที่ 0') },
    { id: 'followup1', label: tx('Follow-up 1', 'ติดตามผล 1'), when: tx('Day 3', 'วันที่ 3') },
    { id: 'followup2', label: tx('Follow-up 2', 'ติดตามผล 2'), when: tx('Day 7', 'วันที่ 7') },
  ];

  useEffect(() => {
    if (!lead) return;
    setStage('first');
    setRecipient('');
    setCopied(null);
  }, [lead]);

  const subject = useMemo(() => (lead ? emailSubject(lead, stage) : ''), [lead, stage]);
  const body = useMemo(() => (lead ? buildEmail(lead, stage) : ''), [lead, stage]);

  if (!lead) return null;

  const copy = async (text: string, which: 'subject' | 'body') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(which);
      window.setTimeout(() => setCopied(null), 1800);
      showToast(
        which === 'subject'
          ? tx('Subject copied.', 'คัดลอกหัวเรื่องแล้ว')
          : tx('Email body copied.', 'คัดลอกเนื้อหาอีเมลแล้ว'),
      );
    } catch {
      showToast(tx('Copy failed — select the text and copy it manually.', 'คัดลอกไม่สำเร็จ — กรุณาเลือกข้อความในช่องแล้วคัดลอกด้วยตนเอง'));
    }
  };

  const openMailApp = () => {
    const email = recipient.trim();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      showToast(
        tx(
          'Enter a valid recipient email first — or copy the text and send it through the source platform.',
          'กรุณากรอกอีเมลผู้รับที่ถูกต้องก่อน — หรือคัดลอกข้อความไปส่งผ่านแพลตฟอร์มต้นทาง',
        ),
      );
      recipientRef.current?.focus();
      return;
    }
    window.location.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const gated = /not publicly|ไม่เปิดเผย/i.test(lead.email);

  return (
    <Modal
      open={!!lead}
      onClose={onClose}
      size="xl"
      eyebrow={`${tx('Outreach draft', 'ร่างอีเมลติดต่อ')} · ${lead.sourceName} · Ref ${lead.sourceId}`}
      title={tx('Draft outreach email to the purchasing team (English)', 'ร่างอีเมลติดต่อฝ่ายจัดซื้อ (ภาษาอังกฤษ)')}
    >
      <div className="email-draft">
        <div className={`email-context ${gated ? 'email-context--warn' : ''}`}>
          {gated ? <AlertTriangle size={18} /> : <ShieldCheck size={18} />}
          <div>
            <strong>
              {flagEmoji(lead.countryCode)} {lead.buyerCountry} · {lead.product}
            </strong>
            <p>
              {gated
                ? tx(
                    'The buyer’s email is not public in this listing — send the text below through the platform’s channel (Send Quotation / Inquire Now) or to an email the buyer gives you directly. This site never sends email automatically.',
                    'อีเมลผู้ซื้อไม่เปิดเผยสาธารณะในประกาศนี้ — ใช้ข้อความด้านล่างส่งผ่านช่องทางของแพลตฟอร์ม (Send Quotation / Inquire Now) หรืออีเมลที่คุณได้รับจากผู้ซื้อโดยตรง ระบบนี้ไม่ส่งอีเมลให้อัตโนมัติ',
                  )
                : tx(`Email shown on the listing: ${lead.email}`, `อีเมลที่ประกาศแสดง: ${lead.email}`)}
            </p>
          </div>
        </div>

        <div className="email-steps" role="tablist" aria-label={tx('Email sequence stage', 'ลำดับอีเมลติดตาม')}>
          {stages.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={stage === s.id}
              className={`email-step ${stage === s.id ? 'is-active' : ''}`}
              onClick={() => setStage(s.id)}
            >
              <span>{s.when}</span>
              <strong>{s.label}</strong>
            </button>
          ))}
        </div>

        <div className="email-fields">
          <label className="field">
            <span>
              {tx(
                'To (recipient email — optional if you will send via the platform)',
                'ถึง (อีเมลผู้รับ — ไม่บังคับหากจะคัดลอกไปส่งผ่านแพลตฟอร์ม)',
              )}
            </span>
            <input
              ref={recipientRef}
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder={tx(
                'buyer@company.com — or leave blank to send via the platform',
                'buyer@company.com — หรือเว้นว่างหากส่งผ่านแพลตฟอร์ม',
              )}
            />
          </label>

          <div className="email-subject">
            <div className="email-label">{tx('Subject', 'หัวเรื่อง')}</div>
            <div className="email-subject__row">
              <input readOnly value={subject} aria-label={tx('Email subject', 'หัวเรื่องอีเมล')} />
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => copy(subject, 'subject')}>
                {copied === 'subject' ? <Check size={15} /> : <Copy size={15} />}
                {copied === 'subject' ? tx('Copied', 'คัดลอกแล้ว') : tx('Copy', 'คัดลอก')}
              </button>
            </div>
          </div>

          <div className="email-body">
            <div className="email-label">
              {tx('Body', 'เนื้อหา')}{' '}
              <span>
                {tx(
                  'Replace everything in [brackets] with your real details before sending',
                  'แก้ไขข้อความใน [วงเล็บ] ให้เป็นข้อมูลจริงของคุณก่อนส่ง',
                )}
              </span>
            </div>
            <textarea readOnly value={body} rows={17} aria-label={tx('Email body', 'เนื้อหาอีเมล')} />
          </div>
        </div>

        <div className="email-actions">
          <p className="form-hint">
            <Sparkles size={14} />{' '}
            {tx(
              'Remember: answer the exact specification requested, attach your quotation/catalogue and avoid exaggerated claims.',
              'อย่าลืม: ระบุสเปกให้ตรงกับที่ผู้ซื้อถาม แนบใบเสนอราคา/แคตตาล็อก และหลีกเลี่ยงการกล่าวอ้างเกินจริง',
            )}
          </p>
          <div>
            <button type="button" className="btn btn--ghost" onClick={() => copy(body, 'body')}>
              {copied === 'body' ? <Check size={16} /> : <Copy size={16} />}
              {copied === 'body' ? tx('Body copied', 'คัดลอกเนื้อหาแล้ว') : tx('Copy email body', 'คัดลอกเนื้อหาอีเมล')}
            </button>
            <button type="button" className="btn btn--primary" onClick={openMailApp}>
              <Mail size={16} /> {tx('Open in mail app', 'เปิดในแอปอีเมล')}
            </button>
          </div>
        </div>

        <div className="email-tip">
          <Send size={15} />
          <p>
            {tx(
              'Recommended cadence: send the first email → if no reply, Follow-up 1 after 3 business days → Follow-up 2 after 7 business days → stop and record the reason in your pipeline if there is still no response.',
              'ลำดับการติดตามที่แนะนำ: ส่งฉบับแรก → ถ้าไม่ตอบ ตามด้วย Follow-up 1 หลัง 3 วันทำการ → Follow-up 2 หลัง 7 วันทำการ → หยุดและบันทึกเหตุผลใน Pipeline หากยังไม่มีการตอบกลับ',
            )}
          </p>
        </div>
      </div>
    </Modal>
  );
}
