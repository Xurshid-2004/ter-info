import {
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import { ChevronDown, ImagePlus, Loader2, RotateCcw, Save, X } from 'lucide-react';
import type { BranchSection, SectionField } from '../../data/branchSections';
import type { OrgBranch } from '../../data/org';
import { ui } from '../../data/ui';
import { fmt, useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/** Yuborilgan forma qiymatlari — maydon `id` bo'yicha. Rasm maydoni `File` yoki `null`. */
export type SectionFormValues = Record<string, string | File | null>;

interface BranchSectionFormProps {
  branch: OrgBranch;
  section: BranchSection;
  /** Yo'nalishning tartib raqami (hujjatdagi «1. Korxona rahbariyati» kabi) */
  position: number;
  onClose: () => void;
  /**
   * Forma tekshiruvdan o'tgach chaqiriladi — backendga yuborish shu yerda.
   * Muvaffaqiyatli tugasa forma tozalanadi; xato tashlansa (`Error`) uning
   * xabari forma ostida ko'rsatiladi.
   */
  onSubmit?: (values: SectionFormValues) => Promise<void> | void;
}

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 1950;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

/**
 * Bitta yo'nalish uchun kiritish formasi.
 *
 * Maydonlar `data/branchSections.ts` dagi ro'yxatdan quriladi — komponent
 * hech qanday maydon nomini bilmaydi. Inputlar nazoratsiz (uncontrolled):
 * qiymatlar faqat «Saqlash» bosilganda `FormData` orqali yig'iladi, shu bois
 * har bir harfda qayta render bo'lmaydi.
 */
const BranchSectionForm = ({
  branch,
  section,
  position,
  onClose,
  onSubmit,
}: BranchSectionFormProps) => {
  const t = useT();
  const headingId = useId();
  // «Tozalash» formani qaytadan o'rnatadi — barcha inputlar va rasm ko'rinishi tozalanadi
  const [resetKey, setResetKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    const data = new FormData(event.currentTarget);
    const values: SectionFormValues = {};

    for (const field of section.fields) {
      const raw = data.get(field.id);
      if (field.type === 'photo') {
        // Fayl tanlanmagan bo'lsa brauzer bo'sh `File` yuboradi
        values[field.id] = raw instanceof File && raw.size > 0 ? raw : null;
        continue;
      }
      const text = typeof raw === 'string' ? raw.trim() : '';
      values[field.id] = field.uppercase ? text.toUpperCase() : text;
    }

    setSaving(true);
    setError(null);
    try {
      await onSubmit?.(values);
      // Saqlandi — forma yangi yozuv uchun tozalanadi
      setResetKey((key) => key + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : t(ui.form.saveFailed));
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      className="card animate-fade-in-up p-6 md:p-8"
      aria-labelledby={headingId}
    >
      {/* Sarlavha */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
            <section.icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              {branch.name} · {fmt(t(ui.form.direction), { n: position })}
            </p>
            <h3 id={headingId} className="mt-1 text-xl font-extrabold text-slate-900">
              {section.title}
            </h3>
            <p className="mt-1 text-sm text-slate-500">{section.description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={t(ui.form.closeForm)}
          className="-mr-2 -mt-2 shrink-0 rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <form key={resetKey} onSubmit={handleSubmit} className="mt-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {section.fields.map((field) => (
            <Field key={field.id} field={field} />
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            <span className="text-red-500" aria-hidden="true">
              *
            </span>{' '}
            {t(ui.form.required)}
          </p>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setResetKey((key) => key + 1)}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {t(ui.form.reset)}
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              {saving ? t(ui.form.saving) : t(ui.form.save)}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};

/* ------------------------------------------------------------------ *
 * Maydonlar
 * ------------------------------------------------------------------ */

interface FieldProps {
  field: SectionField;
}

const Field = ({ field }: FieldProps) => {
  const t = useT();
  const inputId = useId();
  const hintId = field.hint ? `${inputId}-hint` : undefined;
  const wrapperClass = cn('min-w-0', field.wide && 'sm:col-span-2 lg:col-span-3');

  if (field.type === 'photo') {
    return <PhotoField field={field} inputId={inputId} className={wrapperClass} />;
  }

  const common = {
    id: inputId,
    name: field.id,
    required: field.required,
    placeholder: field.placeholder,
    'aria-describedby': hintId,
  };

  let control;

  switch (field.type) {
    case 'select':
      control = (
        <div className="relative">
          <select {...common} defaultValue="" className="field-input appearance-none pr-10">
            <option value="" disabled>
              {t(ui.form.select)}
            </option>
            {field.options?.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        </div>
      );
      break;

    case 'tel':
      control = (
        <input
          {...common}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          pattern="\+?[0-9\s\(\)\-]{9,20}"
          title={t(ui.form.telExample)}
          className="field-input"
        />
      );
      break;

    case 'year':
      control = (
        <input
          {...common}
          type="number"
          inputMode="numeric"
          min={MIN_YEAR}
          max={CURRENT_YEAR}
          step={1}
          className="field-input"
        />
      );
      break;

    case 'number':
      control = (
        <div className="relative">
          <input
            {...common}
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            className={cn('field-input', field.unit && 'pr-12')}
          />
          {field.unit && (
            <span
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400"
              aria-hidden="true"
            >
              {field.unit}
            </span>
          )}
        </div>
      );
      break;

    default: {
      const listId = field.suggestions ? `${inputId}-list` : undefined;
      control = (
        <>
          <input
            {...common}
            type="text"
            list={listId}
            autoComplete="off"
            autoCapitalize={field.uppercase ? 'characters' : undefined}
            className={cn('field-input', field.uppercase && 'uppercase placeholder:normal-case')}
          />
          {listId && (
            <datalist id={listId}>
              {field.suggestions?.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          )}
        </>
      );
    }
  }

  return (
    <div className={wrapperClass}>
      <label htmlFor={inputId} className="field-label">
        {field.label}
        <RequiredMark required={field.required} />
      </label>
      {control}
      {field.hint && (
        <p id={hintId} className="field-hint">
          {field.hint}
        </p>
      )}
    </div>
  );
};

const RequiredMark = ({ required }: { required?: boolean }) =>
  required ? (
    <span className="text-red-500" aria-hidden="true">
      {' '}
      *
    </span>
  ) : null;

/* ------------------------------------------------------------------ *
 * Rasm yuklash
 * ------------------------------------------------------------------ */

interface PhotoFieldProps {
  field: SectionField;
  inputId: string;
  className?: string;
}

interface PhotoPreview {
  url: string;
  name: string;
  size: number;
}

/**
 * Rasm tanlash maydoni — bosib yoki sudrab tashlab yuklanadi.
 *
 * Haqiqiy `<input type="file">` `sr-only` bo'lib turadi: klaviatura va
 * skrinrider uchun ishlayveradi, ko'rinish esa `<label>` orqali chiziladi.
 */
const PhotoField = ({ field, inputId, className }: PhotoFieldProps) => {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<PhotoPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const messageId = `${inputId}-message`;

  // Obyekt URL'i almashganda yoki komponent yo'qolganda eskisini bo'shatish
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview.url);
  }, [preview]);

  const clear = () => {
    if (inputRef.current) inputRef.current.value = '';
    setPreview(null);
  };

  /** Tanlangan faylni tekshiradi; yaroqli bo'lsa ko'rinishni yangilaydi. */
  const accept = (file: File | null) => {
    if (!file) {
      clear();
      setError(null);
      return false;
    }
    if (!file.type.startsWith('image/')) {
      clear();
      setError(t(ui.form.onlyImage));
      return false;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      clear();
      setError(t(ui.form.tooBig));
      return false;
    }
    setError(null);
    setPreview({ url: URL.createObjectURL(file), name: file.name, size: file.size });
    return true;
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    accept(event.target.files?.[0] ?? null);
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0] ?? null;
    if (!accept(file) || !file || !inputRef.current) return;

    // Tashlangan faylni inputga ham yozamiz — FormData uni shu yerdan oladi
    const transfer = new DataTransfer();
    transfer.items.add(file);
    inputRef.current.files = transfer.files;
  };

  return (
    <div className={className}>
      <span className="field-label">
        {field.label}
        <RequiredMark required={field.required} />
      </span>

      <div className="flex items-stretch gap-3">
        <label
          htmlFor={inputId}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            'flex min-w-0 flex-1 cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed px-4 py-3 transition-all duration-200',
            'has-[:focus-visible]:border-primary has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-primary/15',
            dragging
              ? 'border-primary bg-primary-50'
              : 'border-slate-200 bg-slate-50 hover:border-primary-300 hover:bg-primary-50/50',
          )}
        >
          <input
            ref={inputRef}
            id={inputId}
            name={field.id}
            type="file"
            accept="image/*"
            required={field.required}
            aria-describedby={messageId}
            onChange={handleChange}
            className="sr-only"
          />

          <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white text-primary">
            {preview ? (
              <img src={preview.url} alt="" className="h-full w-full object-cover" />
            ) : (
              <ImagePlus className="h-6 w-6" aria-hidden="true" />
            )}
          </span>

          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold text-slate-800">
              {preview ? preview.name : t(ui.form.uploadTitle)}
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              {preview
                ? fmt(t(ui.form.replaceHint), { size: formatSize(preview.size) })
                : t(ui.form.uploadHint)}
            </span>
          </span>
        </label>

        {preview && (
          <button
            type="button"
            onClick={clear}
            aria-label={t(ui.form.removePhoto)}
            className="flex w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {error ? (
        <p id={messageId} role="alert" className="field-error">
          {error}
        </p>
      ) : (
        field.hint && (
          <p id={messageId} className="field-hint">
            {field.hint}
          </p>
        )
      )}
    </div>
  );
};

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default BranchSectionForm;
