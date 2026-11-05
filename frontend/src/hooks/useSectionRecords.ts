import { useCallback, useEffect, useRef, useState } from 'react';
import type { BranchSection } from '../data/branchSections';
import type { SectionFormValues } from '../components/org/BranchSectionForm';
import { ui } from '../data/ui';
import { ApiError, createRecord, deleteRecord, listRecords, type SectionRecord } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useLanguage, useT } from '../lib/i18n';

/**
 * Bitta BYOX + bo'lim yozuvlari: sahifalab yuklash, qo'shish, o'chirish.
 * BYOX sahifasi ham, admin sahifa ham shu hookdan foydalanadi.
 *
 * @param onChange qo'shish/o'chirishdan keyin chaqiriladi (masalan statistikani yangilash)
 */
export function useSectionRecords(
  branchId: string,
  section: BranchSection | undefined,
  onChange?: () => void,
) {
  const t = useT();
  const { lang } = useLanguage();
  const { expire } = useAuth();
  const sectionId = section?.id ?? null;

  const [records, setRecords] = useState<SectionRecord[]>([]);
  const [count, setCount] = useState(0);
  const [nextPage, setNextPage] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  /** Backend xatosini foydalanuvchiga tushunarli matnga aylantiradi. */
  const describe = useCallback(
    (err: unknown) => {
      if (err instanceof ApiError) {
        if (err.status === 401) {
          expire();
          return t(ui.auth.sessionExpired);
        }
        if (err.status === 403) return t(ui.auth.forbidden);
        return err.message;
      }
      return t(ui.branch.backendDown);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- t `lang` dan hosil bo'ladi
    [expire, lang],
  );

  const load = useCallback(
    async (page = 1) => {
      if (!sectionId) return;
      setLoading(true);
      setError(null);
      try {
        const data = await listRecords(branchId, sectionId, { page });
        setRecords((current) => (page === 1 ? data.results : [...current, ...data.results]));
        setCount(data.count);
        setNextPage(data.next ? page + 1 : null);
      } catch (err) {
        if (page === 1) {
          setRecords([]);
          setCount(0);
          setNextPage(null);
        }
        setError(describe(err));
      } finally {
        setLoading(false);
      }
    },
    [branchId, sectionId, describe],
  );

  // BYOX yoki bo'lim almashganda ro'yxat qaytadan yuklanadi
  useEffect(() => {
    setRecords([]);
    setCount(0);
    setNextPage(null);
    void load();
  }, [load]);

  /** Forma uchun: muvaffaqiyatsiz bo'lsa `Error` tashlaydi — forma xabarni ko'rsatadi. */
  const create = async (values: SectionFormValues) => {
    if (!sectionId) return;
    try {
      const created = await createRecord(branchId, sectionId, values);
      setRecords((current) => [created, ...current]);
      setCount((value) => value + 1);
      onChangeRef.current?.();
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length > 0) {
        const labelOf = (id: string) => section?.fields.find((field) => field.id === id)?.label ?? id;
        const details = Object.entries(err.fieldErrors)
          .map(([field, messages]) => `${labelOf(field)}: ${messages.join(', ')}`)
          .join('; ');
        throw new Error(`${err.message} — ${details}`);
      }
      throw new Error(describe(err));
    }
  };

  const remove = async (id: number) => {
    if (!sectionId) return;
    try {
      await deleteRecord(branchId, sectionId, id);
      setRecords((current) => current.filter((record) => record.id !== id));
      setCount((value) => Math.max(0, value - 1));
      onChangeRef.current?.();
    } catch (err) {
      setError(describe(err));
    }
  };

  return {
    records,
    count,
    hasMore: nextPage !== null,
    loading,
    error,
    reload: () => void load(1),
    loadMore: () => void load(nextPage ?? 1),
    create,
    remove,
  };
}
