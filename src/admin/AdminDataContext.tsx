import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_SETTINGS,
  buildDefaultAdminData,
  buildDefaultLeadMeta,
} from './defaultData';
import type {
  ActivityEntry,
  AdminData,
  Category,
  LeadMeta,
  Product,
  SiteSettings,
  Subcategory,
} from './types';

export const ADMIN_STORAGE_KEY = 'shopp2p_admin_data_v1';

function normalizeCategory(raw: Partial<Category>, index: number): Category {
  const id = String(raw.id || `category-${index + 1}`);
  return {
    id,
    nameTh: String(raw.nameTh || raw.nameEn || id),
    nameEn: String(raw.nameEn || raw.nameTh || id),
    descriptionTh: String(raw.descriptionTh || ''),
    descriptionEn: String(raw.descriptionEn || ''),
    icon: String(raw.icon || 'Boxes'),
    tone: String(raw.tone || 'lavender'),
    showInNav: raw.showInNav !== false,
    featuredHome: raw.featuredHome === true,
    subcategories: Array.isArray(raw.subcategories)
      ? raw.subcategories.map((s: Partial<Subcategory>, i: number) => ({
          id: String(s.id || `sub-${i + 1}`),
          nameTh: String(s.nameTh || s.nameEn || `หมวดย่อย ${i + 1}`),
          nameEn: String(s.nameEn || s.nameTh || `Subcategory ${i + 1}`),
          icon: String(s.icon || 'Boxes'),
        }))
      : [],
  };
}

function normalizeProduct(raw: Partial<Product>, index: number): Product {
  return {
    id: String(raw.id || `product-${index + 1}`),
    nameTh: String(raw.nameTh || raw.nameEn || 'สินค้า'),
    nameEn: String(raw.nameEn || raw.nameTh || 'Product'),
    categoryId: String(raw.categoryId || ''),
    subcategoryId: String(raw.subcategoryId || ''),
    image: String(raw.image || ''),
    icon: String(raw.icon || 'Boxes'),
    featured: raw.featured === true,
    descriptionTh: String(raw.descriptionTh || ''),
    descriptionEn: String(raw.descriptionEn || ''),
    moq: String(raw.moq || ''),
    leadTime: String(raw.leadTime || ''),
    origin: String(raw.origin || ''),
    specsTh: String(raw.specsTh || ''),
    specsEn: String(raw.specsEn || ''),
  };
}

function normalizeLeadMeta(raw: Partial<Record<string, LeadMeta>> | undefined): Record<string, LeadMeta> {
  const base = buildDefaultLeadMeta();
  if (!raw || typeof raw !== 'object') return base;
  for (const id of Object.keys(base)) {
    const item = raw[id];
    if (item && typeof item === 'object') {
      base[id] = {
        status: item.status || 'new',
        notes: String(item.notes || ''),
        hidden: item.hidden === true,
        updatedAt: item.updatedAt,
      };
    }
  }
  return base;
}

function sanitizeData(raw: unknown): AdminData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<AdminData>;
  if (!Array.isArray(obj.categories) || !Array.isArray(obj.products)) return null;
  const base = buildDefaultAdminData();
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    adminPasscode:
      typeof obj.adminPasscode === 'string' && obj.adminPasscode.length >= 4 ? obj.adminPasscode : base.adminPasscode,
    categories: obj.categories.map((c, i) => normalizeCategory(c, i)),
    products: obj.products.map((p, i) => normalizeProduct(p, i)),
    settings: { ...DEFAULT_SETTINGS, ...(obj.settings || {}) },
    leadMeta: normalizeLeadMeta(obj.leadMeta),
    activity: Array.isArray(obj.activity)
      ? obj.activity
          .filter((a): a is ActivityEntry => !!a && typeof a === 'object')
          .slice(0, 60)
      : [],
  };
}

function loadInitialData(): AdminData {
  try {
    const raw = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (raw) {
      const parsed = sanitizeData(JSON.parse(raw));
      if (parsed) return parsed;
    }
  } catch {
    // fall back to defaults
  }
  return buildDefaultAdminData();
}

function entry(action: string, detail: string): ActivityEntry {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    action,
    detail,
  };
}

function withActivity(data: AdminData, action: string, detail: string): AdminData {
  return {
    ...data,
    updatedAt: new Date().toISOString(),
    activity: [entry(action, detail), ...data.activity].slice(0, 60),
  };
}

interface AdminDataContextValue {
  data: AdminData;
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
  leadMeta: Record<string, LeadMeta>;
  activity: ActivityEntry[];
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => { ok: boolean; reason?: string };
  moveCategory: (id: string, direction: -1 | 1) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateSettings: (patch: Partial<SiteSettings>) => void;
  setPasscode: (passcode: string) => void;
  updateLeadMeta: (id: string, patch: Partial<LeadMeta>) => void;
  resetData: () => void;
  importData: (raw: unknown) => { ok: boolean; error?: string };
  logActivity: (action: string, detail: string) => void;
}

const AdminDataContext = createContext<AdminDataContextValue | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AdminData>(() => loadInitialData());
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage can be full or blocked; the app still works in memory for this session.
    }
  }, [data]);

  // Keep tabs in sync when another tab edits admin data.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== ADMIN_STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = sanitizeData(JSON.parse(e.newValue));
        if (parsed) setData(parsed);
      } catch {
        // ignore invalid external value
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const saveCategory = useCallback((category: Category) => {
    setData((prev) => {
      const exists = prev.categories.some((c) => c.id === category.id);
      const cleaned: Category = {
        ...category,
        nameTh: category.nameTh.trim() || category.nameEn.trim(),
        nameEn: category.nameEn.trim() || category.nameTh.trim(),
        subcategories: category.subcategories
          .map((s) => ({ ...s, nameTh: s.nameTh.trim() || s.nameEn.trim(), nameEn: s.nameEn.trim() || s.nameTh.trim() }))
          .filter((s) => s.nameTh || s.nameEn),
      };
      const categories = exists
        ? prev.categories.map((c) => (c.id === cleaned.id ? cleaned : c))
        : [...prev.categories, cleaned];

      // If a subcategory was removed, move affected products to the first remaining subcategory.
      const validSubs = new Set(cleaned.subcategories.map((s) => s.id));
      const fallbackSub = cleaned.subcategories[0]?.id || '';
      const products = prev.products.map((p) =>
        p.categoryId === cleaned.id && !validSubs.has(p.subcategoryId) ? { ...p, subcategoryId: fallbackSub } : p,
      );

      return withActivity(
        { ...prev, categories, products },
        exists ? 'แก้ไขหมวดหมู่' : 'เพิ่มหมวดหมู่',
        `${cleaned.nameTh} (${cleaned.subcategories.length} หมวดย่อย)`,
      );
    });
  }, []);

  const deleteCategory = useCallback((id: string): { ok: boolean; reason?: string } => {
    const current = dataRef.current;
    const cat = current.categories.find((c) => c.id === id);
    if (!cat) return { ok: false, reason: 'ไม่พบหมวดหมู่' };
    if (current.categories.length <= 1) return { ok: false, reason: 'ต้องมีหมวดหมู่หลักอย่างน้อย 1 หมวด' };
    const used = current.products.filter((p) => p.categoryId === id).length;
    if (used > 0) {
      return { ok: false, reason: `ยังมีสินค้าอยู่ในหมวดนี้ ${used} รายการ — กรุณาย้ายสินค้าหรือลบสินค้าก่อน` };
    }
    setData((prev) =>
      withActivity(
        { ...prev, categories: prev.categories.filter((c) => c.id !== id) },
        'ลบหมวดหมู่',
        cat.nameTh,
      ),
    );
    return { ok: true };
  }, []);

  const moveCategory = useCallback((id: string, direction: -1 | 1) => {
    setData((prev) => {
      const idx = prev.categories.findIndex((c) => c.id === id);
      const target = idx + direction;
      if (idx < 0 || target < 0 || target >= prev.categories.length) return prev;
      const categories = [...prev.categories];
      [categories[idx], categories[target]] = [categories[target], categories[idx]];
      return withActivity({ ...prev, categories }, 'จัดลำดับหมวดหมู่', categories[target < idx ? idx : target].nameTh);
    });
  }, []);

  const saveProduct = useCallback((product: Product) => {
    setData((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const cleaned: Product = { ...product, nameTh: product.nameTh.trim(), nameEn: product.nameEn.trim() };
      const products = exists ? prev.products.map((p) => (p.id === cleaned.id ? cleaned : p)) : [...prev.products, cleaned];
      return withActivity(
        { ...prev, products },
        exists ? 'แก้ไขสินค้า' : 'เพิ่มสินค้า',
        `${cleaned.nameTh} · ${cleaned.nameEn}`,
      );
    });
  }, []);

  const deleteProduct = useCallback((id: string) => {
    setData((prev) => {
      const prod = prev.products.find((p) => p.id === id);
      if (!prod) return prev;
      return withActivity(
        { ...prev, products: prev.products.filter((p) => p.id !== id) },
        'ลบสินค้า',
        `${prod.nameTh} · ${prod.nameEn}`,
      );
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<SiteSettings>) => {
    setData((prev) =>
      withActivity({ ...prev, settings: { ...prev.settings, ...patch } }, 'อัปเดตการตั้งค่าเว็บไซต์', 'บันทึกการตั้งค่าหน้าเว็บ'),
    );
  }, []);

  const setPasscode = useCallback((passcode: string) => {
    setData((prev) => withActivity({ ...prev, adminPasscode: passcode }, 'เปลี่ยนรหัสผ่านผู้ดูแล', 'อัปเดตรหัสเข้าใช้งานหลังบ้าน'));
  }, []);

  const updateLeadMeta = useCallback((id: string, patch: Partial<LeadMeta>) => {
    setData((prev) => {
      const nextMeta: LeadMeta = {
        ...(prev.leadMeta[id] || { status: 'new', notes: '', hidden: false }),
        ...patch,
        updatedAt: new Date().toISOString(),
      };
      return withActivity(
        { ...prev, leadMeta: { ...prev.leadMeta, [id]: nextMeta } },
        'อัปเดตสถานะประกาศซื้อ',
        `${id} → ${nextMeta.status}${nextMeta.hidden ? ' (ซ่อนจากหน้าเว็บ)' : ''}`,
      );
    });
  }, []);

  const resetData = useCallback(() => {
    setData((prev) => {
      const fresh = buildDefaultAdminData();
      return withActivity({ ...fresh, adminPasscode: prev.adminPasscode }, 'รีเซ็ตข้อมูล', 'คืนค่าหมวดหมู่ สินค้า และการตั้งค่าเป็นค่าเริ่มต้น');
    });
  }, []);

  const importData = useCallback((raw: unknown): { ok: boolean; error?: string } => {
    const parsed = sanitizeData(raw);
    if (!parsed) return { ok: false, error: 'ไฟล์ไม่ถูกต้อง: ต้องมี categories และ products เป็นรายการ' };
    setData((prev) =>
      withActivity(
        { ...parsed, adminPasscode: parsed.adminPasscode || prev.adminPasscode },
        'นำเข้าข้อมูล',
        `${parsed.categories.length} หมวดหมู่ · ${parsed.products.length} สินค้า`,
      ),
    );
    return { ok: true };
  }, []);

  const logActivity = useCallback((action: string, detail: string) => {
    setData((prev) => withActivity(prev, action, detail));
  }, []);

  const value = useMemo<AdminDataContextValue>(
    () => ({
      data,
      categories: data.categories,
      products: data.products,
      settings: data.settings,
      leadMeta: data.leadMeta,
      activity: data.activity,
      saveCategory,
      deleteCategory,
      moveCategory,
      saveProduct,
      deleteProduct,
      updateSettings,
      setPasscode,
      updateLeadMeta,
      resetData,
      importData,
      logActivity,
    }),
    [data, saveCategory, deleteCategory, moveCategory, saveProduct, deleteProduct, updateSettings, setPasscode, updateLeadMeta, resetData, importData, logActivity],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used inside AdminDataProvider');
  return ctx;
}
