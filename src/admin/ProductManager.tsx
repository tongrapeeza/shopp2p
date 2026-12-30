import { useMemo, useState } from 'react';
import {
  Filter,
  Pencil,
  Plus,
  Save,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import Modal from '../components/Modal';
import Photo from '../components/Photo';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import { ICON_OPTIONS, getIcon } from './iconMap';
import type { Product } from './types';

const PHOTO_SUGGESTIONS = [
  '/assets/photos/trend-electronics.jpg',
  '/assets/photos/hot-computer.jpg',
  '/assets/photos/hot-lighting.jpg',
  '/assets/photos/hot-furniture.jpg',
  '/assets/photos/hot-bags.jpg',
  '/assets/photos/prime-collection.jpg',
  '/assets/photos/trend-pet.jpg',
  '/assets/photos/trend-stationery.jpg',
  '/assets/photos/trend-gifts.jpg',
  '/assets/photos/trend-fashion.jpg',
  '/assets/photos/trend-decoration.jpg',
  '/assets/photos/lead-pulses.jpg',
  '/assets/photos/lead-cardamom.jpg',
  '/assets/photos/lead-cashew.jpg',
  '/assets/photos/lead-packaging.jpg',
  '/assets/photos/lead-solar.jpg',
  '/assets/photos/lead-foam.jpg',
  '/assets/photos/lead-tuna.jpg',
  '/assets/photos/prefab-house.jpg',
  '/assets/photos/excavators.jpg',
  '/assets/photos/forklift.jpg',
];

function blankProduct(categoryId: string, subcategoryId: string): Product {
  return {
    id: `prod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    nameTh: '',
    nameEn: '',
    categoryId,
    subcategoryId,
    image: '',
    icon: 'Boxes',
    featured: false,
    descriptionTh: '',
    descriptionEn: '',
    moq: '',
    leadTime: '',
    origin: '',
    specsTh: '',
    specsEn: '',
  };
}

export default function ProductManager() {
  const { categories, products, saveProduct, deleteProduct } = useAdminData();
  const { showToast } = useApp();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [isNew, setIsNew] = useState(false);

  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== 'all' && p.categoryId !== catFilter) return false;
      if (!q) return true;
      const c = categoryMap.get(p.categoryId);
      const sub = c?.subcategories.find((s) => s.id === p.subcategoryId);
      return `${p.nameTh} ${p.nameEn} ${c?.nameTh || ''} ${c?.nameEn || ''} ${sub?.nameTh || ''} ${sub?.nameEn || ''}`.toLowerCase().includes(q);
    });
  }, [products, query, catFilter, categoryMap]);

  const openNew = () => {
    const first = categories[0];
    setEditing(blankProduct(first?.id || '', first?.subcategories[0]?.id || ''));
    setIsNew(true);
  };

  const openEdit = (p: Product) => {
    setEditing({ ...p });
    setIsNew(false);
  };

  const patch = (p: Partial<Product>) => setEditing((prev) => (prev ? { ...prev, ...p } : prev));

  const save = () => {
    if (!editing) return;
    if (!editing.nameTh.trim() && !editing.nameEn.trim()) {
      showToast('กรุณากรอกชื่อสินค้าภาษาไทยหรืออังกฤษอย่างน้อยหนึ่งภาษา');
      return;
    }
    if (!editing.categoryId || !categoryMap.has(editing.categoryId)) {
      showToast('กรุณาเลือกหมวดหมู่หลักของสินค้า');
      return;
    }
    const cat = categoryMap.get(editing.categoryId)!;
    let subId = editing.subcategoryId;
    if (!cat.subcategories.some((s) => s.id === subId)) subId = cat.subcategories[0]?.id || '';
    const cleaned: Product = {
      ...editing,
      nameTh: editing.nameTh.trim() || editing.nameEn.trim(),
      nameEn: editing.nameEn.trim() || editing.nameTh.trim(),
      subcategoryId: subId,
      image: editing.image.trim(),
    };
    saveProduct(cleaned);
    setEditing(null);
    showToast(isNew ? 'เพิ่มสินค้าใหม่แล้ว' : 'บันทึกการแก้ไขสินค้าแล้ว');
  };

  const remove = (p: Product) => {
    if (!window.confirm(`ลบสินค้า “${p.nameTh}” ออกจากแคตตาล็อกใช่หรือไม่?`)) return;
    deleteProduct(p.id);
    showToast('ลบสินค้าแล้ว');
  };

  const toggleFeatured = (p: Product) => {
    saveProduct({ ...p, featured: !p.featured });
    showToast(!p.featured ? `ตั้ง “${p.nameTh}” เป็นสินค้าแนะนำแล้ว` : `ยกเลิกสินค้าแนะนำ “${p.nameTh}” แล้ว`);
  };

  const editCat = editing ? categoryMap.get(editing.categoryId) : undefined;
  const EditIcon = getIcon(editing?.icon);

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-search admin-search--grow">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อสินค้า หมวดหมู่ หรือหมวดย่อย…"
            aria-label="ค้นหาสินค้า"
          />
        </div>
        <label className="admin-filter">
          <Filter size={15} />
          <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} aria-label="กรองตามหมวดหมู่">
            <option value="all">ทุกหมวดหมู่ ({products.length})</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameTh} ({products.filter((p) => p.categoryId === c.id).length})
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--primary btn--sm" onClick={openNew}>
          <Plus size={15} /> เพิ่มสินค้า
        </button>
      </div>

      <div className="admin-result-line">
        แสดง <strong>{filtered.length}</strong> จาก {products.length} สินค้า · สินค้าแนะนำ{' '}
        <strong>{products.filter((p) => p.featured).length}</strong> รายการ
      </div>

      <div className="admin-card admin-table-card">
        <div className="admin-table-wrap">
          <table className="admin-table admin-table--products">
            <thead>
              <tr>
                <th>สินค้า</th>
                <th>หมวดหมู่ › หมวดย่อย</th>
                <th>แนะนำ</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const cat = categoryMap.get(p.categoryId);
                const sub = cat?.subcategories.find((s) => s.id === p.subcategoryId);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="admin-prod-cell">
                        <span className="admin-prod-thumb">
                          <Photo src={p.image} alt={p.nameTh} icon={getIcon(p.icon)} />
                        </span>
                        <div>
                          <strong>{p.nameTh}</strong>
                          <small>{p.nameEn}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      {cat ? (
                        <>
                          <span className="admin-pill admin-pill--cat">{cat.nameTh}</span>
                          <span className="admin-pill admin-pill--sub">{sub ? `${sub.nameTh} · ${sub.nameEn}` : 'ยังไม่ระบุหมวดย่อย'}</span>
                        </>
                      ) : (
                        <span className="admin-pill admin-pill--danger">ไม่พบหมวดหมู่</span>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className={`admin-star ${p.featured ? 'is-on' : ''}`}
                        onClick={() => toggleFeatured(p)}
                        aria-pressed={p.featured}
                        title={p.featured ? 'ยกเลิกสินค้าแนะนำ' : 'ตั้งเป็นสินค้าแนะนำ'}
                      >
                        <Star size={16} fill={p.featured ? 'currentColor' : 'none'} />
                        {p.featured ? 'แนะนำ' : 'ปกติ'}
                      </button>
                    </td>
                    <td>
                      <div className="admin-row-actions">
                        <button type="button" className="admin-text-btn" onClick={() => openEdit(p)}>
                          <Pencil size={14} /> แก้ไข
                        </button>
                        <button type="button" className="admin-text-btn admin-text-btn--danger" onClick={() => remove(p)}>
                          <Trash2 size={14} /> ลบ
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="admin-empty">
              <Search size={26} />
              <p>ไม่พบสินค้าที่ตรงกับตัวกรอง — ลองล้างคำค้นหรือเลือกหมวดใหม่อีกครั้ง</p>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        eyebrow={isNew ? 'เพิ่มสินค้าใหม่' : 'แก้ไขสินค้า'}
        title={editing ? editing.nameTh || 'สินค้าใหม่' : ''}
      >
        {editing && (
          <div className="admin-form-grid">
            <label className="admin-field">
              <span>ชื่อสินค้า (ไทย) *</span>
              <input value={editing.nameTh} onChange={(e) => patch({ nameTh: e.target.value })} placeholder="เช่น ปั๊มน้ำโซลาร์" />
            </label>
            <label className="admin-field">
              <span>ชื่อสินค้า (English) *</span>
              <input value={editing.nameEn} onChange={(e) => patch({ nameEn: e.target.value })} placeholder="e.g. Solar Water Pump" />
            </label>
            <label className="admin-field">
              <span>หมวดหมู่หลัก *</span>
              <select
                value={editing.categoryId}
                onChange={(e) => {
                  const cat = categoryMap.get(e.target.value);
                  patch({ categoryId: e.target.value, subcategoryId: cat?.subcategories[0]?.id || '' });
                }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.nameTh} · {c.nameEn}</option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>หมวดย่อย *</span>
              <select
                value={editing.subcategoryId}
                onChange={(e) => patch({ subcategoryId: e.target.value })}
                disabled={!editCat?.subcategories.length}
              >
                {editCat?.subcategories.length ? (
                  editCat.subcategories.map((s) => (
                    <option key={s.id} value={s.id}>{s.nameTh} · {s.nameEn}</option>
                  ))
                ) : (
                  <option value="">— ยังไม่มีหมวดย่อยในหมวดนี้ —</option>
                )}
              </select>
            </label>
            <label className="admin-field">
              <span>ไอคอนสินค้า (ใช้เมื่อไม่มีรูปหรือรูปโหลดไม่ได้)</span>
              <div className="admin-icon-picker">
                <span className="admin-icon-preview"><EditIcon size={20} /></span>
                <select value={editing.icon} onChange={(e) => patch({ icon: e.target.value })}>
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>
            </label>
            <label className="admin-field">
              <span>รูปสินค้า (path หรือ URL)</span>
              <input
                value={editing.image}
                onChange={(e) => patch({ image: e.target.value })}
                placeholder="/assets/photos/prefab-house.jpg"
                list="admin-photo-list"
              />
              <datalist id="admin-photo-list">
                {PHOTO_SUGGESTIONS.map((p) => (
                  <option key={p} value={p} />
                ))}
              </datalist>
              <small>เว้นว่างไว้เพื่อแสดงไอคอนแทนรูปภาพ</small>
            </label>
            <label className="admin-field admin-form-grid__full">
              <span>คำอธิบายสินค้า (ไทย) — แสดงในหน้ารายละเอียดสินค้า</span>
              <textarea rows={3} value={editing.descriptionTh || ''} onChange={(e) => patch({ descriptionTh: e.target.value })} placeholder="รายละเอียดสินค้า จุดเด่น การใช้งาน หรือกลุ่มเป้าหมาย" />
            </label>
            <label className="admin-field admin-form-grid__full">
              <span>Product description (English)</span>
              <textarea rows={3} value={editing.descriptionEn || ''} onChange={(e) => patch({ descriptionEn: e.target.value })} placeholder="Shown on the English product detail page" />
            </label>
            <div className="admin-form-grid admin-form-grid--3 admin-form-grid__full admin-form-grid--nested">
              <label className="admin-field">
                <span>MOQ (ขั้นต่ำในการสั่งซื้อ)</span>
                <input value={editing.moq || ''} onChange={(e) => patch({ moq: e.target.value })} placeholder="เช่น 1 × 20-ft container" />
              </label>
              <label className="admin-field">
                <span>ระยะเวลาผลิต (Lead time)</span>
                <input value={editing.leadTime || ''} onChange={(e) => patch({ leadTime: e.target.value })} placeholder="เช่น 25–35 วันหลังยืนยันคำสั่งซื้อ" />
              </label>
              <label className="admin-field">
                <span>แหล่งผลิต (Origin)</span>
                <input value={editing.origin || ''} onChange={(e) => patch({ origin: e.target.value })} placeholder="เช่น จีน / ไทย / ตุรกี" />
              </label>
            </div>
            <label className="admin-field">
              <span>ข้อมูลจำเพาะ (ไทย) — หนึ่งบรรทัดต่อหัวข้อ</span>
              <textarea rows={4} value={editing.specsTh || ''} onChange={(e) => patch({ specsTh: e.target.value })} placeholder={'กำลังไฟ: 7.5 kW\nแรงดันไฟ: 220V / 380V\nรับประกัน: 12 เดือน'} />
            </label>
            <label className="admin-field">
              <span>Specifications (English) — one item per line</span>
              <textarea rows={4} value={editing.specsEn || ''} onChange={(e) => patch({ specsEn: e.target.value })} placeholder={'Power: 7.5 kW\nVoltage: 220V / 380V\nWarranty: 12 months'} />
            </label>
            <p className="admin-help admin-form-grid__full">
              ช่อง MOQ / Lead time / Origin / ข้อมูลจำเพาะ ไม่บังคับ — หากเว้นว่าง หน้ารายละเอียดสินค้าจะแสดงปุ่มให้ผู้ซื้อส่ง RFQ เพื่อสอบถามผู้ผลิตโดยตรง และไม่แสดงตัวเลขที่ไม่ได้ระบุ
            </p>
            <label className="admin-switch admin-form-grid__full">
              <input type="checkbox" checked={editing.featured} onChange={(e) => patch({ featured: e.target.checked })} />
              <span><Star size={15} /> สินค้าแนะนำ — แสดงก่อนในบล็อกหมวดหมู่บนหน้าแรก</span>
            </label>
            <div className="admin-form-actions admin-form-grid__full">
              <button type="button" className="btn btn--ghost" onClick={() => setEditing(null)}>ยกเลิก</button>
              <button type="button" className="btn btn--primary" onClick={save}>
                <Save size={16} /> บันทึกสินค้า
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
