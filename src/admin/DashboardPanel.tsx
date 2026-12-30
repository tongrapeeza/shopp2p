import {
  Activity,
  ArrowRight,
  ClipboardList,
  Eye,
  EyeOff,
  FolderTree,
  PackageSearch,
  Plus,
  Settings,
  TrendingUp,
} from 'lucide-react';
import { useAdminData } from './AdminDataContext';
import { getIcon } from './iconMap';
import { leads } from '../data/leads';
import { LEAD_STATUS_OPTIONS } from './types';

interface Props {
  onNavigate: (tab: string) => void;
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'เมื่อสักครู่';
  if (mins < 60) return `${mins} นาทีที่แล้ว`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ชม.ที่แล้ว`;
  return `${Math.floor(hours / 24)} วันที่แล้ว`;
}

export default function DashboardPanel({ onNavigate }: Props) {
  const { categories, products, settings, leadMeta, activity } = useAdminData();
  const subCount = categories.reduce((sum, c) => sum + c.subcategories.length, 0);
  const featuredCount = categories.filter((c) => c.featuredHome).length;
  const hiddenCount = leads.filter((l) => leadMeta[l.id]?.hidden).length;
  const visibleLeads = leads.length - hiddenCount;
  const activeLeadCount = leads.filter((l) => {
    const s = leadMeta[l.id]?.status || 'new';
    return s !== 'won' && s !== 'lost' && !leadMeta[l.id]?.hidden;
  }).length;

  const statusCounts = LEAD_STATUS_OPTIONS.map((opt) => ({
    ...opt,
    count: leads.filter((l) => (leadMeta[l.id]?.status || 'new') === opt.value).length,
  }));

  const perCategory = [...categories]
    .map((c) => ({
      ...c,
      productCount: products.filter((p) => p.categoryId === c.id).length,
      leadCount: leads.filter((l) => {
        const map: Record<string, string> = { machinery: 'manufacturing', agriculture: 'agriculture', packaging: 'packaging', energy: 'energy', seafood: 'agriculture' };
        return map[l.category] === c.id;
      }).length,
    }))
    .sort((a, b) => b.productCount - a.productCount);
  const maxProducts = Math.max(1, ...perCategory.map((c) => c.productCount));

  return (
    <div className="admin-dashboard">
      <div className="admin-stats">
        <button type="button" className="admin-stat admin-stat--blue" onClick={() => onNavigate('categories')}>
          <span className="admin-stat__icon"><FolderTree size={22} /></span>
          <div>
            <small>หมวดหมู่หลัก</small>
            <strong>{categories.length}</strong>
            <em>{subCount} หมวดย่อย · {featuredCount} หมวดแนะนำหน้าแรก</em>
          </div>
        </button>
        <button type="button" className="admin-stat admin-stat--orange" onClick={() => onNavigate('products')}>
          <span className="admin-stat__icon"><PackageSearch size={22} /></span>
          <div>
            <small>สินค้าในแคตตาล็อก</small>
            <strong>{products.length}</strong>
            <em>{products.filter((p) => p.featured).length} รายการถูกตั้งเป็นสินค้าแนะนำ</em>
          </div>
        </button>
        <button type="button" className="admin-stat admin-stat--green" onClick={() => onNavigate('leads')}>
          <span className="admin-stat__icon"><ClipboardList size={22} /></span>
          <div>
            <small>ประกาศซื้อที่แสดงบนเว็บ</small>
            <strong>{visibleLeads}</strong>
            <em>{activeLeadCount} รายการยังอยู่ใน Pipeline · ซ่อนอยู่ {hiddenCount}</em>
          </div>
        </button>
        <button type="button" className="admin-stat admin-stat--violet" onClick={() => onNavigate('settings')}>
          <span className="admin-stat__icon"><Settings size={22} /></span>
          <div>
            <small>ค่าเริ่มต้นของเว็บ</small>
            <strong>{settings.defaultFontSize === 'sm' ? '17' : settings.defaultFontSize === 'lg' ? '21' : '19'}px</strong>
            <em>ภาษา: {settings.defaultLanguage === 'auto' ? 'ตามเครื่องผู้ใช้' : settings.defaultLanguage === 'th' ? 'ไทย' : 'English'}</em>
          </div>
        </button>
      </div>

      <div className="admin-dash-grid">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2><TrendingUp size={18} /> สินค้าตามหมวดหมู่</h2>
              <p>จำนวนสินค้าและประกาศซื้อที่เชื่อมกับแต่ละหมวด</p>
            </div>
            <button type="button" className="admin-link-btn" onClick={() => onNavigate('categories')}>
              จัดการหมวดหมู่ <ArrowRight size={14} />
            </button>
          </div>
          <div className="admin-bars">
            {perCategory.map((c) => {
              const Icon = getIcon(c.icon);
              return (
                <button type="button" key={c.id} className="admin-bar-row" onClick={() => onNavigate('products')}>
                  <span className="admin-bar-row__name">
                    <Icon size={16} /> {c.nameTh}
                  </span>
                  <span className="admin-bar-row__track">
                    <span style={{ width: `${(c.productCount / maxProducts) * 100}%` }} />
                  </span>
                  <span className="admin-bar-row__value">
                    {c.productCount} สินค้า
                    {c.leadCount > 0 && <em>{c.leadCount} leads</em>}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2><ClipboardList size={18} /> Pipeline ประกาศซื้อ</h2>
              <p>สถานะการติดตามผู้ซื้อจากทีมขาย</p>
            </div>
            <button type="button" className="admin-link-btn" onClick={() => onNavigate('leads')}>
              เปิด Pipeline <ArrowRight size={14} />
            </button>
          </div>
          <div className="admin-status-grid">
            {statusCounts.map((s) => (
              <button type="button" key={s.value} className={`admin-status-box admin-status-box--${s.value}`} onClick={() => onNavigate('leads')}>
                <strong>{s.count}</strong>
                <span>{s.labelTh}</span>
              </button>
            ))}
          </div>
          <div className="admin-visibility-note">
            {hiddenCount > 0 ? <EyeOff size={17} /> : <Eye size={17} />}
            <p>
              {hiddenCount > 0
                ? `มีประกาศซื้อถูกซ่อนจากหน้าเว็บ ${hiddenCount} รายการ — ผู้เยี่ยมชมจะไม่เห็นในตาราง Buyer Leads`
                : 'ประกาศซื้อทั้ง 13 รายการแสดงบนหน้าเว็บตามปกติ'}
            </p>
          </div>
          <div className="admin-quick-actions">
            <button type="button" className="btn btn--primary btn--sm" onClick={() => onNavigate('categories')}>
              <Plus size={15} /> เพิ่มหมวดหมู่
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('products')}>
              <Plus size={15} /> เพิ่มสินค้า
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => onNavigate('settings')}>
              <Settings size={15} /> ตั้งค่าเว็บ
            </button>
          </div>
        </section>
      </div>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2><Activity size={18} /> กิจกรรมล่าสุด</h2>
            <p>บันทึกการเปลี่ยนแปลงหลังบ้านล่าสุด 60 รายการ</p>
          </div>
        </div>
        {activity.length === 0 ? (
          <div className="admin-empty">
            <Activity size={26} />
            <p>ยังไม่มีกิจกรรม — ลองเพิ่มหรือแก้ไขหมวดหมู่/สินค้า แล้วรายการจะแสดงที่นี่</p>
          </div>
        ) : (
          <ul className="admin-activity">
            {activity.slice(0, 8).map((a) => (
              <li key={a.id}>
                <span className="admin-activity__dot" />
                <div>
                  <strong>{a.action}</strong>
                  <span>{a.detail}</span>
                </div>
                <time>{timeAgo(a.at)}</time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
