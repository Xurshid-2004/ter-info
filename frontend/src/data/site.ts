// lucide-react v1 brend logotiplarini (Facebook/Instagram/YouTube) tashlab yuborgan,
// shu sababli umumiy ikonkalar ishlatiladi — platforma nomi `aria-label`da qoladi.
import { Camera, Globe, Send, Video, type LucideIcon } from 'lucide-react';
import type { L } from '../lib/i18n';

export interface SocialLink {
  label: string;
  href: string;
  icon: LucideIcon;
}

/** Matnli maydonlar `L` — komponentlar `useT()` bilan joriy tildagisini oladi. */
export const site = {
  name: {
    uz: "O'zbekiston Temir Yo'llari",
    ru: 'Узбекские железные дороги',
    en: 'Uzbekistan Railways',
  } as L,
  orgType: {
    uz: 'Aksiyadorlik jamiyati',
    ru: 'Акционерное общество',
    en: 'Joint-stock company',
  } as L,
  unit: {
    uz: "«Temiryo'lyonilg'ita'min» boshqarmasi",
    ru: 'Управление «Темирйўлёнилғитаъмин»',
    en: '"Temiryolyonilgitamin" Department',
  } as L,
  tagline: {
    uz: "Temir yo'l infratuzilmasi, tarkibiy tuzilmalar va ochiq ma'lumotlar yagona platformasi.",
    ru: 'Единая платформа железнодорожной инфраструктуры, структурных подразделений и открытых данных.',
    en: 'A single platform for railway infrastructure, organizational structure and open data.',
  } as L,
  about: {
    uz: "O'zbekiston Respublikasining temir yo'l transporti sohasidagi yagona davlat siyosatini amalga oshiruvchi kompaniya.",
    ru: 'Компания, реализующая единую государственную политику Республики Узбекистан в сфере железнодорожного транспорта.',
    en: 'The company implementing the unified state policy of the Republic of Uzbekistan in the field of railway transport.',
  } as L,
  copyrightYear: 2026,
} as const;

export const contacts = {
  address: {
    line1: {
      uz: 'Toshkent shahar, Mirobod tumani,',
      ru: 'г. Ташкент, Мирабадский район,',
      en: 'Tashkent city, Mirabad district,',
    } as L,
    line2: {
      uz: "Taras Shevchenko ko'chasi, 7-uy",
      ru: 'ул. Тараса Шевченко, дом 7',
      en: '7 Taras Shevchenko street',
    } as L,
    mapHref: 'https://maps.google.com/?q=Tashkent+Taras+Shevchenko+7',
  },
  phone: {
    display: '+998 (71) 238-80-00',
    href: 'tel:+998712388000',
  },
  email: {
    display: 'info@railway.uz',
    href: 'mailto:info@railway.uz',
  },
  workingHours: {
    uz: 'Dushanba — Juma, 09:00 – 18:00',
    ru: 'Понедельник — Пятница, 09:00 – 18:00',
    en: 'Monday — Friday, 09:00 – 18:00',
  } as L,
} as const;

export const socialLinks: SocialLink[] = [
  { label: 'Telegram', href: '#', icon: Send },
  { label: 'Facebook', href: '#', icon: Globe },
  { label: 'Instagram', href: '#', icon: Camera },
  { label: 'YouTube', href: '#', icon: Video },
];

export const legalLinks: { label: L; href: string }[] = [
  {
    label: { uz: 'Maxfiylik siyosati', ru: 'Политика конфиденциальности', en: 'Privacy policy' },
    href: '#',
  },
  {
    label: { uz: 'Foydalanish shartlari', ru: 'Условия использования', en: 'Terms of use' },
    href: '#',
  },
];
