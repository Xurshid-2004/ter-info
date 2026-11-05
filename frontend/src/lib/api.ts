/**
 * Django backend bilan aloqa (`backend/box1`, `backend/accounts`).
 *
 *   GET    /api/byox/<branch>/<section>/        — ro'yxat (hammaga ochiq)
 *   POST   /api/byox/<branch>/<section>/        — qo'shish (admin, rasm bo'lsa multipart)
 *   DELETE /api/byox/<branch>/<section>/<id>/   — o'chirish (admin)
 *   POST   /api/auth/login/ | logout/, GET me/  — kirish/chiqish
 *   GET    /api/admin/stats/                    — statistika (admin)
 *
 * Yozish so'rovlari `Authorization: Token <kalit>` bilan yuboriladi. Ko'rish
 * so'rovlariga token qo'shilmaydi — eskirgan token ochiq sahifalarni buzmasin.
 *
 * Dev rejimida so'rovlar Vite proxy orqali backend portiga boradi (`vite.config.ts`).
 * JSON maydon nomlari `data/branchSections.ts` dagi `id`lar bilan bir xil.
 */
import type { BranchSectionId } from '../data/branchSections';
import type { SectionFormValues } from '../components/org/BranchSectionForm';

/* ------------------------------------------------------------------ *
 * Token
 * ------------------------------------------------------------------ */

const TOKEN_KEY = 'uty-token';

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string | null) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Saqlab bo'lmasa token faqat shu sahifa davomida xotirada qoladi
  }
}

function authHeaders(): Record<string, string> {
  const token = getToken();
  return token ? { Authorization: `Token ${token}` } : {};
}

/** Backenddan kelgan bitta yozuv: maydon `id` → qiymat, plus xizmat ustunlari. */
export interface SectionRecord {
  id: number;
  branch: string;
  createdAt: string;
  updatedAt: string;
  [field: string]: string | number | null;
}

export class ApiError extends Error {
  /** HTTP holat kodi: 401 — kirilmagan, 403 — ruxsat yo'q, 429 — juda ko'p urinish */
  status: number;
  /** Backend qaytargan mashina kodi (masalan `invalid_credentials`) */
  code?: string;
  /** Maydon → xatolar ro'yxati (DRF validatsiya javobi) */
  fieldErrors: Record<string, string[]>;

  constructor(message: string, status: number, fieldErrors: Record<string, string[]> = {}, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

function sectionUrl(branch: string, section: BranchSectionId, id?: number) {
  const base = `/api/byox/${branch}/${section}/`;
  return id === undefined ? base : `${base}${id}/`;
}

async function handle<T>(response: Response): Promise<T> {
  if (response.ok) {
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  }

  let fieldErrors: Record<string, string[]> = {};
  let message = `Server xatosi (${response.status})`;
  let code: string | undefined;
  try {
    const body = (await response.json()) as Record<string, unknown>;
    if (typeof body.detail === 'string') {
      message = body.detail;
      code = typeof body.code === 'string' ? body.code : undefined;
    } else {
      fieldErrors = Object.fromEntries(
        Object.entries(body).map(([key, value]) => [
          key,
          Array.isArray(value) ? value.map(String) : [String(value)],
        ]),
      );
      message = "Ma'lumotlar tekshiruvdan o'tmadi";
    }
  } catch {
    // JSON bo'lmagan javob (masalan 500 HTML) — umumiy xabar qoladi
  }
  throw new ApiError(message, response.status, fieldErrors, code);
}

/** Sahifalangan ro'yxat javobi (DRF PageNumberPagination). */
export interface RecordPage {
  /** Jami yozuvlar soni (barcha sahifalar bo'yicha) */
  count: number;
  next: string | null;
  previous: string | null;
  results: SectionRecord[];
}

export interface ListOptions {
  /** 1 dan boshlanadi; har sahifada 20 ta yozuv */
  page?: number;
  /** Bir nechta ustun bo'ylab qidiruv (backend hal qiladi) */
  search?: string;
  /** Masalan '-created_at' (snake_case ustun nomi) */
  ordering?: string;
}

export async function listRecords(
  branch: string,
  section: BranchSectionId,
  options: ListOptions = {},
): Promise<RecordPage> {
  const params = new URLSearchParams();
  if (options.page && options.page > 1) params.set('page', String(options.page));
  if (options.search) params.set('search', options.search);
  if (options.ordering) params.set('ordering', options.ordering);
  const query = params.toString();
  return handle(await fetch(sectionUrl(branch, section) + (query ? `?${query}` : '')));
}

export async function createRecord(
  branch: string,
  section: BranchSectionId,
  values: SectionFormValues,
): Promise<SectionRecord> {
  const hasFile = Object.values(values).some((value) => value instanceof File);

  if (hasFile) {
    const body = new FormData();
    for (const [key, value] of Object.entries(values)) {
      if (value === null) continue;
      body.append(key, value);
    }
    return handle(
      await fetch(sectionUrl(branch, section), { method: 'POST', headers: authHeaders(), body }),
    );
  }

  const json = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null));
  return handle(
    await fetch(sectionUrl(branch, section), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeaders() },
      body: JSON.stringify(json),
    }),
  );
}

export async function deleteRecord(branch: string, section: BranchSectionId, id: number): Promise<void> {
  return handle(
    await fetch(sectionUrl(branch, section, id), { method: 'DELETE', headers: authHeaders() }),
  );
}

/* ------------------------------------------------------------------ *
 * Kirish / chiqish
 * ------------------------------------------------------------------ */

export type UserRole = 'admin' | 'byox_admin' | 'viewer';

export interface AuthUser {
  id: number;
  username: string;
  fullName: string;
  role: UserRole;
  /** Bosh admin — barcha imtiyozlar */
  isAdmin: boolean;
  /** BYOX admini bo'lsa — uning BYOX'i (`data/org.ts` dagi id) */
  branch: string | null;
}

export async function loginRequest(login: string, parol: string): Promise<{ token: string; user: AuthUser }> {
  return handle(
    await fetch('/api/auth/login/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, parol }),
    }),
  );
}

export async function logoutRequest(): Promise<void> {
  return handle(await fetch('/api/auth/logout/', { method: 'POST', headers: authHeaders() }));
}

export async function fetchMe(): Promise<AuthUser> {
  const data = await handle<{ user: AuthUser }>(
    await fetch('/api/auth/me/', { headers: authHeaders() }),
  );
  return data.user;
}

/* ------------------------------------------------------------------ *
 * Admin statistikasi
 * ------------------------------------------------------------------ */

export interface AdminStats {
  /** BYOX id → bo'lim id → yozuvlar soni (yozuvi yo'q bo'limlar kelmaydi) */
  branches: Record<string, Partial<Record<BranchSectionId, number>>>;
  sections: Partial<Record<BranchSectionId, number>>;
  total: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  return handle(await fetch('/api/admin/stats/', { headers: authHeaders() }));
}
