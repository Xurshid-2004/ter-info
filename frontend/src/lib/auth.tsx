/**
 * Tizimga kirish holati va rollar.
 *
 *  - Bosh admin (`isAdmin`) — barcha BYOX'lar, statistika, Django admin panel.
 *  - BYOX admini (`role === 'byox_admin'`, `branch`) — faqat o'z BYOX'i.
 *  - Mehmon / ko'ruvchi — faqat ko'rish.
 *
 * Token localStorage'da saqlanadi (`lib/api.ts`); sahifa ochilganda
 * `/api/auth/me/` bilan tekshiriladi. Login oynasi ham shu yerdan boshqariladi —
 * istalgan sahifa `openLogin()` bilan uni ochishi mumkin.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ApiError,
  fetchMe,
  getToken,
  loginRequest,
  logoutRequest,
  setToken,
  type AuthUser,
} from './api';
import { navigate } from './router';

export type { AuthUser } from './api';

interface OpenLoginOptions {
  /** Muvaffaqiyatli kirgandan keyin shu manzilga o'tiladi (masalan `#/admin`) */
  redirectTo?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  /** `checking` — saqlangan token hali tekshirilmoqda */
  status: 'checking' | 'ready';
  /** Bosh admin yoki BYOX admini */
  isAnyAdmin: boolean;
  canEditBranch: (branchId: string) => boolean;
  login: (login: string, parol: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
  /** Token eskirgan (401) — foydalanuvchini chiqarib, qayta kirishni taklif qiladi */
  expire: () => void;

  loginOpen: boolean;
  openLogin: (options?: OpenLoginOptions) => void;
  closeLogin: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function canEditBranch(user: AuthUser | null, branchId: string): boolean {
  if (!user) return false;
  return user.isAdmin || (user.role === 'byox_admin' && user.branch === branchId);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<'checking' | 'ready'>(() => (getToken() ? 'checking' : 'ready'));
  const [loginOpen, setLoginOpen] = useState(false);
  const [redirectTo, setRedirectTo] = useState<string | undefined>();

  // Saqlangan tokenni tekshirish
  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    fetchMe()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((error) => {
        // 401 — token bekor qilingan; tarmoq xatosida tokenni saqlab qolamiz
        if (error instanceof ApiError && error.status === 401) setToken(null);
      })
      .finally(() => {
        if (!cancelled) setStatus('ready');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async (loginName: string, parol: string) => {
      const { token, user: me } = await loginRequest(loginName, parol);
      setToken(token);
      setUser(me);
      setStatus('ready');
      setLoginOpen(false);
      if (redirectTo) navigate(redirectTo);
      setRedirectTo(undefined);
      return me;
    },
    [redirectTo],
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch {
      // Server tokenni allaqachon unutgan bo'lsa ham lokal chiqish davom etadi
    }
    setToken(null);
    setUser(null);
  }, []);

  const expire = useCallback(() => {
    setToken(null);
    setUser(null);
    setRedirectTo(undefined);
    setLoginOpen(true);
  }, []);

  const openLogin = useCallback((options: OpenLoginOptions = {}) => {
    setRedirectTo(options.redirectTo);
    setLoginOpen(true);
  }, []);

  const closeLogin = useCallback(() => {
    setLoginOpen(false);
    setRedirectTo(undefined);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAnyAdmin: Boolean(user && (user.isAdmin || user.role === 'byox_admin')),
      canEditBranch: (branchId: string) => canEditBranch(user, branchId),
      login,
      logout,
      expire,
      loginOpen,
      openLogin,
      closeLogin,
    }),
    [user, status, login, logout, expire, loginOpen, openLogin, closeLogin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth faqat <AuthProvider> ichida chaqirilishi mumkin');
  return context;
}
