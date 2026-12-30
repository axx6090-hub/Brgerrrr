export type StudioId = 'burger' | 'apparel' | 'pizza' | 'icecream';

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
  apparel: {
    id: 'apparel',
    nameAr: 'خزانة الأزياء 360°',
    shortAr: 'الملابس',
    subtitleAr: 'هوديات، بنطلونات، وفساتين بتأرجح ودوران كامل',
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
