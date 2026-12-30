import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FolderPlus,
  FolderTree,
  Home,
  Layers,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useApp } from '../AppContext';
import { useAdminData } from './AdminDataContext';
import { ICON_OPTIONS, TONE_OPTIONS, getIcon } from './iconMap';
import type { Category, Subcategory } from './types';

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

function blankCategory(): Category {
  return {
    id: `cat-${Date.now().toString(36)}`,
    nameTh: '',
    nameEn: '',
    descriptionTh: '',
    descriptionEn: '',
    icon: 'Boxes',
    tone: 'lavender',
    showInNav: true,
    featuredHome: false,
    subcategories: [],
  };
}

function blankSub(): Subcategory {
  return { id: `sub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`, nameTh: '', nameEn: '', icon: 'Boxes' };
}

export default function CategoryManager() {
  const { categories, products, saveCategory, deleteCategory, moveCategory } = useAdminData();
  const { showToast } = useApp();
  const [draft, setDraft] = useState<Category>(() => clone(categories[0] || blankCategory()));
  const [isNew, setIsNew] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [query, setQuery] = useState('');

  const productCounts = useMemo(() => {
    const map: Record<string, number> = {};
    products.forEach((p) => {
      map[p.categoryId] = (map[p.categoryId] || 0) + 1;
    });
    return map;
  }, [products]);

  const filtered = categories.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${c.nameTh} ${c.nameEn} ${c.subcategories.map((s) => `${s.nameTh} ${s.nameEn}`).join(' ')}`.toLowerCase().includes(q);
  });

  const selectCategory = (cat: Category) => {
    if (dirty && !window.confirm('มีการแก้ไขที่ยังไม่บันทึก ต้องการละทิ้งการแก้ไขหรือไม่?')) return;
    setDraft(clone(cat));
    setIsNew(false);
    setDirty(false);
  };

  const startNew = () => {
    if (dirty && !window.confirm('มีการแก้ไขที่ยังไม่บันทึก ต้องการเริ่มหมวดหมู่ใหม่หรือไม่?')) return;
    setDraft(blankCategory());
    setIsNew(true);
    setDirty(false);
  };

  const patch = (p: Partial<Category>) => {
    setDraft((d) => ({ ...d, ...p }));
    setDirty(true);
  };

  const patchSub = (id: string, p: Partial<Subcategory>) => {
    setDraft((d) => ({ ...d, subcategories: d.subcategories.map((s) => (s.id === id ? { ...s, ...p } : s)) }));
    setDirty(true);
  };

  const addSub = () => {
    setDraft((d) => ({ ...d, subcategories: [...d.subcategories, blankSub()] }));
    setDirty(true);
  };

  const removeSub = (id: string) => {
    if (!window.confirm('ลบหมวดย่อยนี้ใช่หรือไม่? สินค้าในหมวดย่อยนี้จะถูกย้ายไปหมวดย่อยแรกที่เหลือ')) return;
    setDraft((d) => ({ ...d, subcategories: d.subcategories.filter((s) => s.id !== id) }));
    setDirty(true);
  };

  const moveSub = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= draft.subcategories.length) return;
    const next = [...draft.subcategories];
    [next[index], next[target]] = [next[target], next[index]];
    setDraft((d) => ({ ...d, subcategories: next }));
    setDirty(true);
  };

  const save = () => {
    if (!draft.nameTh.trim() && !draft.nameEn.trim()) {
      showToast('กรุณากรอกชื่อหมวดหมู่ภาษไทยหรืออังกฤษอย่างน้อยหนึ่งภาษา');
      return;
    }
    const cleaned: Category = {
      ...draft,
      nameTh: draft.nameTh.trim() || draft.nameEn.trim(),
      nameEn: draft.nameEn.trim() || draft.nameTh.trim(),
      subcategories: draft.subcategories
        .filter((s) => s.nameTh.trim() || s.nameEn.trim())
        .map((s) => ({ ...s, nameTh: s.nameTh.trim() || s.nameEn.trim(), nameEn: s.nameEn.trim() || s.nameTh.trim() })),
    };
    saveCategory(cleaned);
    setDraft(clone(cleaned));
    setIsNew(false);
    setDirty(false);
    showToast(isNew ? 'เพิ่มหมวดหมู่ใหม่แล้ว' : 'บันทึกการแก้ไขหมวดหมู่แล้ว');
  };

  const removeCategory = (cat: Category) => {
    if (!window.confirm(`ลบหมวดหมู่ “${cat.nameTh}” ใช่หรือไม่?`)) return;
    const result = deleteCategory(cat.id);
    if (!result.ok) {
      showToast(result.reason || 'ไม่สามารถลบหมวดหมู่ได้');
      return;
    }
    showToast('ลบหมวดหมู่แล้ว');
    if (draft.id === cat.id) {
      const remaining = categories.filter((c) => c.id !== cat.id);
      if (remaining[0]) {
        setDraft(clone(remaining[0]));
        setIsNew(false);
        setDirty(false);
      }
    }
  };

  const DraftIcon = getIcon(draft.icon);

  return (
    <div className="admin-split">
      <section className="admin-card admin-cat-list">
        <div className="admin-card__head">
          <div>
            <h2><FolderTree size={18} /> หมวดหมู่ทั้งหมด <span className="admin-count">{categories.length}</span></h2>
            <p>เลือกหมวดทางซ้ายเพื่อแก้ไข หรือเพิ่มหมวดใหม่</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={startNew}>
            <FolderPlus size={15} /> เพิ่มหมวดหมู่หลัก
          </button>
        </div>
        <div className="admin-search">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อหมวดหมู่หรือหมวดย่อย…"
            aria-label="ค้นหาหมวดหมู่"
          />
        </div>
        <div className="admin-cat-rows">
          {filtered.map((cat) => {
            const Icon = getIcon(cat.icon);
            const originalIndex = categories.findIndex((c) => c.id === cat.id);
            const active = !isNew && draft.id === cat.id;
            return (
              <div key={cat.id} className={`admin-cat-row ${active ? 'is-active' : ''}`}>
                <button type="button" className="admin-cat-row__main" onClick={() => selectCategory(cat)}>
                  <span className={`admin-cat-row__icon tone-${cat.tone}`}>
                    <Icon size={18} />
                  </span>
                  <span className="admin-cat-row__text">
                    <strong>{cat.nameTh}</strong>
                    <small>{cat.nameEn}</small>
                    <span className="admin-cat-row__meta">
                      <em><Layers size={12} /> {cat.subcategories.length} หมวดย่อย</em>
                      <em>{productCounts[cat.id] || 0} สินค้า</em>
                      {cat.featuredHome && <em className="is-featured"><Home size={12} /> หน้าแรก</em>}
                      {!cat.showInNav && <em className="is-off"><EyeOff size={12} /> ซ่อนเมนู</em>}
                    </span>
                  </span>
                </button>
                <div className="admin-cat-row__tools">
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    title="เลื่อนขึ้น"
                    disabled={originalIndex <= 0}
                    onClick={() => moveCategory(cat.id, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm"
                    title="เลื่อนลง"
                    disabled={originalIndex >= categories.length - 1}
                    onClick={() => moveCategory(cat.id, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--sm admin-icon-danger"
                    title="ลบหมวดหมู่"
                    onClick={() => removeCategory(cat)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="admin-empty">
              <FolderTree size={26} />
              <p>ไม่พบหมวดหมู่ที่ค้นหา</p>
            </div>
          )}
        </div>
      </section>

      <section className="admin-card admin-cat-editor">
        <div className="admin-card__head">
          <div>
            <h2>
              {isNew ? 'เพิ่มหมวดหมู่หลักใหม่' : 'แก้ไขหมวดหมู่'}{' '}
              {dirty && <span className="admin-unsaved">ยังไม่บันทึก</span>}
            </h2>
            <p>ชื่อไทย/อังกฤษ ใช้แสดงตามภาษาที่ผู้เยี่ยมชมเลือก</p>
          </div>
          <button type="button" className="btn btn--primary btn--sm" onClick={save} disabled={!dirty && !isNew}>
            <Save size={15} /> บันทึกหมวดหมู่
          </button>
        </div>

        <div className="admin-form-grid">
          <label className="admin-field">
            <span>ชื่อหมวดหมู่ (ไทย) *</span>
            <input value={draft.nameTh} onChange={(e) => patch({ nameTh: e.target.value })} placeholder="เช่น เครื่องจักรอุตสาหกรรม" />
          </label>
          <label className="admin-field">
            <span>ชื่อหมวดหมู่ (English) *</span>
            <input value={draft.nameEn} onChange={(e) => patch({ nameEn: e.target.value })} placeholder="e.g. Industrial Machinery" />
          </label>
          <label className="admin-field admin-form-grid__full">
            <span>คำอธิบาย (ไทย)</span>
            <textarea rows={2} value={draft.descriptionTh} onChange={(e) => patch({ descriptionTh: e.target.value })} placeholder="คำอธิบายสั้น ๆ สำหรับหน้าแรกและหน้าหมวดหมู่" />
          </label>
          <label className="admin-field admin-form-grid__full">
            <span>Description (English)</span>
            <textarea rows={2} value={draft.descriptionEn} onChange={(e) => patch({ descriptionEn: e.target.value })} placeholder="Short description for the home and category pages" />
          </label>
          <label className="admin-field">
            <span>ไอคอนประจำหมวด</span>
            <div className="admin-icon-picker">
              <span className={`admin-icon-preview tone-${draft.tone}`}><DraftIcon size={20} /></span>
              <select value={draft.icon} onChange={(e) => patch({ icon: e.target.value })}>
                {ICON_OPTIONS.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
          </label>
          <label className="admin-field">
            <span>โทนสี</span>
            <select value={draft.tone} onChange={(e) => patch({ tone: e.target.value })}>
              {TONE_OPTIONS.map((t) => (
                <option key={t.id} value={t.id}>{t.labelTh}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="admin-switches">
          <label className="admin-switch">
            <input type="checkbox" checked={draft.showInNav} onChange={(e) => patch({ showInNav: e.target.checked })} />
            <span><Eye size={15} /> แสดงในเมนูหมวดหมู่ของหน้าเว็บ</span>
          </label>
          <label className="admin-switch">
            <input type="checkbox" checked={draft.featuredHome} onChange={(e) => patch({ featuredHome: e.target.checked })} />
            <span><Home size={15} /> ใช้เป็นหมวดแนะนำ (บล็อกสินค้า) บนหน้าแรก</span>
          </label>
        </div>
        <p className="admin-help">
          หน้าแรกจะแสดงบล็อกของหมวดที่ติ๊ก “หมวดแนะนำ” ตามลำดับในรายการ (จำนวนบล็อกสูงสุดกำหนดได้ที่เมนูตั้งค่าเว็บไซต์)
          สินค้าที่ติ๊ก “สินค้าแนะนำ” จะถูกเลือกมาแสดงก่อน
        </p>

        <div className="admin-subhead">
          <div>
            <h3><Layers size={17} /> หมวดย่อยในหมวดนี้ <span className="admin-count">{draft.subcategories.length}</span></h3>
            <p>เพิ่มได้ไม่จำกัด — ใช้สำหรับกรองในหน้าเว็บ หน้าหมวดหมู่ และแบบฟอร์มสินค้า</p>
          </div>
          <button type="button" className="btn btn--ghost btn--sm" onClick={addSub}>
            <Plus size={15} /> เพิ่มหมวดย่อย
          </button>
        </div>

        <div className="admin-sub-list">
          {draft.subcategories.length === 0 && (
            <div className="admin-empty admin-empty--sm">
              <Layers size={24} />
              <p>ยังไม่มีหมวดย่อย — กด “เพิ่มหมวดย่อย” เพื่อเริ่มแบ่งประเภทย่อย</p>
            </div>
          )}
          {draft.subcategories.map((sub, i) => {
            const SubIcon = getIcon(sub.icon);
            return (
              <div key={sub.id} className="admin-sub-row">
                <span className="admin-sub-row__index">{i + 1}</span>
                <span className="admin-sub-row__icon"><SubIcon size={17} /></span>
                <input
                  value={sub.nameTh}
                  onChange={(e) => patchSub(sub.id, { nameTh: e.target.value })}
                  placeholder="ชื่อหมวดย่อย (ไทย)"
                  aria-label={`ชื่อหมวดย่อยไทย ${i + 1}`}
                />
                <input
                  value={sub.nameEn}
                  onChange={(e) => patchSub(sub.id, { nameEn: e.target.value })}
                  placeholder="Subcategory (English)"
                  aria-label={`Subcategory English ${i + 1}`}
                />
                <select value={sub.icon} onChange={(e) => patchSub(sub.id, { icon: e.target.value })} aria-label={`ไอคอนหมวดย่อย ${i + 1}`}>
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
                <div className="admin-sub-row__tools">
                  <button type="button" className="icon-btn icon-btn--sm" title="เลื่อนขึ้น" disabled={i === 0} onClick={() => moveSub(i, -1)}>
                    <ArrowUp size={14} />
                  </button>
                  <button type="button" className="icon-btn icon-btn--sm" title="เลื่อนลง" disabled={i === draft.subcategories.length - 1} onClick={() => moveSub(i, 1)}>
                    <ArrowDown size={14} />
                  </button>
                  <button type="button" className="icon-btn icon-btn--sm admin-icon-danger" title="ลบหมวดย่อย" onClick={() => removeSub(sub.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {!isNew && (
          <div className="admin-editor-foot">
            <span>
              {dirty ? <AlertTriangle size={15} /> : <Check size={15} />}
              {dirty ? 'มีการเปลี่ยนแปลงที่ยังไม่บันทึก — กด “บันทึกหมวดหมู่”' : 'ข้อมูลตรงกับที่บันทึกไว้'}
            </span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={startNew}>
              <FolderPlus size={15} /> สร้างหมวดใหม่อีกหมวด
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
