import { useMemo, useState } from 'react';
import {
  KeyRound,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserCog,
  UserX,
  UsersRound,
} from 'lucide-react';
import Modal from '../components/Modal';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import { MEMBER_ROLE_OPTIONS } from './types';
import type { Member, MemberRole } from './types';

interface Draft {
  id?: string;
  name: string;
  username: string;
  email: string;
  role: MemberRole;
  active: boolean;
  password: string;
}

const emptyDraft = (): Draft => ({
  name: '',
  username: '',
  email: '',
  role: 'editor',
  active: true,
  password: '',
});

const roleLabel = (role: MemberRole) => MEMBER_ROLE_OPTIONS.find((r) => r.value === role)?.labelTh || role;

export default function MembersPanel() {
  const { members, currentMember, saveMember, deleteMember, changeOwnPassword } = useAdminData();
  const { showToast } = useApp();
  const [editing, setEditing] = useState<Draft | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const actor = currentMember;
  const canManage = actor?.role === 'owner' || actor?.role === 'admin';

  const stats = useMemo(
    () => ({
      total: members.length,
      active: members.filter((m) => m.active).length,
      admins: members.filter((m) => m.role === 'owner' || m.role === 'admin').length,
      editors: members.filter((m) => m.role === 'editor').length,
      viewers: members.filter((m) => m.role === 'viewer').length,
    }),
    [members],
  );

  if (!actor) return null;

  if (!canManage) {
    return (
      <div className="admin-card">
        <div className="admin-empty">
          <UserX size={30} />
          <p>บทบาทของคุณไม่มีสิทธิ์จัดการสมาชิก — กรุณาติดต่อเจ้าของหรือผู้ดูแลระบบ</p>
        </div>
      </div>
    );
  }

  const openNew = () => {
    setEditing(emptyDraft());
    setIsNew(true);
  };

  const openEdit = (m: Member) => {
    setEditing({
      id: m.id,
      name: m.name,
      username: m.username,
      email: m.email,
      role: m.role,
      active: m.active,
      password: '',
    });
    setIsNew(false);
  };

  const patch = (p: Partial<Draft>) => setEditing((prev) => (prev ? { ...prev, ...p } : prev));

  const save = () => {
    if (!editing) return;
    const result = saveMember({
      id: editing.id,
      name: editing.name,
      username: editing.username,
      email: editing.email,
      role: editing.role,
      active: editing.active,
      password: editing.password,
    });
    if (!result.ok) {
      showToast(result.error || 'บันทึกสมาชิกไม่สำเร็จ');
      return;
    }
    setEditing(null);
    showToast(isNew ? 'เพิ่มสมาชิกใหม่แล้ว' : 'บันทึกข้อมูลสมาชิกแล้ว');
  };

  const remove = (m: Member) => {
    if (!window.confirm(`ลบสมาชิก “${m.name}” (@${m.username}) ออกจากระบบหลังบ้านใช่หรือไม่?`)) return;
    const result = deleteMember(m.id);
    if (!result.ok) {
      showToast(result.error || 'ลบสมาชิกไม่สำเร็จ');
      return;
    }
    showToast(`ลบสมาชิก “${m.name}” แล้ว`);
  };

  const submitOwnPassword = () => {
    if (newPass.length < 6) {
      showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (newPass !== confirmPass) {
      showToast('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    const result = changeOwnPassword(currentPass, newPass);
    if (!result.ok) {
      showToast(result.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ');
      return;
    }
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    showToast('เปลี่ยนรหัสผ่านของบัญชีคุณแล้ว — ครั้งถัดไปให้ใช้รหัสใหม่');
  };

  const editingSelf = !!editing?.id && editing.id === actor.id;
  const target = editing?.id ? members.find((m) => m.id === editing.id) : undefined;
  const lockExistingOwner = !!target && target.role === 'owner' && target.id !== actor.id && actor.role !== 'owner';
  const lockSelfRole = isNew ? false : editingSelf;

  return (
    <div>
      <div className="admin-stats admin-stats--members">
        <div className="admin-stat admin-stat--blue admin-stat--static">
          <span className="admin-stat__icon"><UsersRound size={20} /></span>
          <div>
            <small>สมาชิกทั้งหมด</small>
            <strong>{stats.total}</strong>
            <em>ใช้งานได้ {stats.active} บัญชี</em>
          </div>
        </div>
        <div className="admin-stat admin-stat--violet admin-stat--static">
          <span className="admin-stat__icon"><ShieldCheck size={20} /></span>
          <div>
            <small>เจ้าของ / ผู้ดูแล</small>
            <strong>{stats.admins}</strong>
            <em>จัดการได้ทุกหมวด</em>
          </div>
        </div>
        <div className="admin-stat admin-stat--green admin-stat--static">
          <span className="admin-stat__icon"><UserCheck size={20} /></span>
          <div>
            <small>ผู้แก้ไขเนื้อหา</small>
            <strong>{stats.editors}</strong>
            <em>หมวด สินค้า และ Pipeline</em>
          </div>
        </div>
        <div className="admin-stat admin-stat--orange admin-stat--static">
          <span className="admin-stat__icon"><UserCog size={20} /></span>
          <div>
            <small>ผู้ชม</small>
            <strong>{stats.viewers}</strong>
            <em>ดูแดชบอร์ดเท่านั้น</em>
          </div>
        </div>
      </div>

      <section className="admin-card admin-table-card">
        <div className="admin-card__head admin-card__head--padded">
          <div>
            <h2><UsersRound size={18} /> บัญชีสมาชิกหลังบ้าน</h2>
            <p>เพิ่ม แก้ไข กำหนดบทบาท ระงับการใช้งาน หรือลบสมาชิก — รหัสผ่านถูกเก็บเป็นแฮชพร้อม salt ไม่เก็บข้อความจริง</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={openNew}>
            <Plus size={15} /> เพิ่มสมาชิก
          </button>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--members">
            <thead>
              <tr>
                <th>สมาชิก</th>
                <th>ชื่อผู้ใช้</th>
                <th>บทบาท</th>
                <th>สถานะ</th>
                <th>เข้าใช้ล่าสุด</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isSelf = m.id === actor.id;
                const protectedOwner = m.role === 'owner' && actor.role !== 'owner';
                const lastLogin = m.lastLoginAt
                  ? new Date(m.lastLoginAt).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' })
                  : 'ยังไม่เคยเข้าใช้';
                return (
                  <tr key={m.id} className={m.active ? '' : 'is-muted-row'}>
                    <td>
                      <div className="admin-member-cell">
                        <span className={`admin-member-avatar admin-member-avatar--${m.role}`}>
                          {m.name.trim().slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <strong>
                            {m.name}
                            {isSelf && <em className="admin-you">คุณ</em>}
                          </strong>
                          <small>{m.email || '—'}</small>
                        </div>
                      </div>
                    </td>
                    <td><code className="admin-username">@{m.username}</code></td>
                    <td><span className={`admin-role admin-role--${m.role}`}>{roleLabel(m.role)}</span></td>
                    <td>
                      <span className={`admin-status-pill ${m.active ? 'is-active' : 'is-suspended'}`}>
                        {m.active ? 'ใช้งาน' : 'ถูกระงับ'}
                      </span>
                    </td>
                    <td><span className="admin-last-login">{lastLogin}</span></td>
                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          className="admin-text-btn"
                          onClick={() => openEdit(m)}
                          disabled={protectedOwner}
                          title={protectedOwner ? 'เฉพาะเจ้าของเท่านั้นที่แก้ไขบัญชีเจ้าของได้' : 'แก้ไขสมาชิก'}
                        >
                          <Pencil size={14} /> แก้ไข
                        </button>
                        <button
                          type="button"
                          className="admin-text-btn admin-text-btn--danger"
                          onClick={() => remove(m)}
                          disabled={isSelf || protectedOwner}
                          title={isSelf ? 'ไม่สามารถลบบัญชีของตัวเองได้' : protectedOwner ? 'เฉพาะเจ้าของเท่านั้นที่ลบบัญชีเจ้าของได้' : 'ลบสมาชิก'}
                        >
                          <Trash2 size={14} /> ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="admin-card admin-members-note">
        <div className="admin-card__head">
          <div>
            <h2><ShieldCheck size={18} /> สิทธิ์การใช้งานตามบทบาท</h2>
            <p>เมนูที่มองเห็นและแก้ไขได้จะเปลี่ยนตามบทบาทของสมาชิกที่ล็อกอินอยู่</p>
          </div>
        </div>
        <div className="admin-role-grid">
          {MEMBER_ROLE_OPTIONS.map((r) => (
            <div key={r.value} className={`admin-role-card admin-role-card--${r.value}`}>
              <strong>{r.labelTh}</strong>
              <p>{r.descTh}</p>
            </div>
          ))}
        </div>
        <p className="admin-help">
          <strong>ข้อจำกัดของเดโม static:</strong> บัญชีสมาชิกเก็บใน <code>localStorage</code> ของเบราว์เซอร์นี้ (คีย์ <code>shopp2p_admin_data_v1</code>) และแยกจากอุปกรณ์อื่น
          รหัสผ่านถูกแฮชด้วย SHA-256 + salt เพื่อไม่ให้เห็นเป็นข้อความธรรมดาในไฟล์สำรอง แต่การตรวจสอบยังทำฝั่ง client จึงไม่ใช่ความปลอดภัยระดับ production — ควรย้ายไปยืนยันตัวตนบนเซิร์ฟเวอร์เมื่อใช้งานจริง
        </p>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><KeyRound size={18} /> เปลี่ยนรหัสผ่านของฉัน</h2>
            <p>บัญชีที่กำลังใช้งาน: <strong>{actor.name}</strong> (<code>@{actor.username}</code>) — อย่างน้อย 6 ตัวอักษร</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={submitOwnPassword}>
            <Save size={15} /> เปลี่ยนรหัสผ่าน
          </button>
        </div>
        <div className="admin-form-grid admin-form-grid--3">
          <label className="admin-field">
            <span>รหัสผ่านปัจจุบัน</span>
            <input
              type="password"
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              autoComplete="current-password"
              placeholder="รหัสผ่านที่ใช้เข้าสู่ระบบอยู่"
            />
          </label>
          <label className="admin-field">
            <span>รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</span>
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              autoComplete="new-password"
            />
          </label>
          <label className="admin-field">
            <span>ยืนยันรหัสผ่านใหม่</span>
            <input
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              autoComplete="new-password"
            />
          </label>
        </div>
      </section>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        eyebrow={isNew ? 'เพิ่มสมาชิกใหม่' : 'แก้ไขสมาชิก'}
        title={isNew ? 'บัญชีสมาชิกใหม่' : editing?.name || 'แก้ไขสมาชิก'}
      >
        {editing && (
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>ชื่อที่แสดง *</span>
              <input
                value={editing.name}
                onChange={(e) => patch({ name: e.target.value })}
                placeholder="เช่น สมชาย ฝ่ายจัดหา"
              />
            </label>
            <label className="admin-field">
              <span>ชื่อผู้ใช้ (สำหรับล็อกอิน) *</span>
              <input
                value={editing.username}
                onChange={(e) => patch({ username: e.target.value })}
                placeholder="เช่น somchai หรือ somchai@shopp2p.com"
                autoComplete="off"
                disabled={lockExistingOwner}
              />
              <small>ใช้ a-z, 0-9, จุด ขีดกลาง ขีดล่าง หรือ @ ยาว 3–40 ตัว (ไม่สนตัวพิมพ์เล็ก/ใหญ่)</small>
            </label>
            <label className="admin-field">
              <span>อีเมล (ไม่บังคับ)</span>
              <input
                type="email"
                value={editing.email}
                onChange={(e) => patch({ email: e.target.value })}
                placeholder="name@company.com"
                disabled={lockExistingOwner}
              />
            </label>
            <label className="admin-field">
              <span>บทบาท *</span>
              <select
                value={editing.role}
                onChange={(e) => patch({ role: e.target.value as MemberRole })}
                disabled={lockSelfRole || lockExistingOwner}
              >
                {MEMBER_ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value} disabled={r.value === 'owner' && actor.role !== 'owner'}>
                    {r.labelTh}
                  </option>
                ))}
              </select>
              <small>
                {lockSelfRole
                  ? 'ไม่สามารถเปลี่ยนบทบาทของบัญชีตัวเองได้'
                  : MEMBER_ROLE_OPTIONS.find((r) => r.value === editing.role)?.descTh}
              </small>
            </label>
            <label className="admin-field admin-form-grid__full">
              <span>{isNew ? 'รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัวอักษร) *' : 'รหัสผ่านใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)'}</span>
              <input
                type="password"
                value={editing.password}
                onChange={(e) => patch({ password: e.target.value })}
                autoComplete="new-password"
                placeholder={isNew ? 'อย่างน้อย 6 ตัวอักษร' : '••••••••'}
                disabled={lockExistingOwner}
              />
              <small>ระบบเก็บเฉพาะค่าแฮชพร้อม salt — ไม่สามารถดูรหัสผ่านเดิมได้ ต้องตั้งใหม่เท่านั้น</small>
            </label>
            <label className="admin-switch admin-form-grid__full admin-toggle-inline">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => patch({ active: e.target.checked })}
                disabled={editingSelf || lockExistingOwner}
              />
              <span>
                <UserCheck size={15} /> เปิดใช้งานบัญชี — หากยกเลิก จะไม่สามารถล็อกอินด้วยบัญชีนี้ได้
                {editingSelf && <em className="admin-you">ไม่สามารถระงับบัญชีตัวเองได้</em>}
              </span>
            </label>
            <div className="admin-form-actions admin-form-grid__full">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>ยกเลิก</button>
              <button type="button" className="btn btn--primary" onClick={save}>
                <Save size={16} /> {isNew ? 'เพิ่มสมาชิก' : 'บันทึกสมาชิก'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
