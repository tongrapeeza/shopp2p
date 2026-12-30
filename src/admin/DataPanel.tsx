import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import { backupFileName, createBackupZip, parseBackupFile } from '../lib/backup';

export default function DataPanel() {
  const { data, resetData, importData } = useAdminData();
  const { showToast } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);

  const json = JSON.stringify(data, null, 2);
  const sizeKb = (new Blob([json]).size / 1024).toFixed(1);

  const exportBackup = () => {
    const zip = createBackupZip(json);
    const blob = new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const fileName = backupFileName();
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`ส่งออกไฟล์สำรอง ${fileName} แล้ว`);
  };

  const onImportFile = async (file: File | undefined) => {
    if (!file) return;
    setImporting(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const parsed = parseBackupFile(file.name, bytes);
      if (!window.confirm('นำเข้าข้อมูลจะเขียนทับหมวดหมู่ สินค้า และการตั้งค่าปัจจุบัน ต้องการดำเนินการต่อหรือไม่?')) {
        setImporting(false);
        return;
      }
      const result = importData(parsed);
      if (result.ok) showToast('นำเข้าข้อมูลสำเร็จ — หน้าเว็บอัปเดตแล้ว');
      else showToast(result.error || 'นำเข้าไม่สำเร็จ');
    } catch {
      showToast('อ่านไฟล์ไม่สำเร็จ: ไฟล์ต้องเป็น ZIP หรือ JSON สำรองข้อมูลที่ถูกต้อง');
    } finally {
      setImporting(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const reset = () => {
    if (!window.confirm('รีเซ็ตข้อมูลหลังบ้านทั้งหมด (หมวดหมู่ สินค้า การตั้งค่า และ Pipeline) กลับเป็นค่าเริ่มต้นหรือไม่?')) return;
    resetData();
    showToast('รีเซ็ตข้อมูลกลับเป็นค่าเริ่มต้นแล้ว');
  };

  return (
    <div className="admin-data-grid">
      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><Database size={18} /> ข้อมูลหลังบ้านปัจจุบัน</h2>
            <p>ทุกการแก้ไขถูกบันทึกอัตโนมัติใน localStorage ของเบราว์เซอร์นี้</p>
          </div>
        </div>
        <div className="admin-data-stats">
          <div><span>หมวดหมู่หลัก</span><strong>{data.categories.length}</strong></div>
          <div><span>หมวดย่อยทั้งหมด</span><strong>{data.categories.reduce((n, c) => n + c.subcategories.length, 0)}</strong></div>
          <div><span>สินค้า</span><strong>{data.products.length}</strong></div>
          <div><span>ประกาศซื้อในระบบ</span><strong>{Object.keys(data.leadMeta).length}</strong></div>
          <div><span>ขนาดข้อมูล</span><strong>{sizeKb} KB</strong></div>
          <div><span>อัปเดตล่าสุด</span><strong>{new Date(data.updatedAt).toLocaleString('th-TH', { dateStyle: 'medium', timeStyle: 'short' })}</strong></div>
        </div>
        <div className="admin-data-actions">
          <button type="button" className="btn btn--primary" onClick={exportBackup}>
            <Download size={17} /> ส่งออกไฟล์สำรอง (ZIP)
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => fileRef.current?.click()} disabled={importing}>
            <Upload size={17} /> {importing ? 'กำลังนำเข้า…' : 'นำเข้าข้อมูลจากไฟล์ ZIP หรือ JSON'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".zip,.json,application/zip,application/json"
            hidden
            onChange={(e) => onImportFile(e.target.files?.[0])}
          />
        </div>
        <p className="admin-help">
          ไฟล์สำรองเป็น ZIP ชื่อ <code>shopp2p-backup-ปี-เดือน-วัน_ชั่วโมง-นาที-วินาที.zip</code> (เวลาของเครื่อง) ภายในเก็บ JSON ของหมวดหมู่ หมวดย่อย สินค้า การตั้งค่า บัญชีสมาชิก (รหัสผ่านเป็นแฮช ไม่ใช่ข้อความธรรมดา) สถานะ Pipeline และบันทึกกิจกรรม — นำเข้าได้ทั้งไฟล์ ZIP ที่ส่งออกจากระบบ และไฟล์ JSON แบบเก่า
        </p>
      </section>

      <section className="admin-card admin-card--danger">
        <div className="admin-card__head">
          <div>
            <h2><AlertTriangle size={18} /> รีเซ็ตข้อมูล</h2>
            <p>คืนค่าหมวดหมู่ สินค้า การตั้งค่า และ Pipeline กลับเป็นค่าเริ่มต้นของระบบ</p>
          </div>
        </div>
        <ul className="admin-data-notes">
          <li><CheckCircle2 size={15} /> บัญชีสมาชิกและรหัสผ่านปัจจุบันจะยังคงอยู่ (ไม่ถูกรีเซ็ต — กันล็อกตัวเองออกจากระบบ)</li>
          <li><CheckCircle2 size={15} /> ไฟล์รูปภาพใน <code>/assets/photos</code> ไม่ถูกลบ</li>
          <li><AlertTriangle size={15} /> ข้อมูลที่แก้ไขไว้ทั้งหมดในเบราว์เซอร์นี้จะหายไป — ควรส่งออกไฟล์สำรองก่อน</li>
        </ul>
        <button type="button" className="btn btn--danger" onClick={reset}>
          <RotateCcw size={17} /> รีเซ็ตกลับค่าเริ่มต้น
        </button>
      </section>

      <section className="admin-card admin-card--wide">
        <div className="admin-card__head">
          <div>
            <h2><Database size={18} /> ข้อควรทราบเกี่ยวกับระบบหลังบ้าน</h2>
          </div>
        </div>
        <div className="admin-info-notes">
          <p>
            <strong>เดโมนี้ทำงานแบบ Static:</strong> เว็บถูก deploy บน GitHub Pages จึงไม่มีเซิร์ฟเวอร์ฐานข้อมูลกลาง
            การเปลี่ยนแปลงจากหลังบ้านจะแสดงผลบนเบราว์เซอร์ที่คุณใช้อยู่ทันที และเก็บใน <code>localStorage</code> คีย์{' '}
            <code>shopp2p_admin_data_v1</code>
          </p>
          <p>
            <strong>ถ้าต้องการให้ผู้เยี่ยมชมทุกคนเห็นข้อมูลเดียวกัน:</strong> ต้องเชื่อมต่อ backend/ฐานข้อมูลจริง (เช่น Supabase, Firebase, PostgreSQL API)
            หรือส่งออกไฟล์สำรอง (ZIP) แล้วนำไปโฮสต์เป็นไฟล์ข้อมูลกลาง — โครงสร้างข้อมูลในไฟล์สำรองถูกออกแบบให้ต่อ API ได้ง่าย
          </p>
          <p>
            <strong>ระบบสมาชิกในเดโมนี้:</strong> มีบัญชีสมาชิกหลายคนและบทบาท (เจ้าของ / ผู้ดูแล / ผู้แก้ไขเนื้อหา / ผู้ชม) แต่เก็บใน <code>localStorage</code> ของเบราว์เซอร์นี้เท่านั้น รหัสผ่านเก็บเป็น SHA-256 + salt และตรวจฝั่ง client — ยังไม่ใช่ระบบสมาชิกกลางที่ใช้ข้ามอุปกรณ์หรือระดับ production
          </p>
          <p>
            <strong>ความปลอดภัย:</strong> รหัสผ่านในเดโมนี้ตรวจฝั่ง client และเก็บใน localStorage ไม่เหมาะกับการใช้งานจริงที่มีข้อมูลอ่อนไหว
            ควรย้ายการยืนยันตัวตนและสิทธิ์การแก้ไขไปที่เซิร์ฟเวอร์ก่อนเปิดใช้งานจริง
          </p>
        </div>
      </section>
    </div>
  );
}
