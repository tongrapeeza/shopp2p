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
  buildDefaultMember,
} from './defaultData';
import { hashPassword, randomSalt } from '../lib/hash';
import type {
  ActivityEntry,
  AdminData,
  Category,
  LeadMeta,
  Member,
  MemberRole,
  Product,
  SiteSettings,
  Subcategory,
} from './types';

export const ADMIN_STORAGE_KEY = 'shopp2p_admin_data_v1';
export const AUTH_STORAGE_KEY = 'shopp2p_admin_auth';

const MEMBER_ROLES: MemberRole[] = ['owner', 'admin', 'editor', 'viewer'];
const USERNAME_RE = /^[a-z0-9._@-]{3,40}$/;

export interface MemberInput {
  id?: string;
  name: string;
  username: string;
  email: string;
  role: MemberRole;
  active: boolean;
  password?: string;
}

export interface ActionResult {
  ok: boolean;
  error?: string;
}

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

function normalizeMember(raw: Partial<Member> & { password?: string }, index: number): Member {
  const username = String(raw.username || '').trim().toLowerCase() || `member${index + 1}`;
  const salt = String(raw.salt || randomSalt());
  const passwordHash =
    typeof raw.passwordHash === 'string' && raw.passwordHash
      ? raw.passwordHash
      : hashPassword(salt, String(raw.password || ''));
  const role = MEMBER_ROLES.includes(raw.role as MemberRole) ? (raw.role as MemberRole) : 'editor';
  return {
    id: String(raw.id || `member-${index + 1}-${Date.now().toString(36)}`),
    name: String(raw.name || username).trim() || username,
    username,
    email: String(raw.email || '').trim(),
    role,
    active: raw.active !== false,
    salt,
    passwordHash,
    createdAt: String(raw.createdAt || new Date().toISOString()),
    lastLoginAt: raw.lastLoginAt ? String(raw.lastLoginAt) : undefined,
  };
}

/** Normalizes a member list, migrates old single-passcode data, and guarantees one active owner. */
function normalizeMembers(rawMembers: unknown, legacyPasscode: unknown): Member[] {
  const legacy = typeof legacyPasscode === 'string' && legacyPasscode.trim() ? legacyPasscode.trim() : undefined;
  if (!Array.isArray(rawMembers) || rawMembers.length === 0) {
    return [buildDefaultMember(legacy ? { password: legacy } : undefined)];
  }
  const list = rawMembers
    .filter((m): m is Partial<Member> & { password?: string } => !!m && typeof m === 'object')
    .map((m, i) => normalizeMember(m, i));
  if (list.length === 0) return [buildDefaultMember(legacy ? { password: legacy } : undefined)];

  // Unique ids and usernames.
  const ids = new Set<string>();
  const usernames = new Set<string>();
  for (const m of list) {
    let id = m.id;
    let n = 2;
    while (ids.has(id)) id = `${m.id}-${n++}`;
    m.id = id;
    ids.add(id);

    let username = m.username;
    n = 2;
    while (usernames.has(username)) username = `${m.username}${n++}`;
    m.username = username;
    usernames.add(username);
  }

  // Never leave the console without an active owner.
  if (!list.some((m) => m.role === 'owner' && m.active)) {
    const fallback = list.find((m) => m.active) || list[0];
    fallback.role = 'owner';
    fallback.active = true;
  }
  return list;
}

function sanitizeData(raw: unknown): AdminData | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Partial<AdminData>;
  if (!Array.isArray(obj.categories) || !Array.isArray(obj.products)) return null;
  return {
    version: 2,
    updatedAt: new Date().toISOString(),
    members: normalizeMembers(
      (obj as { members?: unknown }).members,
      (obj as { adminPasscode?: unknown }).adminPasscode,
    ),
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
  members: Member[];
  currentMember: Member | null;
  login: (username: string, password: string) => ActionResult;
  logout: () => void;
  changeOwnPassword: (currentPassword: string, newPassword: string) => ActionResult;
  saveMember: (input: MemberInput) => ActionResult & { member?: Member };
  deleteMember: (id: string) => ActionResult;
  saveCategory: (category: Category) => void;
  deleteCategory: (id: string) => { ok: boolean; reason?: string };
  moveCategory: (id: string, direction: -1 | 1) => void;
  saveProduct: (product: Product) => void;
  deleteProduct: (id: string) => void;
  updateSettings: (patch: Partial<SiteSettings>) => void;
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

  const [currentMemberId, setCurrentMemberId] = useState<string | null>(() => {
    try {
      const raw = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      // Legacy sessions stored "1" for the single-passcode login.
      const member =
        raw === '1'
          ? data.members.find((m) => m.role === 'owner' && m.active)
          : data.members.find((m) => m.id === raw);
      return member && member.active ? member.id : null;
    } catch {
      return null;
    }
  });
  const currentMemberIdRef = useRef(currentMemberId);
  currentMemberIdRef.current = currentMemberId;

  const currentMember = useMemo(
    () => data.members.find((m) => m.id === currentMemberId && m.active) || null,
    [data.members, currentMemberId],
  );

  useEffect(() => {
    try {
      if (currentMemberId) sessionStorage.setItem(AUTH_STORAGE_KEY, currentMemberId);
      else sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore storage failure
    }
  }, [currentMemberId]);

  // If the logged-in member was deleted, deactivated, or replaced by an import/reset, sign them out.
  useEffect(() => {
    if (currentMemberId && !currentMember) setCurrentMemberId(null);
  }, [currentMemberId, currentMember]);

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

  const login = useCallback((usernameRaw: string, password: string): ActionResult => {
    const username = usernameRaw.trim().toLowerCase();
    if (!username || !password) return { ok: false, error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' };
    const current = dataRef.current;
    const member = current.members.find((m) => m.username === username);
    if (!member || member.passwordHash !== hashPassword(member.salt, password)) {
      return { ok: false, error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง กรุณาลองใหม่อีกครั้ง' };
    }
    if (!member.active) {
      return { ok: false, error: 'บัญชีนี้ถูกระงับการใช้งาน — ติดต่อเจ้าของหรือผู้ดูแลระบบ' };
    }
    const now = new Date().toISOString();
    setData((prev) =>
      withActivity(
        { ...prev, members: prev.members.map((m) => (m.id === member.id ? { ...m, lastLoginAt: now } : m)) },
        'เข้าสู่ระบบหลังบ้าน',
        `${member.name} (${member.username})`,
      ),
    );
    setCurrentMemberId(member.id);
    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setCurrentMemberId(null);
  }, []);

  const changeOwnPassword = useCallback((currentPassword: string, newPassword: string): ActionResult => {
    const id = currentMemberIdRef.current;
    const current = dataRef.current;
    const actor = current.members.find((m) => m.id === id && m.active);
    if (!actor) return { ok: false, error: 'กรุณาเข้าสู่ระบบก่อนเปลี่ยนรหัสผ่าน' };
    if (actor.passwordHash !== hashPassword(actor.salt, currentPassword)) {
      return { ok: false, error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' };
    }
    if (newPassword.length < 6) return { ok: false, error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' };
    if (newPassword === currentPassword) return { ok: false, error: 'รหัสผ่านใหม่ต้องไม่ซ้ำกับรหัสผ่านปัจจุบัน' };
    const salt = randomSalt();
    const passwordHash = hashPassword(salt, newPassword);
    setData((prev) =>
      withActivity(
        { ...prev, members: prev.members.map((m) => (m.id === actor.id ? { ...m, salt, passwordHash } : m)) },
        'เปลี่ยนรหัสผ่านของตัวเอง',
        `${actor.name} (${actor.username})`,
      ),
    );
    return { ok: true };
  }, []);

  const saveMember = useCallback((input: MemberInput): ActionResult & { member?: Member } => {
    const current = dataRef.current;
    const actor = current.members.find((m) => m.id === currentMemberIdRef.current && m.active);
    if (!actor || (actor.role !== 'owner' && actor.role !== 'admin')) {
      return { ok: false, error: 'ไม่มีสิทธิ์จัดการสมาชิก' };
    }

    const name = input.name.trim();
    const username = input.username.trim().toLowerCase();
    const email = input.email.trim();
    const password = input.password ?? '';
    if (!name) return { ok: false, error: 'กรุณากรอกชื่อที่แสดง' };
    if (!USERNAME_RE.test(username)) {
      return { ok: false, error: 'ชื่อผู้ใช้ต้องเป็น a-z, 0-9, จุด (.), ขีดกลาง (-), ขีดล่าง (_) หรือ @ ยาว 3–40 ตัว' };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'รูปแบบอีเมลไม่ถูกต้อง' };
    if (!MEMBER_ROLES.includes(input.role)) return { ok: false, error: 'บทบาทไม่ถูกต้อง' };
    if (current.members.some((m) => m.username === username && m.id !== input.id)) {
      return { ok: false, error: `ชื่อผู้ใช้ “${username}” ถูกใช้งานแล้ว` };
    }

    const existing = input.id ? current.members.find((m) => m.id === input.id) : undefined;
    if (input.id && !existing) return { ok: false, error: 'ไม่พบสมาชิกที่ต้องการแก้ไข' };

    if (!existing && password.length < 6) return { ok: false, error: 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร' };
    if (existing && password && password.length < 6) return { ok: false, error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' };

    if (existing) {
      if (existing.role === 'owner' && actor.role !== 'owner' && existing.id !== actor.id) {
        return { ok: false, error: 'เฉพาะเจ้าของ (Owner) เท่านั้นที่แก้ไขบัญชีเจ้าของได้' };
      }
      if (existing.id === actor.id) {
        if (input.role !== existing.role) return { ok: false, error: 'ไม่สามารถเปลี่ยนบทบาทของบัญชีตัวเองได้' };
        if (!input.active) return { ok: false, error: 'ไม่สามารถระงับบัญชีของตัวเองได้' };
      }
      if (input.role === 'owner' && actor.role !== 'owner') {
        return { ok: false, error: 'เฉพาะเจ้าของ (Owner) เท่านั้นที่กำหนดบทบาทเจ้าของได้' };
      }
    } else if (input.role === 'owner' && actor.role !== 'owner') {
      return { ok: false, error: 'เฉพาะเจ้าของ (Owner) เท่านั้นที่สร้างบัญชีเจ้าของได้' };
    }

    const nextMember: Member = existing
      ? {
          ...existing,
          name,
          username,
          email,
          role: input.role,
          active: input.active,
          ...(password ? { salt: randomSalt() } : {}),
        }
      : {
          id: `member-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          username,
          email,
          role: input.role,
          active: input.active,
          salt: randomSalt(),
          passwordHash: '',
          createdAt: new Date().toISOString(),
        };
    if (password) nextMember.passwordHash = hashPassword(nextMember.salt, password);

    const members = existing
      ? current.members.map((m) => (m.id === nextMember.id ? nextMember : m))
      : [...current.members, nextMember];
    if (!members.some((m) => m.role === 'owner' && m.active)) {
      return { ok: false, error: 'ต้องมีบัญชีเจ้าของ (Owner) ที่ใช้งานได้อย่างน้อย 1 บัญชี' };
    }

    setData((prev) =>
      withActivity(
        { ...prev, members },
        existing ? 'แก้ไขสมาชิก' : 'เพิ่มสมาชิก',
        `${nextMember.name} (${nextMember.username}) · ${nextMember.role}${nextMember.active ? '' : ' · ระงับ'}`,
      ),
    );
    return { ok: true, member: nextMember };
  }, []);

  const deleteMember = useCallback((id: string): ActionResult => {
    const current = dataRef.current;
    const actor = current.members.find((m) => m.id === currentMemberIdRef.current && m.active);
    if (!actor || (actor.role !== 'owner' && actor.role !== 'admin')) {
      return { ok: false, error: 'ไม่มีสิทธิ์จัดการสมาชิก' };
    }
    const target = current.members.find((m) => m.id === id);
    if (!target) return { ok: false, error: 'ไม่พบสมาชิก' };
    if (target.id === actor.id) return { ok: false, error: 'ไม่สามารถลบบัญชีของตัวเองได้' };
    if (target.role === 'owner' && actor.role !== 'owner') {
      return { ok: false, error: 'เฉพาะเจ้าของ (Owner) เท่านั้นที่ลบบัญชีเจ้าของได้' };
    }
    const members = current.members.filter((m) => m.id !== id);
    if (!members.some((m) => m.role === 'owner' && m.active)) {
      return { ok: false, error: 'ต้องมีบัญชีเจ้าของ (Owner) ที่ใช้งานได้อย่างน้อย 1 บัญชี' };
    }
    setData((prev) =>
      withActivity({ ...prev, members }, 'ลบสมาชิก', `${target.name} (${target.username})`),
    );
    return { ok: true };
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
      // Keep member accounts and passwords so the owner is not locked out after a reset.
      return withActivity({ ...fresh, members: prev.members }, 'รีเซ็ตข้อมูล', 'คืนค่าหมวดหมู่ สินค้า และการตั้งค่าเป็นค่าเริ่มต้น (บัญชีสมาชิกยังคงอยู่)');
    });
  }, []);

  const importData = useCallback((raw: unknown): { ok: boolean; error?: string } => {
    const parsed = sanitizeData(raw);
    if (!parsed) return { ok: false, error: 'ไฟล์ไม่ถูกต้อง: ต้องมี categories และ products เป็นรายการ' };
    setData((prev) =>
      withActivity(
        { ...parsed, members: parsed.members.length ? parsed.members : prev.members },
        'นำเข้าข้อมูล',
        `${parsed.categories.length} หมวดหมู่ · ${parsed.products.length} สินค้า · ${parsed.members.length} สมาชิก`,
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
      members: data.members,
      currentMember,
      login,
      logout,
      changeOwnPassword,
      saveMember,
      deleteMember,
      saveCategory,
      deleteCategory,
      moveCategory,
      saveProduct,
      deleteProduct,
      updateSettings,
      updateLeadMeta,
      resetData,
      importData,
      logActivity,
    }),
    [
      data,
      currentMember,
      login,
      logout,
      changeOwnPassword,
      saveMember,
      deleteMember,
      saveCategory,
      deleteCategory,
      moveCategory,
      saveProduct,
      deleteProduct,
      updateSettings,
      updateLeadMeta,
      resetData,
      importData,
      logActivity,
    ],
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData() {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used inside AdminDataProvider');
  return ctx;
}
