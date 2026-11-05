import { Fuel, Tractor, Truck, Users, type LucideIcon } from 'lucide-react';
import { tr, type L, type Lang, type Text } from '../lib/i18n';

/**
 * BYOX sahifasidagi yo'nalishlar va ularning kiritish formalari.
 *
 * Matnlar uch tilda (`L`) saqlanadi; komponentlar `branchSectionsFor(lang)`
 * orqali tayyor (tarjima qilingan) ro'yxatni oladi — forma va jadval
 * komponentlari tildan bexabar qolaveradi.
 *
 * MUHIM: `options` va `suggestions` qiymatlari tarjima qilinmaydi — ular
 * backendga yoziladigan ma'lumotlar (masalan «Soz»/«Nosoz»), tili almashsa
 * ham bazadagi qiymat bir xil qolishi kerak.
 */

export type SectionFieldType =
  /** Oddiy matn */
  | 'text'
  /** Telefon raqami */
  | 'tel'
  /** Ishlab chiqarilgan yil (1950 — joriy yil) */
  | 'year'
  /** Son (masalan hajm) */
  | 'number'
  /** Ro'yxatdan tanlash */
  | 'select'
  /** Rasm yuklash */
  | 'photo';

export interface SectionField {
  id: string;
  label: string;
  type: SectionFieldType;
  placeholder?: string;
  required?: boolean;
  /** `select` uchun variantlar */
  options?: string[];
  /** `text` uchun tavsiya variantlari — foydalanuvchi o'zi ham yozishi mumkin */
  suggestions?: string[];
  /** Input ostidagi qisqa izoh */
  hint?: string;
  /** `number` uchun o'lchov birligi (input ichida ko'rsatiladi) */
  unit?: string;
  /** Formada butun qatorni egallaydi */
  wide?: boolean;
  /** Katta harflar bilan yoziladi (davlat raqami kabi) */
  uppercase?: boolean;
}

export type BranchSectionId =
  | 'rahbariyat'
  | 'avtotransport'
  | 'maxsus-texnika'
  | 'yoqilgi-rezervuar';

export interface BranchSection {
  id: BranchSectionId;
  /** Karta ustidagi qisqa nom */
  label: string;
  /** Forma sarlavhasi — hujjatdagi bo'lim nomi bilan bir xil */
  title: string;
  description: string;
  icon: LucideIcon;
  fields: SectionField[];
}

/* ------------------------------------------------------------------ *
 * Uch tilli manba
 * ------------------------------------------------------------------ */

interface FieldSource extends Omit<SectionField, 'label' | 'placeholder' | 'hint'> {
  label: L;
  placeholder?: Text;
  hint?: L;
}

interface SectionSource extends Omit<BranchSection, 'label' | 'title' | 'description' | 'fields'> {
  label: L;
  title: L;
  description: L;
  fields: FieldSource[];
}

const FULL_NAME_PLACEHOLDER: Text = {
  uz: 'Familiya Ism Sharif',
  ru: 'Фамилия Имя Отчество',
  en: 'Full name',
};

const TECHNICAL_CONDITION: FieldSource = {
  id: 'texnikXolati',
  label: { uz: 'Texnik xolati', ru: 'Тех. состояние', en: 'Technical condition' },
  type: 'select',
  options: ['Soz', 'Nosoz'],
  required: true,
};

const PRODUCTION_YEAR: FieldSource = {
  id: 'ishlabChiqarilganYili',
  label: { uz: 'Ishlab chiqarilgan yili', ru: 'Год выпуска', en: 'Year of manufacture' },
  type: 'year',
  placeholder: '2000',
  required: true,
};

/** Avtotransport va maxsus texnika uchun umumiy maydonlar — faqat namunalar farq qiladi. */
function vehicleFields(sample: { model: string; kind: Text; kinds: string[] }): FieldSource[] {
  return [
    {
      id: 'rusumi',
      label: {
        uz: 'Transport vositasining rusumi',
        ru: 'Марка транспортного средства',
        en: 'Vehicle make',
      },
      type: 'text',
      placeholder: sample.model,
      required: true,
    },
    {
      id: 'turi',
      label: {
        uz: 'Transport vositasining turi',
        ru: 'Тип транспортного средства',
        en: 'Vehicle type',
      },
      type: 'text',
      placeholder: sample.kind,
      suggestions: sample.kinds,
      required: true,
    },
    PRODUCTION_YEAR,
    {
      id: 'davlatRaqami',
      label: { uz: 'Davlat raqami', ru: 'Гос. номер', en: 'License plate' },
      type: 'text',
      placeholder: '01 777 AAA',
      uppercase: true,
      required: true,
    },
    TECHNICAL_CONDITION,
    {
      id: 'haydovchisi',
      label: { uz: 'Haydovchisi', ru: 'Водитель', en: 'Driver' },
      type: 'text',
      placeholder: FULL_NAME_PLACEHOLDER,
      required: true,
    },
  ];
}

const SECTIONS: SectionSource[] = [
  {
    id: 'rahbariyat',
    label: { uz: 'Rahbariyat', ru: 'Руководство', en: 'Management' },
    title: {
      uz: "Korxona rahbariyati bo'yicha",
      ru: 'Руководство предприятия',
      en: 'Company management',
    },
    description: {
      uz: "Rahbar xodimning shaxsiy ma'lumotlari va foto surati.",
      ru: 'Личные данные руководителя и его фотография.',
      en: "The manager's personal details and photo.",
    },
    icon: Users,
    fields: [
      {
        id: 'fish',
        label: { uz: 'F.I.SH', ru: 'Ф.И.О.', en: 'Full name' },
        type: 'text',
        placeholder: FULL_NAME_PLACEHOLDER,
        required: true,
      },
      {
        id: 'lavozimi',
        label: { uz: 'Lavozimi', ru: 'Должность', en: 'Position' },
        type: 'text',
        placeholder: {
          uz: "Yoqilg'i-ombor boshlig'i",
          ru: 'Начальник топливного склада',
          en: 'Fuel depot manager',
        },
        suggestions: [
          "Yoqilg'i-ombor boshlig'i",
          "Bo'lim boshlig'i",
          'Bosh muhandis',
          'Bosh hisobchi',
          'Ombor mudiri',
        ],
        required: true,
      },
      {
        id: 'telefonRaqami',
        label: { uz: 'Telefon raqami', ru: 'Номер телефона', en: 'Phone number' },
        type: 'tel',
        placeholder: '+998 __ ___ __ __',
        required: true,
      },
      {
        id: 'fotoSurati',
        label: { uz: 'Foto surati', ru: 'Фотография', en: 'Photo' },
        type: 'photo',
        hint: { uz: 'PNG yoki JPG, 5 MB gacha', ru: 'PNG или JPG, до 5 МБ', en: 'PNG or JPG, up to 5 MB' },
        wide: true,
      },
    ],
  },
  {
    id: 'avtotransport',
    label: { uz: 'Avtotransportlar', ru: 'Автотранспорт', en: 'Vehicles' },
    title: { uz: "Avtotransportlar bo'yicha", ru: 'Автотранспорт', en: 'Motor vehicles' },
    description: {
      uz: 'Xizmat avtomobillari va ularga biriktirilgan haydovchilar.',
      ru: 'Служебные автомобили и закреплённые за ними водители.',
      en: 'Service vehicles and their assigned drivers.',
    },
    icon: Truck,
    fields: vehicleFields({
      model: 'LACETTI',
      kind: { uz: 'Yengil avtomobil', ru: 'Легковой автомобиль', en: 'Passenger car' },
      kinds: ['Yengil avtomobil', 'Yuk avtomobili', 'Mikroavtobus', 'Avtobus', 'Pikap'],
    }),
  },
  {
    id: 'maxsus-texnika',
    label: { uz: 'Maxsus texnikalar', ru: 'Спецтехника', en: 'Special machinery' },
    title: { uz: "Maxsus texnikalar bo'yicha", ru: 'Специальная техника', en: 'Special machinery' },
    description: {
      uz: "Yoqilg'i tashish va texnik xizmat uchun maxsus texnikalar.",
      ru: 'Спецтехника для перевозки топлива и технического обслуживания.',
      en: 'Special machinery for fuel transport and maintenance.',
    },
    icon: Tractor,
    fields: vehicleFields({
      model: 'KAMAZ 65115 ATZ',
      kind: { uz: 'Benzovoz', ru: 'Бензовоз', en: 'Fuel tanker' },
      kinds: ['Benzovoz', "Yoqilg'i quyuvchi", 'Avtokran', 'Traktor', 'Ekskavator', "Yuk ko'targich"],
    }),
  },
  {
    id: 'yoqilgi-rezervuar',
    label: { uz: "Yoqilg'i rezervuarlari", ru: 'Топливные резервуары', en: 'Fuel reservoirs' },
    title: { uz: "Yoqilg'i sig'imlari bo'yicha", ru: 'Топливные ёмкости', en: 'Fuel tanks' },
    description: {
      uz: "Yoqilg'i saqlash rezervuarlari va ularga mas'ul xodimlar.",
      ru: 'Резервуары для хранения топлива и ответственные за них сотрудники.',
      en: 'Fuel storage reservoirs and the staff responsible for them.',
    },
    icon: Fuel,
    fields: [
      {
        id: 'nomi',
        label: {
          uz: 'Rezervuar nomi / raqami',
          ru: 'Название / номер резервуара',
          en: 'Reservoir name / number',
        },
        type: 'text',
        placeholder: 'RVS-1000 №1',
        required: true,
      },
      {
        id: 'yoqilgiTuri',
        label: { uz: "Yoqilg'i turi", ru: 'Вид топлива', en: 'Fuel type' },
        type: 'text',
        placeholder: { uz: "Dizel yoqilg'isi", ru: 'Дизельное топливо', en: 'Diesel fuel' },
        suggestions: ["Dizel yoqilg'isi", 'Benzin AI-80', 'Benzin AI-92', 'Benzin AI-95', 'Mazut', 'Kerosin'],
        required: true,
      },
      {
        id: 'sigimi',
        label: { uz: "Sig'imi", ru: 'Ёмкость', en: 'Capacity' },
        type: 'number',
        placeholder: '1000',
        unit: 'm³',
        required: true,
      },
      PRODUCTION_YEAR,
      TECHNICAL_CONDITION,
      {
        id: 'masulShaxs',
        label: { uz: "Mas'ul shaxs", ru: 'Ответственное лицо', en: 'Responsible person' },
        type: 'text',
        placeholder: FULL_NAME_PLACEHOLDER,
        required: true,
      },
    ],
  },
];

function resolveField(field: FieldSource, lang: Lang): SectionField {
  return {
    ...field,
    label: tr(field.label, lang),
    placeholder: field.placeholder === undefined ? undefined : tr(field.placeholder, lang),
    hint: field.hint === undefined ? undefined : tr(field.hint, lang),
  };
}

/** Yo'nalishlar ro'yxati — tanlangan tildagi tayyor matnlar bilan. */
export function branchSectionsFor(lang: Lang): BranchSection[] {
  return SECTIONS.map((section) => ({
    ...section,
    label: tr(section.label, lang),
    title: tr(section.title, lang),
    description: tr(section.description, lang),
    fields: section.fields.map((field) => resolveField(field, lang)),
  }));
}
