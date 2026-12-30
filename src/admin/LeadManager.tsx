import { useMemo, useState } from 'react';
import { Eye, EyeOff, FileText, Filter, Save, Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import { LEAD_STATUS_OPTIONS, type LeadPipelineStatus } from './types';
import { leads } from '../data/leads';
import { localizeLead } from '../data/leadsEn';

export default function LeadManager() {
  const { leadMeta, updateLeadMeta } = useAdminData();
  const { showToast } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadPipelineStatus>('all');
  const [notesLeadId, setNotesLeadId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const localized = useMemo(() => leads.map((l) => localizeLead(l, 'th')), []);

  const filtered = localized.filter((l) => {
    const meta = leadMeta[l.id];
    if (statusFilter !== 'all' && (meta?.status || 'new') !== statusFilter) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${l.product} ${l.productTh} ${l.buyerCountry} ${l.buyerName} ${l.sourceName}`.toLowerCase().includes(q);
  });

  const notesLead = notesLeadId ? localized.find((l) => l.id === notesLeadId) || null : null;

  const setStatus = (id: string, status: LeadPipelineStatus) => {
    updateLeadMeta(id, { status });
    showToast('อัปเดตสถานะ Pipeline แล้ว');
  };

  const toggleHidden = (id: string, current: boolean) => {
    updateLeadMeta(id, { hidden: !current });
    showToast(!current ? 'ซ่อนประกาศนี้จากหน้าเว็บแล้ว' : 'แสดงประกาศนี้บนหน้าเว็บอีกครั้ง');
  };

  const openNotes = (id: string) => {
    setNotesLeadId(id);
    setNotesDraft(leadMeta[id]?.notes || '');
  };

  const saveNotes = () => {
    if (!notesLeadId) return;
    updateLeadMeta(notesLeadId, { notes: notesDraft.trim() });
    setNotesLeadId(null);
    showToast('บันทึกบันทึกช่วยจำแล้ว');
  };

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-search admin-search--grow">
          <Search size={16} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาสินค้า ผู้ซื้อ ประเทศ หรือแพลตฟอร์ม…" aria-label="ค้นหาประกาศซื้อ" />
        </div>
        <label className="admin-filter">
          <Filter size={15} />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="กรองตามสถานะ">
            <option value="all">ทุกสถานะ ({leads.length})</option>
            {LEAD_STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.labelTh} ({leads.filter((l) => (leadMeta[l.id]?.status || 'new') === s.value).length})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="admin-result-line">
        แสดง <strong>{filtered.length}</strong> จาก {leads.length} ประกาศ · ซ่อนจากหน้าเว็บ{' '}
        <strong>{leads.filter((l) => leadMeta[l.id]?.hidden).length}</strong> รายการ
      </div>

      <div className="admin-card admin-table-card">
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--leads">
            <thead>
              <tr>
                <th>สินค้า / ผู้ซื้อ</th>
                <th>ปริมาณ & คะแนน</th>
                <th>สถานะ Pipeline</th>
                <th>แสดงบนเว็บ</th>
                <th>บันทึกช่วยจำ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l) => {
                const meta = leadMeta[l.id] || { status: 'new' as LeadPipelineStatus, notes: '', hidden: false };
                const flagged = l.verification === 'risk';
                const verified = l.verification === 'verified';
                return (
                  <tr key={l.id} className={meta.hidden ? 'is-muted-row' : ''}>
                    <td>
                      <div className="admin-lead-cell">
                        <strong>{l.productTh}</strong>
                        <small>{l.product}</small>
                        <span>
                          {l.buyerCountry} · {l.buyerName}
                        </span>
                        <span className={`admin-verify ${verified ? 'is-ok' : flagged ? 'is-risk' : 'is-pending'}`}>
                          {verified ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />}
                          {l.platformLabel}
                        </span>
                      </div>
                    </td>
                    <td>
                      <strong>{l.quantity}</strong>
                      <small className="admin-block-small">{l.tradeTerm} · {l.paymentTerm}</small>
                      <span className="admin-score-badge">{l.score}/100</span>
                    </td>
                    <td>
                      <select
                        className={`admin-status-select status-${meta.status}`}
                        value={meta.status}
                        onChange={(e) => setStatus(l.id, e.target.value as LeadPipelineStatus)}
                        aria-label={`สถานะ ${l.product}`}
                      >
                        {LEAD_STATUS_OPTIONS.map((s) => (
                          <option key={s.value} value={s.value}>{s.labelTh}</option>
                        ))}
                      </select>
                      {meta.updatedAt && <small className="admin-block-small">{new Date(meta.updatedAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</small>}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-visibility-btn ${meta.hidden ? 'is-hidden' : 'is-visible'}`}
                        onClick={() => toggleHidden(l.id, meta.hidden)}
                      >
                        {meta.hidden ? <EyeOff size={15} /> : <Eye size={15} />}
                        {meta.hidden ? 'ซ่อนอยู่' : 'แสดงอยู่'}
                      </button>
                    </td>
                    <td>
                      <button type="button" className="admin-note-btn" onClick={() => openNotes(l.id)}>
                        <FileText size={15} />
                        {meta.notes ? (meta.notes.length > 32 ? `${meta.notes.slice(0, 32)}…` : meta.notes) : 'เพิ่มบันทึก'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="admin-empty">
              <Search size={26} />
              <p>ไม่พบประกาศซื้อที่ตรงกับตัวกรอง</p>
            </div>
          )}
        </div>
      </div>
      <p className="admin-help">
        ข้อมูลประกาศซื้อมาจากแหล่งสาธารณะและไม่ควรแก้ไขข้อเท็จจริง — หลังบ้านนี้ให้จัดการ “สถานะการติดตาม” “บันทึกช่วยจำ” และ “แสดง/ซ่อนบนหน้าเว็บ”
        การซ่อนจะมีผลกับตาราง Buyer Leads สถิติ และแถบ Live buyer demand บนหน้าแรกทันที
      </p>

      <Modal
        open={!!notesLeadId}
        onClose={() => setNotesLeadId(null)}
        size="md"
        eyebrow="บันทึกช่วยจำสำหรับทีมขาย"
        title={notesLead ? `${notesLead.productTh} · ${notesLead.buyerCountry}` : 'บันทึกช่วยจำ'}
      >
        <div className="admin-notes-form">
          <textarea
            rows={6}
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="เช่น ติดต่อผ่านแพลตฟอร์มเมื่อ 31 ธ.ค. 2026 / รอใบเสนอราคาจากโรงงาน / ต้องขอ L/C draft ก่อน…"
          />
          <div className="admin-form-actions">
            <button type="button" className="btn btn--ghost" onClick={() => setNotesLeadId(null)}>ยกเลิก</button>
            <button type="button" className="btn btn--primary" onClick={saveNotes}>
              <Save size={16} /> บันทึก
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
