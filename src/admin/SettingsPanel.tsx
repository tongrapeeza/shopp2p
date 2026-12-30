import { useState } from 'react';
import { KeyRound, Megaphone, Save, Settings, SlidersHorizontal, Type } from 'lucide-react';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import type { SiteSettings } from './types';

export default function SettingsPanel() {
  const { settings, categories, updateSettings, setPasscode, data } = useAdminData();
  const { showToast } = useApp();
  const [draft, setDraft] = useState<SiteSettings>({ ...settings });
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const patch = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  };

  const saveSettings = () => {
    updateSettings({
      ...draft,
      announcementTh: draft.announcementTh.trim(),
      announcementEn: draft.announcementEn.trim(),
      homeFeaturedLimit: Math.min(4, Math.max(1, Number(draft.homeFeaturedLimit) || 3)),
    });
    showToast('บันทึกการตั้งค่าเว็บไซต์แล้ว — มีผลกับหน้าเว็บทันที');
  };

  const changePasscode = () => {
    if (currentPass !== data.adminPasscode) {
      showToast('รหัสผ่านปัจจุบันไม่ถูกต้อง');
      return;
    }
    if (newPass.length < 6) {
      showToast('รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร');
      return;
    }
    if (newPass !== confirmPass) {
      showToast('รหัสผ่านใหม่และยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }
    setPasscode(newPass);
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    showToast('เปลี่ยนรหัสผ่านผู้ดูแลแล้ว — ใช้รหัสใหม่ในครั้งถัดไปที่เข้าสู่ระบบ');
  };

  const featuredCount = categories.filter((c) => c.featuredHome).length;

  return (
    <div className="admin-settings">
      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><SlidersHorizontal size={18} /> ค่าเริ่มต้นและการแสดงผลหน้าเว็บ</h2>
            <p>ผู้เยี่ยมชมที่ยังไม่เคยเลือกภาษา/ขนาดตัวอักษรจะได้รับการตั้งค่าเริ่มต้นจากที่นี่</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={saveSettings}>
            <Save size={15} /> บันทึกการตั้งค่า
          </button>
        </div>

        <div className="admin-form-grid">
          <label className="admin-field">
            <span><Settings size={14} /> ภาษาเริ่มต้นของเว็บ</span>
            <select value={draft.defaultLanguage} onChange={(e) => patch('defaultLanguage', e.target.value as SiteSettings['defaultLanguage'])}>
              <option value="auto">อัตโนมัติตามเครื่องผู้ใช้ (แนะนำ)</option>
              <option value="th">ไทย</option>
              <option value="en">English</option>
            </select>
            <small>หากผู้เยี่ยมชมเคยกดเลือกภาษาเอง ระบบจะใช้ค่าที่เขาเลือกไว้ก่อน</small>
          </label>
          <label className="admin-field">
            <span><Type size={14} /> ขนาดตัวอักษรเริ่มต้น</span>
            <select value={draft.defaultFontSize} onChange={(e) => patch('defaultFontSize', e.target.value as SiteSettings['defaultFontSize'])}>
              <option value="sm">A− เล็ก (17px)</option>
              <option value="md">A มาตรฐาน (19px)</option>
              <option value="lg">A+ ใหญ่ (21px)</option>
            </select>
            <small>ผู้เยี่ยมชมยังคงกดปรับ A− / A / A+ เองได้ที่มุมขวาบน</small>
          </label>
          <label className="admin-field">
            <span>จำนวนบล็อกหมวดแนะนำสูงสุดบนหน้าแรก</span>
            <select value={draft.homeFeaturedLimit} onChange={(e) => patch('homeFeaturedLimit', Number(e.target.value))}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>{n} บล็อก</option>
              ))}
            </select>
            <small>ขณะนี้มีหมวดที่ติ๊ก “หมวดแนะนำ” อยู่ {featuredCount} หมวด — ถ้ามากกว่าค่านี้ ระบบจะแสดงตามลำดับด้านบนสุด</small>
          </label>
        </div>

        <div className="admin-subhead">
          <div>
            <h3><SlidersHorizontal size={17} /> ส่วนประกอบบนหน้าแรก</h3>
            <p>เปิด/ปิดส่วนต่าง ๆ ของหน้าแรกได้ทันทีโดยไม่ต้องแก้โค้ด</p>
          </div>
        </div>
        <div className="admin-toggle-grid">
          {(
            [
              ['showLiveStrip', 'แถบ Live buyer demand', 'แสดงประกาศซื้อล่าสุด 3 รายการใต้ช่องค้นหา'],
              ['showSecuredBanner', 'แบนเนอร์ Secured Trading Service', 'แถบสีแดงแสดงบริการซื้อขายปลอดภัย'],
              ['showSolutions', 'ส่วน Sourcing Solutions', 'การ์ดบริการ 4 รายการ'],
              ['showTradeShows', 'ส่วน Trade Shows', 'งานแสดงสินค้าแนะนำและรายการงาน'],
              ['showHotItems', 'ส่วน Hot Items', 'หมวดสินค้ายอดนิยม 6 กลุ่ม'],
            ] as [keyof SiteSettings, string, string][]
          ).map(([key, title, desc]) => (
            <label key={key} className="admin-toggle-card">
              <input
                type="checkbox"
                checked={Boolean(draft[key])}
                onChange={(e) => patch(key, e.target.checked as SiteSettings[typeof key])}
              />
              <span>
                <strong>{title}</strong>
                <small>{desc}</small>
              </span>
            </label>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><Megaphone size={18} /> ประกาศหน้าเว็บ (Announcement bar)</h2>
            <p>ข้อความประชาสัมพันธ์ที่จะแสดงเหนือหัวเว็บทุกหน้า — เว้นว่างไว้หากไม่ต้องการแสดง</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={saveSettings}>
            <Save size={15} /> บันทึกประกาศ
          </button>
        </div>
        <div className="admin-form-grid">
          <label className="admin-field">
            <span>ข้อความภาษาไทย</span>
            <textarea rows={3} value={draft.announcementTh} onChange={(e) => patch('announcementTh', e.target.value)} placeholder="เช่น เปิดรับคำขอซื้อและจับคู่ซัพพลายเออร์ฟรี — ติดต่อฝ่ายจัดหาได้แล้ววันนี้" />
          </label>
          <label className="admin-field">
            <span>ข้อความภาษาอังกฤษ</span>
            <textarea rows={3} value={draft.announcementEn} onChange={(e) => patch('announcementEn', e.target.value)} placeholder="e.g. Free sourcing request matching for verified buyers and suppliers." />
          </label>
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><KeyRound size={18} /> เปลี่ยนรหัสผ่านผู้ดูแล</h2>
            <p>รหัสเริ่มต้นคือ <code>admin123</code> — ควรเปลี่ยนก่อนใช้งานจริง</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={changePasscode}>
            <Save size={15} /> เปลี่ยนรหัสผ่าน
          </button>
        </div>
        <div className="admin-form-grid admin-form-grid--3">
          <label className="admin-field">
            <span>รหัสผ่านปัจจุบัน</span>
            <input type="password" value={currentPass} onChange={(e) => setCurrentPass(e.target.value)} autoComplete="current-password" />
          </label>
          <label className="admin-field">
            <span>รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)</span>
            <input type="password" value={newPass} onChange={(e) => setNewPass(e.target.value)} autoComplete="new-password" />
          </label>
          <label className="admin-field">
            <span>ยืนยันรหัสผ่านใหม่</span>
            <input type="password" value={confirmPass} onChange={(e) => setConfirmPass(e.target.value)} autoComplete="new-password" />
          </label>
        </div>
        <p className="admin-help">
          ระบบหลังบ้านนี้เป็นเดโมที่เก็บข้อมูลและรหัสผ่านไว้ใน localStorage ของเบราว์เซอร์ — หากใช้งานจริงควรเชื่อมต่อฐานข้อมูลและระบบยืนยันตัวตนบนเซิร์ฟเวอร์
        </p>
      </section>
    </div>
  );
}
