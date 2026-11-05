/**
 * Sayt tili (UZ / RU / ENG) uchun yagona mexanizm.
 *
 *  - `L` — bitta matnning uch tildagi ko'rinishi: { uz, ru, en }.
 *  - `LanguageProvider` — tanlangan tilni butun daraxtga tarqatadi
 *    (localStorage'da saqlaydi, `<html lang>` ni yangilaydi).
 *  - `useT()` — joriy tilga bog'langan tarjima funksiyasi: t(L) -> string.
 *  - `fmt()` — "{n} ta yozuv" kabi shablonlarga qiymat qo'yadi.
 *
 * Tarjima matnlarining o'zi `data/ui.ts` va boshqa data-fayllarda turadi.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'uz' | 'ru' | 'en';

/** Bitta matn — uch tilda. */
export interface L {
  uz: string;
  ru: string;
  en: string;
}

/** Tarjima qilinadigan yoki tayyor (masalan atoqli ot) matn. */
export type Text = L | string;

const LANGS: readonly Lang[] = ['uz', 'ru', 'en'];
const STORAGE_KEY = 'uty-lang';

/** Sana/son formatlash uchun tilga mos locale. */
export const LOCALES: Record<Lang, string> = {
  uz: 'uz-UZ',
  ru: 'ru-RU',
  en: 'en-GB',
};

function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

function readStored(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return isLang(stored) ? stored : 'uz';
  } catch {
    // Maxfiy rejimda localStorage bloklangan bo'lishi mumkin
    return 'uz';
  }
}

interface LanguageContextValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStored);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Saqlab bo'lmasa ham til almashaveradi
    }
  }, [lang]);

  return <LanguageContext.Provider value={{ lang, setLang }}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage faqat <LanguageProvider> ichida chaqirilishi mumkin');
  }
  return context;
}

/** `L` yoki oddiy string qiymatni berilgan tilda qaytaradi. */
export function tr(value: Text, lang: Lang): string {
  return typeof value === 'string' ? value : value[lang];
}

/** Joriy tilga bog'langan tarjima funksiyasi. */
export function useT() {
  const { lang } = useLanguage();
  return (value: Text) => tr(value, lang);
}

/** "{n} ta yozuv" kabi shablonga qiymat qo'yadi. */
export function fmt(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => String(values[key] ?? ''));
}
