import type { FontSize } from '../fontSize';

export interface Subcategory {
  id: string;
  nameTh: string;
  nameEn: string;
  icon: string;
}

export interface Category {
  id: string;
  nameTh: string;
  nameEn: string;
  descriptionTh: string;
  descriptionEn: string;
  icon: string;
  tone: string;
  showInNav: boolean;
  featuredHome: boolean;
  subcategories: Subcategory[];
}

export interface Product {
  id: string;
  nameTh: string;
  nameEn: string;
  categoryId: string;
  subcategoryId: string;
  image: string;
  icon: string;
  featured: boolean;
  descriptionTh?: string;
  descriptionEn?: string;
  /** Sourcing facts shown on the public product detail page (all optional). */
  moq?: string;
  leadTime?: string;
  origin?: string;
  /** One specification per line, e.g. "Power: 7.5 kW" or "กำลังไฟ: 7.5 kW". */
  specsTh?: string;
  specsEn?: string;
}

export type LeadPipelineStatus = 'new' | 'contacted' | 'quoted' | 'negotiating' | 'won' | 'lost';

export interface LeadMeta {
  status: LeadPipelineStatus;
  notes: string;
  hidden: boolean;
  updatedAt?: string;
}

export interface SiteSettings {
  defaultLanguage: 'auto' | 'th' | 'en';
  defaultFontSize: FontSize;
  homeFeaturedLimit: number;
  showLiveStrip: boolean;
  showTradeShows: boolean;
  showSecuredBanner: boolean;
  showSolutions: boolean;
  showHotItems: boolean;
  announcementTh: string;
  announcementEn: string;
}

export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';

export interface Member {
  id: string;
  name: string;
  username: string;
  email: string;
  role: MemberRole;
  active: boolean;
  /** Per-member random salt; the plain password is never stored. */
  salt: string;
  passwordHash: string;
  createdAt: string;
  lastLoginAt?: string;
}

export const MEMBER_ROLE_OPTIONS: { value: MemberRole; labelTh: string; descTh: string }[] = [
  {
    value: 'owner',
    labelTh: 'เจ้าของ (Owner)',
    descTh: 'สิทธิ์สูงสุด จัดการได้ทุกเมนู รวมถึงบัญชีเจ้าของคนอื่นและบทบาทสมาชิก',
  },
  {
    value: 'admin',
    labelTh: 'ผู้ดูแล (Admin)',
    descTh: 'จัดการได้ทุกเมนู รวมถึงสมาชิก ยกเว้นแก้ไข/ลบ บัญชีเจ้าของ',
  },
  {
    value: 'editor',
    labelTh: 'ผู้แก้ไขเนื้อหา (Editor)',
    descTh: 'จัดการหมวดหมู่ หมวดย่อย สินค้า และประกาศซื้อ/Pipeline ได้ ไม่เห็นเมนูตั้งค่า สมาชิก และสำรองข้อมูล',
  },
  {
    value: 'viewer',
    labelTh: 'ผู้ชม (Viewer)',
    descTh: 'ดูแดชบอร์ดสรุปได้อย่างเดียว ไม่สามารถแก้ไขข้อมูลใด ๆ',
  },
];

/** Tabs each role can open in the admin console. */
export const ROLE_TABS: Record<MemberRole, string[]> = {
  owner: ['dashboard', 'categories', 'products', 'leads', 'settings', 'members', 'data'],
  admin: ['dashboard', 'categories', 'products', 'leads', 'settings', 'members', 'data'],
  editor: ['dashboard', 'categories', 'products', 'leads'],
  viewer: ['dashboard'],
};

export type ActivityEntry = {
  id: string;
  at: string;
  action: string;
  detail: string;
};

export interface AdminData {
  version: number;
  updatedAt: string;
  /** @deprecated Legacy single-passcode field kept only for importing old backups. */
  adminPasscode?: string;
  members: Member[];
  categories: Category[];
  products: Product[];
  settings: SiteSettings;
  leadMeta: Record<string, LeadMeta>;
  activity: ActivityEntry[];
}

export const LEAD_STATUS_OPTIONS: { value: LeadPipelineStatus; labelTh: string; labelEn: string }[] = [
  { value: 'new', labelTh: 'ใหม่', labelEn: 'New' },
  { value: 'contacted', labelTh: 'ติดต่อแล้ว', labelEn: 'Contacted' },
  { value: 'quoted', labelTh: 'เสนอราคาแล้ว', labelEn: 'Quoted' },
  { value: 'negotiating', labelTh: 'กำลังเจรจา', labelEn: 'Negotiating' },
  { value: 'won', labelTh: 'ปิดการขายได้', labelEn: 'Won' },
  { value: 'lost', labelTh: 'ไม่ได้ผล', labelEn: 'Lost' },
];
