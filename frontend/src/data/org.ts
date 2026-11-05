import { tr, type L, type Lang } from '../lib/i18n';

export type UnitStatus = 'active' | 'conservation';

export interface OrgUnit {
  id: string;
  name: string;
  status?: UnitStatus;
}

export interface OrgBranch {
  id: string;
  /** Qisqa nom — navigatsiya va yorliqlar uchun */
  shortName: string;
  name: string;
  /** Qamrov hududlari — vergul bilan ajratilgan, uch tilda */
  region: L;
  units: OrgUnit[];
}

/**
 * «Temiryo'lyonilg'ita'min» boshqarmasining tashkiliy tuzilmasi.
 * Navbar menyusi ham, tuzilma sahifasi ham shu bitta manbadan quriladi —
 * shu sababli ro'yxatlar hech qachon bir-biridan farq qilmaydi.
 *
 * BYOX va birlik nomlari atoqli ot — barcha tillarda bir xil qoladi.
 */
export const orgBranches: OrgBranch[] = [
  {
    id: 'toshkent',
    shortName: 'Toshkent',
    name: 'Toshkent BYOX',
    // Farg'ona vodiysi uchta viloyatdan iborat — qamrov soni to'g'ri chiqishi
    // uchun ular alohida sanaladi (Qo'qon/Marg'ilon, Andijon, Pop yo'nalishlari).
    region: {
      uz: "Toshkent, Sirdaryo, Farg'ona, Andijon, Namangan",
      ru: 'Ташкент, Сырдарья, Фергана, Андижан, Наманган',
      en: 'Tashkent, Syrdarya, Fergana, Andijan, Namangan',
    },
    units: [
      { id: 'toshkent-yo', name: 'Toshkent YO' },
      { id: 'angren-yo', name: 'Angren YO' },
      { id: 'sirdaryo-yo', name: 'Sirdaryo YO' },
      { id: 'xovos-yo', name: 'Xovos YO' },
      { id: 'avtogaraj', name: 'Avtogaraj' },
      { id: 'qoqon-yo', name: "Qo'qon YO" },
      { id: 'margilon-yo', name: "Marg'ilon YO" },
      { id: 'andijon-yo', name: 'Andijon YO' },
      { id: 'pop-yo', name: 'Pop YO', status: 'conservation' },
    ],
  },
  {
    id: 'qarshi',
    shortName: 'Qarshi',
    name: 'Qarshi BYOX',
    // Samarqand BYOX tugatilib, uning birliklari (Samarqand, Jizzax, Ziyoviddin YO)
    // Qarshi tarkibiga o'tkazilgan — qamrov hududlari ham shunga mos kengaygan.
    // Ziyoviddin YO Navoiy viloyati hududida joylashgan — shu bois u ham sanaladi.
    region: {
      uz: 'Qashqadaryo, Surxondaryo, Samarqand, Jizzax, Navoiy',
      ru: 'Кашкадарья, Сурхандарья, Самарканд, Джизак, Навои',
      en: 'Kashkadarya, Surkhandarya, Samarkand, Jizzakh, Navoi',
    },
    units: [
      { id: 'qarshi-yo', name: 'Qarshi YO' },
      { id: 'termiz-yo', name: 'Termiz YO' },
      { id: 'darband-yo', name: 'Darband YO' },
      { id: 'qumqorgon-yo', name: "Qumqo'rg'on YO" },
      { id: 'samarqand-yo', name: 'Samarqand YO' },
      { id: 'jizzax-yo', name: 'Jizzax YO' },
      { id: 'ziyoviddin-yo', name: 'Ziyoviddin YO' },
    ],
  },
  {
    id: 'buxoro',
    shortName: 'Buxoro',
    name: 'Buxoro BYOX',
    region: {
      uz: 'Buxoro, Navoiy',
      ru: 'Бухара, Навои',
      en: 'Bukhara, Navoi',
    },
    units: [
      { id: 'buxoro-yo', name: 'Buxoro YO' },
      { id: 'tinchlik-yo', name: 'Tinchlik YO' },
      { id: 'uchquduq-yo', name: 'Uchquduq YO' },
    ],
  },
  {
    id: 'miskin',
    shortName: 'Miskin',
    name: 'Miskin BYOX',
    region: {
      uz: "Xorazm, Qoraqalpog'iston",
      ru: 'Хорезм, Каракалпакстан',
      en: 'Khorezm, Karakalpakstan',
    },
    units: [
      { id: 'miskin-yo', name: 'Miskin YO' },
      { id: 'urganch-yo', name: 'Urganch YO' },
      { id: 'qongirot-yo', name: "Qo'ng'irot YO" },
    ],
  },
];

export const orgRootLabel: L = {
  uz: "«Temiryo'lyonilg'ita'min» boshqarmasi",
  ru: 'Управление «Темирйўлёнилғитаъмин»',
  en: '"Temiryolyonilgitamin" Department',
};

export function findBranch(id: string | undefined): OrgBranch | undefined {
  if (!id) return undefined;
  return orgBranches.find((branch) => branch.id === id);
}

/** Qamrov hududlari ro'yxati — tanlangan tilda. */
export function branchRegions(branch: OrgBranch, lang: Lang): string[] {
  return tr(branch.region, lang)
    .split(',')
    .map((region) => region.trim());
}

/** Bitta bo'limning ko'rsatkichlari — bo'lim sahifasida ishlatiladi. */
export function branchStats(branch: OrgBranch, lang: Lang) {
  const conservationCount = branch.units.filter((u) => u.status === 'conservation').length;
  return {
    unitCount: branch.units.length,
    activeCount: branch.units.length - conservationCount,
    conservationCount,
    regions: branchRegions(branch, lang),
  };
}

/** Bo'limlar bo'ylab ketma-ket o'tish uchun oldingi/keyingi qo'shni. */
export function branchNeighbours(id: string) {
  const index = orgBranches.findIndex((branch) => branch.id === id);
  if (index === -1) return { previous: undefined, next: undefined };
  return {
    previous: orgBranches[index - 1],
    next: orgBranches[index + 1],
    position: index + 1,
  };
}

/** Tuzilmadan hisoblanadigan ko'rsatkichlar — qo'lda yozilmaydi. */
export const orgStats = {
  branchCount: orgBranches.length,
  unitCount: orgBranches.reduce((total, branch) => total + branch.units.length, 0),
  activeUnitCount: orgBranches.reduce(
    (total, branch) => total + branch.units.filter((u) => u.status !== 'conservation').length,
    0,
  ),
  regionCount: new Set(orgBranches.flatMap((b) => branchRegions(b, 'uz'))).size,
};
