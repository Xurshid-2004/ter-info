import { useState } from 'react';
import { ChevronDown, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import type { BranchSection, SectionField } from '../../data/branchSections';
import type { SectionRecord } from '../../lib/api';
import { ui } from '../../data/ui';
import { fmt, LOCALES, useLanguage, useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

interface SectionRecordsTableProps {
  section: BranchSection;
  /** Joriy yuklangan yozuvlar (sahifalab yuklanadi) */
  records: SectionRecord[];
  /** Jami yozuvlar soni — backenddagi barcha sahifalar bo'yicha */
  total: number;
  /** Yana yuklanmagan sahifalar bormi */
  hasMore: boolean;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  onLoadMore: () => void;
  /** Berilmasa jadval faqat ko'rish uchun — o'chirish ustuni chiqmaydi */
  onDelete?: (id: number) => Promise<void>;
}

/**
 * Bo'limga qo'shilgan yozuvlar jadvali.
 *
 * Ustunlar formadagi maydonlardan (`section.fields`) quriladi — yangi maydon
 * qo'shilsa jadvalda ham avtomatik chiqadi. Rasm maydoni kichik surat sifatida.
 */
const SectionRecordsTable = ({
  section,
  records,
  total,
  hasMore,
  loading,
  error,
  onRefresh,
  onLoadMore,
  onDelete,
}: SectionRecordsTableProps) => {
  const t = useT();
  const { lang } = useLanguage();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (record: SectionRecord) => {
    if (!onDelete || !window.confirm(t(ui.records.confirmDelete))) return;
    setDeletingId(record.id);
    try {
      await onDelete(record.id);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="card mt-6 p-6 md:p-8" aria-labelledby={`records-${section.id}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <h4 id={`records-${section.id}`} className="text-lg font-bold text-slate-900">
            {t(ui.records.title)}
          </h4>
          <p className="mt-0.5 text-sm text-slate-500">
            {fmt(t(ui.records.countLine), { label: section.label, n: total })}
            {hasMore && fmt(t(ui.records.shownPart), { m: records.length })}
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="btn-secondary"
          aria-label={t(ui.records.refresh)}
        >
          <RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} aria-hidden="true" />
          {t(ui.records.refresh)}
        </button>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">
                №
              </th>
              {section.fields.map((field) => (
                <th key={field.id} scope="col" className="px-4 py-3">
                  {field.label}
                  {field.unit && <span className="font-normal normal-case"> ({field.unit})</span>}
                </th>
              ))}
              <th scope="col" className="px-4 py-3">
                {t(ui.records.added)}
              </th>
              {onDelete && (
                <th scope="col" className="px-4 py-3">
                  <span className="sr-only">{t(ui.records.actions)}</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {records.length === 0 && (
              <tr>
                <td
                  colSpan={section.fields.length + (onDelete ? 3 : 2)}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  {loading ? t(ui.records.loading) : t(ui.records.empty)}
                </td>
              </tr>
            )}
            {records.map((record, index) => (
              <tr key={record.id} className="transition-colors hover:bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-400">{index + 1}</td>
                {section.fields.map((field) => (
                  <td key={field.id} className="px-4 py-3 text-slate-800">
                    <Cell field={field} value={record[field.id]} />
                  </td>
                ))}
                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatDate(record.createdAt, LOCALES[lang])}
                </td>
                {onDelete && (
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(record)}
                    disabled={deletingId === record.id}
                    aria-label={t(ui.records.delete)}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                  >
                    {deletingId === record.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Keyingi sahifani yuklash — katta ro'yxatlar 20 tadan bo'lib olinadi */}
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={onLoadMore} disabled={loading} className="btn-secondary">
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
            {fmt(t(ui.records.loadMore), { m: records.length, n: total })}
          </button>
        </div>
      )}
    </section>
  );
};

interface CellProps {
  field: SectionField;
  value: string | number | null | undefined;
}

const Cell = ({ field, value }: CellProps) => {
  const { lang } = useLanguage();

  if (value === null || value === undefined || value === '') {
    return <span className="text-slate-300">—</span>;
  }

  if (field.type === 'photo') {
    return (
      <a href={String(value)} target="_blank" rel="noreferrer">
        <img
          src={String(value)}
          alt=""
          className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200"
        />
      </a>
    );
  }

  if (field.id === 'texnikXolati') {
    const ok = value === 'Soz';
    return (
      <span className={cn('badge', ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}>
        {value}
      </span>
    );
  }

  if (field.type === 'number') {
    return <span className="tabular-nums">{Number(value).toLocaleString(LOCALES[lang])}</span>;
  }

  return <>{String(value)}</>;
};

function formatDate(iso: string, locale: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default SectionRecordsTable;
