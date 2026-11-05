import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { CircleUserRound, Eye, EyeOff, Loader2, LogIn, X } from 'lucide-react';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { ui } from '../../data/ui';
import { ApiError } from '../../lib/api';
import { useAuth } from '../../lib/auth';
import { useT } from '../../lib/i18n';
import { cn } from '../../lib/cn';

/**
 * Tizimga kirish oynasi — bosh admin ham, BYOX adminlari ham shu yerdan kiradi.
 *
 * Ochiq/yopiq holati `AuthProvider` da: istalgan sahifa `openLogin()` bilan
 * ochadi. Muvaffaqiyatli kirilgach oyna o'zi yopiladi (kerak bo'lsa admin
 * sahifaga o'tiladi — `openLogin({ redirectTo })`).
 *
 * Yopiq holatda ham DOM'da turadi (chiqish animatsiyasi uchun), lekin `inert` —
 * Tab tartibiga ham, skrinriderga ham tushmaydi. Ochilganda fokus oyna ichida
 * qulflanadi, Esc yoki orqa fon bosilganda yopiladi.
 */
const LoginModal = () => {
  const t = useT();
  const { loginOpen: open, closeLogin: onClose, login } = useAuth();
  const panelRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const titleId = useId();
  const loginId = useId();
  const parolId = useId();

  const [showParol, setShowParol] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useBodyScrollLock(open);
  useFocusTrap(panelRef, open);

  // Esc — yopish
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Yopilgach forma (parol ham), xabar va parol ko'rinishi tozalansin
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => {
      formRef.current?.reset();
      setMessage(null);
      setShowParol(false);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    const data = new FormData(event.currentTarget);
    const loginName = String(data.get('login') ?? '').trim();
    const parol = String(data.get('parol') ?? '');

    setSubmitting(true);
    setMessage(null);
    try {
      await login(loginName, parol);
    } catch (error) {
      if (error instanceof ApiError && error.status === 429) setMessage(t(ui.login.tooMany));
      else if (error instanceof ApiError && error.status === 400) setMessage(t(ui.login.invalid));
      else setMessage(t(ui.branch.backendDown));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={cn('fixed inset-0 z-[110] flex items-center justify-center p-4', !open && 'pointer-events-none')}
      inert={!open}
    >
      {/* Orqa fon */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          'absolute inset-0 h-full w-full cursor-default bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0',
        )}
      />

      {/* Oyna */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cn(
          'relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.35)] outline-none',
          'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        {/* Sarlavha */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <CircleUserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 id={titleId} className="text-xl font-extrabold text-slate-900">
              {t(ui.login.title)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(ui.login.close)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 border-t border-slate-100" aria-hidden="true" />

        <form ref={formRef} onSubmit={(event) => void handleSubmit(event)} className="mt-5 space-y-4">
          <div>
            <label htmlFor={loginId} className="field-label">
              {t(ui.login.username)}
            </label>
            <input
              id={loginId}
              name="login"
              type="text"
              required
              autoComplete="username"
              placeholder={t(ui.login.usernamePlaceholder)}
              className="field-input"
            />
          </div>

          <div>
            <label htmlFor={parolId} className="field-label">
              {t(ui.login.password)}
            </label>
            <div className="relative">
              <input
                id={parolId}
                name="parol"
                type={showParol ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="field-input pr-11"
              />
              <button
                type="button"
                onClick={() => setShowParol((v) => !v)}
                aria-label={showParol ? t(ui.login.hidePassword) : t(ui.login.showPassword)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                {showParol ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {message && (
            <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {message}
            </p>
          )}

          <button type="submit" className="btn-primary w-full" disabled={submitting}>
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? t(ui.login.submitting) : t(ui.login.submit)}
          </button>
        </form>
      </div>
    </div>
  );
};

export default LoginModal;
