import { branchRegions, orgBranches, orgStats } from './org';
import { fmt, tr, type L, type Lang } from '../lib/i18n';

export const ROUTES = {
  home: '/',
  org: '/tarkibiy',
  orgBranch: (id: string) => `/tarkibiy/${id}`,
  admin: '/admin',
} as const;

export interface NavLeaf {
  label: string;
  href: string;
  /** Ikkinchi qator — nima ekanini qisqacha tushuntiradi */
  description?: string;
  /** O'ng chetdagi raqamli ko'rsatkich (masalan bo'linmalar soni) */
  meta?: string;
  /** Katta menyudagi harfli nishon — bo'lim nomining birinchi harfi */
  badge?: string;
}

export type NavEntry =
  | { kind: 'link'; label: string; href: string }
  | {
      kind: 'menu';
      id: string;
      label: string;
      /** `list` — oddiy tor ro'yxat, `mega` — ikki ustunli keng panel */
      layout?: 'list' | 'mega';
      items: NavLeaf[];
      /** Panel ostidagi yakuniy havola */
      footer?: NavLeaf;
    };

/** Bosh sahifadagi bo'limlar — navbarda faol holatni belgilash uchun ham ishlatiladi. */
export const HOME_SECTION_IDS = ['hero', 'about', 'open-data', 'korxonalar', 'aloqa'];

/* ------------------------------------------------------------------ *
 * Menyu matnlari — uch tilda. Menyu strukturasi `navEntriesFor(lang)`
 * orqali tayyor (tarjima qilingan) stringlar bilan quriladi, shu sababli
 * NavDropdown / MobileNavGroup komponentlari tildan bexabar qolaveradi.
 * ------------------------------------------------------------------ */
const TEXT: Record<string, L> = {
  about: { uz: 'Biz haqimizda', ru: 'О нас', en: 'About us' },
  department: { uz: 'Boshqarma', ru: 'Управление', en: 'Department' },
  enterprises: { uz: 'Korxonalar', ru: 'Предприятия', en: 'Enterprises' },
  enterprisesDesc: {
    uz: 'Tizimga kiruvchi korxonalar',
    ru: 'Предприятия системы',
    en: 'Enterprises of the system',
  },
  contact: { uz: 'Aloqa', ru: 'Контакты', en: 'Contact' },
  contactDesc: {
    uz: "Manzil va bog'lanish",
    ru: 'Адрес и контакты',
    en: 'Address and contacts',
  },
  openData: { uz: "Ochiq ma'lumotlar", ru: 'Открытые данные', en: 'Open data' },
  structures: { uz: 'Tarkibiy tuzilmalar', ru: 'Структурные подразделения', en: 'Organizational structure' },
  fullChart: { uz: 'Butun tuzilma sxemasi', ru: 'Полная схема структуры', en: 'Full structure chart' },
  fullChartDesc: {
    uz: "{b} ta BYOX · {u} ta bo'linma",
    ru: 'BYOX: {b} · подразделений: {u}',
    en: '{b} BYOX · {u} units',
  },
  unitCount: { uz: "{n} ta bo'linma", ru: 'подразделений: {n}', en: '{n} units' },
};

/**
 * «Tarkibiy tuzilmalar» menyusi — barcha BYOXlar tuzilma ma'lumotidan olinadi,
 * shuning uchun menyu va tuzilma sahifasi hech qachon farq qilmaydi.
 */
function navBranchItems(lang: Lang): NavLeaf[] {
  return orgBranches.map((branch) => ({
    label: branch.name,
    href: `#${ROUTES.orgBranch(branch.id)}`,
    description: branchRegions(branch, lang).join(', '),
    meta: fmt(tr(TEXT.unitCount, lang), { n: branch.units.length }),
    badge: branch.shortName.charAt(0),
  }));
}

/** Navbar/mobil menyu bandlari — tanlangan tilda tayyor matnlar bilan. */
export function navEntriesFor(lang: Lang): NavEntry[] {
  const t = (value: L) => tr(value, lang);

  return [
    { kind: 'link', label: t(TEXT.about), href: '#about' },
    {
      kind: 'menu',
      id: 'boshqarma',
      label: t(TEXT.department),
      items: [
        { label: t(TEXT.enterprises), href: '#korxonalar', description: t(TEXT.enterprisesDesc) },
        { label: t(TEXT.contact), href: '#aloqa', description: t(TEXT.contactDesc) },
      ],
    },
    { kind: 'link', label: t(TEXT.openData), href: '#open-data' },
    {
      kind: 'menu',
      id: 'tarkibiy',
      label: t(TEXT.structures),
      layout: 'mega',
      items: navBranchItems(lang),
      footer: {
        label: t(TEXT.fullChart),
        href: `#${ROUTES.org}`,
        description: fmt(t(TEXT.fullChartDesc), {
          b: orgStats.branchCount,
          u: orgStats.unitCount,
        }),
      },
    },
  ];
}

/** Footer havolalari — tanlangan tilda. */
export function footerLinksFor(lang: Lang): NavLeaf[] {
  const t = (value: L) => tr(value, lang);
  return [
    { label: t(TEXT.about), href: '#about' },
    { label: t(TEXT.openData), href: '#open-data' },
    { label: t(TEXT.structures), href: `#${ROUTES.org}` },
    { label: t(TEXT.enterprises), href: '#korxonalar' },
    { label: t(TEXT.contact), href: '#aloqa' },
  ];
}
