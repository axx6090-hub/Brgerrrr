export type StudioId = 'burger' | 'feast' | 'apparel' | 'pizza' | 'icecream' | 'azbari' | 'cookies' | 'dental';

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
  studio: StudioId;
  large: boolean;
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
    nameAr: 'برجر كرافت',
    shortAr: 'البرجر',
    subtitleAr: 'اختار من القائمة أو سوّي برجرك بنفسك',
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
    subtitleAr: 'مندي لحم ودجاج ومنسف بالجميد',
    surfaceBg: '#EFE9DE',
    surfaceMuted: '#EAE0CE',
    accent: '#8f5013',
    accentSoft: '#F8ECD8',
    accent2: '#D9381E',
  },
  apparel: {
    id: 'apparel',
    nameAr: 'خزانة الملابس',
    shortAr: 'الملابس',
    subtitleAr: 'هوديات وبناطيل وفساتين سهرة',
    surfaceBg: '#EFE9DE',
    surfaceMuted: '#E8E4DC',
    accent: '#18181B',
    accentSoft: '#E4E4E7',
    accent2: '#2563EB',
  },
  pizza: {
    id: 'pizza',
    nameAr: 'بيتزا الفرن التفاعلية',
    shortAr: 'البيتزا',
    subtitleAr: 'اختار العجينة والجبن والإضافات',
    surfaceBg: '#EFE9DE',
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
    surfaceBg: '#EFE9DE',
    surfaceMuted: '#E4ECF8',
    accent: '#1B55E2',
    accentSoft: '#E3ECFD',
    accent2: '#E84D7B',
  },
  azbari:{id:'azbari',nameAr:'الأزبري',shortAr:'الأزبري',subtitleAr:'ميلك شيك',surfaceBg:'#f9e0e5',surfaceMuted:'#fff',accent:'#a41943',accentSoft:'#ffdce5',accent2:'#953254'},
  dental:{id:'dental',nameAr:'عيادة أسنان',shortAr:'عيادة أسنان',subtitleAr:'الخدمات وحجز المواعيد',surfaceBg:'#f5fbfa',surfaceMuted:'#def7ef',accent:'#006c65',accentSoft:'#d5fff6',accent2:'#194960'},
  cookies:{id:'cookies',nameAr:'كوكيز',shortAr:'كوكيز',subtitleAr:'علبة كوكيز',surfaceBg:'#f7ead4',surfaceMuted:'#fff',accent:'#512819',accentSoft:'#f7ddba',accent2:'#953254'},
};
