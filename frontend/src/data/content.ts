import {
  Building2,
  Database,
  FileText,
  Fuel,
  Gauge,
  Network,
  ShieldCheck,
  TrainFront,
  Truck,
  Users,
  Warehouse,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from './navigation';
import { tr, type L, type Lang } from '../lib/i18n';

export interface Feature {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
  cta: string;
  /** Tailwind gradient klasslari */
  accent: string;
}

interface FeatureSource extends Omit<Feature, 'title' | 'description' | 'cta'> {
  title: L;
  description: L;
  cta: L;
}

const FEATURES: FeatureSource[] = [
  {
    id: 'about',
    icon: TrainFront,
    title: { uz: 'Biz haqimizda', ru: 'О нас', en: 'About us' },
    description: {
      uz: "Kompaniya tarixi, rahbariyat, strategik maqsadlar va xalqaro hamkorlik yo'nalishlari bo'yicha batafsil ma'lumotlar.",
      ru: 'Подробная информация об истории компании, руководстве, стратегических целях и международном сотрудничестве.',
      en: "Detailed information about the company's history, leadership, strategic goals and international cooperation.",
    },
    href: '#about',
    cta: { uz: "Bo'lim haqida", ru: 'О разделе', en: 'View section' },
    accent: 'from-primary-500 to-primary-700',
  },
  {
    id: 'open-data',
    icon: Database,
    title: { uz: "Ochiq ma'lumotlar", ru: 'Открытые данные', en: 'Open data' },
    description: {
      uz: 'Moliyaviy hisobotlar, xaridlar, korrupsiyaga qarshi kurash va boshqa ochiq axborotlar bazasi.',
      ru: 'База финансовых отчётов, закупок, антикоррупционных мер и другой открытой информации.',
      en: 'A database of financial reports, procurement, anti-corruption measures and other open information.',
    },
    href: '#open-data',
    cta: { uz: "Ma'lumotlar bazasi", ru: 'База данных', en: 'Data catalogue' },
    accent: 'from-accent-400 to-accent-600',
  },
  {
    id: 'tarkibiy',
    icon: Network,
    title: { uz: 'Tarkibiy tuzilmalar', ru: 'Структурные подразделения', en: 'Organizational structure' },
    description: {
      uz: "Markaziy apparat, mintaqaviy yonilg'i ta'minoti xo'jaliklari va yordamchi korxonalar tarmog'i.",
      ru: 'Центральный аппарат, региональные хозяйства топливного обеспечения и сеть вспомогательных предприятий.',
      en: 'The central office, regional fuel supply facilities and a network of auxiliary enterprises.',
    },
    href: `#${ROUTES.org}`,
    cta: { uz: "Sxemani ko'rish", ru: 'Смотреть схему', en: 'View chart' },
    accent: 'from-emerald-500 to-emerald-700',
  },
];

export function featuresFor(lang: Lang): Feature[] {
  return FEATURES.map((item) => ({
    ...item,
    title: tr(item.title, lang),
    description: tr(item.description, lang),
    cta: tr(item.cta, lang),
  }));
}

export interface DivisionCard {
  id: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

interface DivisionSource extends Omit<DivisionCard, 'title' | 'description'> {
  title: L;
  description: L;
}

const DIVISIONS: DivisionSource[] = [
  {
    id: 'korxonalar',
    icon: Building2,
    title: { uz: 'Korxonalar', ru: 'Предприятия', en: 'Enterprises' },
    description: {
      uz: "O'zbekiston Temir Yo'llari tizimiga kiruvchi korxonalar, ularning faoliyat yo'nalishi va hududiy qamrovi.",
      ru: 'Предприятия системы «Узбекские железные дороги», их направления деятельности и территориальный охват.',
      en: 'Enterprises of the Uzbekistan Railways system, their areas of activity and territorial coverage.',
    },
  },
  {
    id: 'otsx1',
    icon: Fuel,
    title: { uz: "Yonilg'i ta'minoti", ru: 'Топливное обеспечение', en: 'Fuel supply' },
    description: {
      uz: "Lokomotiv parki uchun yonilg'i-moylash materiallarini qabul qilish, saqlash va tarqatish jarayonlari.",
      ru: 'Приём, хранение и распределение горюче-смазочных материалов для локомотивного парка.',
      en: 'Receiving, storing and distributing fuel and lubricants for the locomotive fleet.',
    },
  },
  {
    id: 'otsx2',
    icon: Warehouse,
    title: { uz: "Ombor xo'jaligi", ru: 'Складское хозяйство', en: 'Warehousing' },
    description: {
      uz: "Mintaqaviy omborlar tarmog'i, zaxira hajmlarini nazorat qilish va inventarizatsiya tartibi.",
      ru: 'Сеть региональных складов, контроль объёмов запасов и порядок инвентаризации.',
      en: 'A network of regional depots, stock volume control and inventory procedures.',
    },
  },
  {
    id: 'otsx3',
    icon: Gauge,
    title: { uz: 'Sifat nazorati', ru: 'Контроль качества', en: 'Quality control' },
    description: {
      uz: "Yonilg'i sifatini laboratoriya sinovlaridan o'tkazish va texnik reglamentlarga muvofiqligini tekshirish.",
      ru: 'Лабораторные испытания качества топлива и проверка соответствия техническим регламентам.',
      en: 'Laboratory testing of fuel quality and verification of compliance with technical regulations.',
    },
  },
  {
    id: 'otsx4',
    icon: Truck,
    title: { uz: 'Logistika', ru: 'Логистика', en: 'Logistics' },
    description: {
      uz: "Yetkazib berish marshrutlari, avtotransport parki va tezkor ta'minot bo'yicha muvofiqlashtirish.",
      ru: 'Координация маршрутов доставки, автопарка и оперативного снабжения.',
      en: 'Coordination of delivery routes, the vehicle fleet and rapid supply.',
    },
  },
  {
    id: 'otsx5',
    icon: ShieldCheck,
    title: { uz: 'Mehnat muhofazasi', ru: 'Охрана труда', en: 'Occupational safety' },
    description: {
      uz: "Xavfsizlik talablari, xodimlarni o'qitish va yong'in xavfsizligi bo'yicha profilaktik chora-tadbirlar.",
      ru: 'Требования безопасности, обучение персонала и профилактические меры пожарной безопасности.',
      en: 'Safety requirements, staff training and preventive fire safety measures.',
    },
  },
];

export function divisionsFor(lang: Lang): DivisionCard[] {
  return DIVISIONS.map((item) => ({
    ...item,
    title: tr(item.title, lang),
    description: tr(item.description, lang),
  }));
}

export interface OpenDataItem {
  icon: LucideIcon;
  title: string;
  description: string;
}

const OPEN_DATA: { icon: LucideIcon; title: L; description: L }[] = [
  {
    icon: FileText,
    title: { uz: 'Normativ hujjatlar', ru: 'Нормативные документы', en: 'Regulations' },
    description: {
      uz: 'Boshqarma faoliyatini tartibga soluvchi buyruq va nizomlar.',
      ru: 'Приказы и положения, регулирующие деятельность управления.',
      en: "Orders and regulations governing the department's activities.",
    },
  },
  {
    icon: Database,
    title: { uz: 'Hisobotlar', ru: 'Отчёты', en: 'Reports' },
    description: {
      uz: 'Davriy moliyaviy va faoliyat hisobotlari arxivi.',
      ru: 'Архив периодической финансовой и операционной отчётности.',
      en: 'An archive of periodic financial and operational reports.',
    },
  },
  {
    icon: Users,
    title: { uz: "Bo'sh ish o'rinlari", ru: 'Вакансии', en: 'Vacancies' },
    description: {
      uz: "Vakansiyalar va tanlov jarayoni haqida ma'lumot.",
      ru: 'Информация о вакансиях и порядке отбора.',
      en: 'Information on vacancies and the selection process.',
    },
  },
];

export function openDataItemsFor(lang: Lang): OpenDataItem[] {
  return OPEN_DATA.map((item) => ({
    icon: item.icon,
    title: tr(item.title, lang),
    description: tr(item.description, lang),
  }));
}
