export type StudioId = 'burger' | 'feast' | 'apparel' | 'pizza' | 'icecream';

export type FulfillmentType = 'delivery' | 'pickup' | 'dine-in';

export interface CartItem {
  id: string;
  studio: StudioId;
  title: string;
  summary: string;
  unitPrice: number; // Exact IQD integer
  qty: number;
  accentColor: string;
  badgeText?: string;
}

export interface OrderRecord {
  orderNumber: number;
  items: CartItem[];
  total: number;
  fulfillment: FulfillmentType;
  customerName: string;
  customerPhone: string;
  note: string;
  status: 'sent' | 'preparing' | 'ready';
  createdAt: string;
}

export interface FlyPayload {
  id: number;
  fromX: number;
  fromY: number;
  color: string;
  label: string;
}

export interface StudioTheme {
  id: StudioId;
  nameAr: string;
  shortAr: string;
  subtitleAr: string;
  surfaceBg: string;
  surfaceMuted: string;
  accent: string;
  accentSoft: string;
  accent2: string;
}

export const STUDIO_THEMES: Record<StudioId, StudioTheme> = {
  burger: {
    id: 'burger',
    nameAr: 'برجر كرافت 3D',
    shortAr: 'البرجر',
    subtitleAr: '6 برجر حقيقية + اصنع بنفسك + مندي مدخّن',
    surfaceBg: '#EFE9DE',
    surfaceMuted: '#E5DDD0',
    accent: '#D9381E',
    accentSoft: '#FCE8E3',
    accent2: '#F09C28',
  },
  feast: {
    id: 'feast',
    nameAr: 'سُفرة المندي والمنسف',
    shortAr: 'المندي والمنسف',
    subtitleAr: 'صواني مندي ومنسف ودجاج مدخّن وبخار حي',
    surfaceBg: '#F6F1E7',
    surfaceMuted: '#EAE0CE',
    accent: '#B86E1D',
    accentSoft: '#F8ECD8',
    accent2: '#D9381E',
  },
  apparel: {
    id: 'apparel',
    nameAr: 'خزانة الهوديات 360°',
    shortAr: 'الهوديات',
    subtitleAr: '6 هوديات حقيقية 470gsm بتأرجح ودوران كامل',
    surfaceBg: '#F4F2ED',
    surfaceMuted: '#E8E4DC',
    accent: '#18181B',
    accentSoft: '#E4E4E7',
    accent2: '#2563EB',
  },
  pizza: {
    id: 'pizza',
    nameAr: 'بيتزا الفرن التفاعلية',
    shortAr: 'البيتزا',
    subtitleAr: 'عجينة تفتر وصلصة وإضافات تنزل مباشرة',
    surfaceBg: '#FCF6EC',
    surfaceMuted: '#F1E7D5',
    accent: '#C9321C',
    accentSoft: '#FBE5E0',
    accent2: '#2F7A42',
  },
  icecream: {
    id: 'icecream',
    nameAr: 'آيسكريم كراست',
    shortAr: 'الآيسكريم',
    subtitleAr: 'كوب أو بسكوتة مع عجلة اختيار سريعة',
    surfaceBg: '#F2F6FC',
    surfaceMuted: '#E4ECF8',
    accent: '#1B55E2',
    accentSoft: '#E3ECFD',
    accent2: '#E84D7B',
  },
};
