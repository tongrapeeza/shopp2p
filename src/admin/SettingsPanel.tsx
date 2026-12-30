import { useState } from 'react';
import { Megaphone, Save, Settings, SlidersHorizontal, Type } from 'lucide-react';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import type { SiteSettings } from './types';

export default function SettingsPanel() {
  const { settings, categories, updateSettings } = useAdminData();
  const { showToast } = useApp();
  const [draft, setDraft] = useState<SiteSettings>({ ...settings });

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

      <p className="admin-help admin-settings__note">
        ต้องการเปลี่ยนรหัสผ่าน เปิด/ระงับบัญชี หรือเพิ่มสมาชิกใหม่? ไปที่เมนู <strong>“สมาชิกและสิทธิ์”</strong> — รหัสผ่านของแต่ละบัญชีถูกเก็บเป็นแฮชพร้อม salt และไม่แสดงเป็นข้อความธรรมดา
      </p>
    </div>
  );
}
