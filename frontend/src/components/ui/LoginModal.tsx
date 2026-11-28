import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AlertCircle, ArrowUp, Eye, EyeOff, Info, Loader2, Lock, LogIn, ShieldCheck, User, X } from 'lucide-react';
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
 *
 * UX: xatoda forma silkinadi, maydonlar qizaradi va parol belgilanadi (qayta
 * yozish oson); yozishni boshlaganda xato yo'qoladi; Caps Lock va login boshidagi
 * "@" haqida ogohlantiriladi.
 */
const LoginModal = () => {
  const t = useT();
  const { loginOpen: open, closeLogin: onClose, login } = useAuth();
  const panelRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const loginInputRef = useRef<HTMLInputElement>(null);
  const parolInputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const subtitleId = useId();
  const loginId = useId();
  const parolId = useId();
  const errorId = useId();
  const atHintId = useId();
  const capsId = useId();

  const [showParol, setShowParol] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [startsWithAt, setStartsWithAt] = useState(false);
  // Har xatoda oshadi — silkinish animatsiyasini qayta ishga tushirish uchun
  const [shakeKey, setShakeKey] = useState(0);

  useBodyScrollLock(open);
  useFocusTrap(panelRef, open);

  // Esc — yopish
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  // Ochilganda login maydoniga fokus
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => loginInputRef.current?.focus(), 80);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Yopilgach forma (parol ham), xabar va holatlar tozalansin
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => {
      formRef.current?.reset();
      setMessage(null);
      setShowParol(false);
      setCapsLock(false);
      setStartsWithAt(false);
      setShakeKey(0);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [open]);

  // Silkinish animatsiyasi har xatoda qaytadan boshlansin
  useEffect(() => {
    const form = formRef.current;
    if (!form || shakeKey === 0) return;
    form.classList.remove('animate-shake');
    void form.offsetWidth; // reflow — animatsiyani qayta boshlash
    form.classList.add('animate-shake');
  }, [shakeKey]);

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
      setShakeKey((k) => k + 1);
      // Qayta yozish oson bo'lsin — parol belgilab qo'yiladi
      window.setTimeout(() => parolInputRef.current?.select(), 0);
    } finally {
      setSubmitting(false);
    }
  };

  const onKeyState = (event: KeyboardEvent<HTMLInputElement>) => {
    setCapsLock(event.getModifierState('CapsLock'));
  };

  const clearError = () => {
    if (message) setMessage(null);
  };

  const hasError = message !== null;
  const describedBy = (...ids: (string | false)[]) => ids.filter(Boolean).join(' ') || undefined;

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
        aria-describedby={subtitleId}
        tabIndex={-1}
        className={cn(
          'relative max-h-[calc(100dvh-2rem)] w-full max-w-[400px] overflow-y-auto rounded-3xl bg-white shadow-[0_32px_80px_-16px_rgba(2,6,23,0.45)] outline-none',
          'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
          open ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-4 scale-95 opacity-0',
        )}
      >
        {/* Bosh qism — rangli */}
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-sky-600 px-6 pt-8 pb-7 text-center text-white">
          <span aria-hidden="true" className="absolute -top-16 -left-10 h-40 w-40 rounded-full bg-white/10" />
          <span aria-hidden="true" className="absolute -right-12 -bottom-20 h-44 w-44 rounded-full bg-white/[0.07]" />

          <button
            type="button"
            onClick={onClose}
            aria-label={t(ui.login.close)}
            className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white/90 transition-colors hover:bg-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>

          <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <ShieldCheck className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <h2 id={titleId} className="relative mt-4 text-2xl font-extrabold tracking-tight">
            {t(ui.login.title)}
          </h2>
          <p id={subtitleId} className="relative mt-1 text-sm text-white/80">
            {t(ui.login.subtitle)}
          </p>
        </div>

        <form
          ref={formRef}
          onSubmit={(event) => void handleSubmit(event)}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) event.currentTarget.classList.remove('animate-shake');
          }}
          className="space-y-4 p-6"
        >
          {/* Login */}
          <div>
            <label htmlFor={loginId} className="field-label">
              {t(ui.login.username)}
            </label>
            <div className="relative">
              <User
                className={cn(
                  'pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 transition-colors',
                  hasError ? 'text-red-400' : 'text-slate-400',
                )}
                aria-hidden="true"
              />
              <input
                ref={loginInputRef}
                id={loginId}
                name="login"
                type="text"
                required
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t(ui.login.usernamePlaceholder)}
                aria-invalid={hasError || undefined}
                aria-describedby={describedBy(hasError && errorId, startsWithAt && atHintId)}
                onChange={(event) => {
                  setStartsWithAt(event.currentTarget.value.trimStart().startsWith('@'));
                  clearError();
                }}
                className={cn('field-input h-12 pl-11', hasError && 'border-red-300 bg-red-50/40')}
              />
            </div>
            {startsWithAt && (
              <p id={atHintId} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t(ui.login.usernameHint)}
              </p>
            )}
          </div>

          {/* Parol */}
          <div>
            <label htmlFor={parolId} className="field-label">
              {t(ui.login.password)}
            </label>
            <div className="relative">
              <Lock
                className={cn(
                  'pointer-events-none absolute top-1/2 left-3.5 h-[18px] w-[18px] -translate-y-1/2 transition-colors',
                  hasError ? 'text-red-400' : 'text-slate-400',
                )}
                aria-hidden="true"
              />
              <input
                ref={parolInputRef}
                id={parolId}
                name="parol"
                type={showParol ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={hasError || undefined}
                aria-describedby={describedBy(hasError && errorId, capsLock && capsId)}
                onKeyDown={onKeyState}
                onKeyUp={onKeyState}
                onBlur={() => setCapsLock(false)}
                onChange={clearError}
                className={cn('field-input h-12 pr-12 pl-11', hasError && 'border-red-300 bg-red-50/40')}
              />
              <button
                type="button"
                onClick={() => setShowParol((v) => !v)}
                aria-label={showParol ? t(ui.login.hidePassword) : t(ui.login.showPassword)}
                aria-pressed={showParol}
                className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                {showParol ? (
                  <EyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <Eye className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>
            </div>
            {capsLock && (
              <p id={capsId} className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-amber-700">
                <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t(ui.login.capsLock)}
              </p>
            )}
          </div>

          {/* Xato */}
          {message && (
            <div
              id={errorId}
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
            >
              <AlertCircle className="mt-px h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          <button
            type="submit"
            className="btn-primary h-12 w-full text-[0.9375rem] shadow-lg shadow-primary/25 disabled:cursor-wait disabled:opacity-80"
            disabled={submitting}
            aria-busy={submitting}
          >
            {submitting ? (
              <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
            {submitting ? t(ui.login.submitting) : t(ui.login.submit)}
          </button>
        </form>

        {/* Pastki eslatma */}
        <p className="border-t border-slate-100 bg-slate-50/70 px-6 py-3.5 text-center text-xs text-slate-500">
          {t(ui.login.forgot)}
        </p>
      </div>
    </div>
  );
};

export default LoginModal;
