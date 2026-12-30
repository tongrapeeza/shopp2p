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

export interface ActivityEntry {
  id: string;
  at: string;
  action: string;
  detail: string;
}

export interface AdminData {
  version: number;
  updatedAt: string;
  adminPasscode: string;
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
