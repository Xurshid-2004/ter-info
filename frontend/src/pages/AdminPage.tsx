import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Database,
  ExternalLink,
  Home,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import Container from '../components/ui/Container';
import BranchSectionForm from '../components/org/BranchSectionForm';
import SectionRecordsTable from '../components/org/SectionRecordsTable';
import { useSectionRecords } from '../hooks/useSectionRecords';
import { branchSectionsFor, type BranchSectionId } from '../data/branchSections';
import { orgBranches } from '../data/org';
import { ui } from '../data/ui';
import { fetchAdminStats, type AdminStats, type AuthUser } from '../lib/api';
import { useAuth } from '../lib/auth';
import { fmt, useLanguage, useT } from '../lib/i18n';
import { cn } from '../lib/cn';

/**
 * Admin sahifa (`#/admin`).
 *
 *  - Bosh admin: barcha BYOX'lar statistikasi va ma'lumotlari, Django admin panel.
 *  - BYOX admini: faqat o'z BYOX'i (backend ham shunday cheklaydi).
 *  - Boshqalar: kirish taklifi.
 */
const AdminPage = () => {
  const { user, status, isAnyAdmin } = useAuth();

  if (status === 'checking') return <Checking />;
  if (!user || !isAnyAdmin) return <NoAccess loggedIn={Boolean(user)} />;
  return <AdminDashboard user={user} />;
};

/* ------------------------------------------------------------------ *
 * Kirish yo'q / tekshirilmoqda
 * ------------------------------------------------------------------ */

const Checking = () => {
  const t = useT();
  return (
    <section className="flex min-h-[60vh] items-center justify-center bg-surface-muted">
      <p className="flex items-center gap-2 text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
        {t(ui.admin.checking)}
      </p>
    </section>
  );
};

const NoAccess = ({ loggedIn }: { loggedIn: boolean }) => {
  const t = useT();
  const { openLogin, logout } = useAuth();

  return (
    <section className="flex min-h-[70vh] items-center bg-surface-muted py-20">
      <Container size="narrow" className="text-center">
        <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary">
          <Lock className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-6 text-2xl font-bold text-slate-900 md:text-3xl">{t(ui.admin.noAccessTitle)}</h1>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          {loggedIn ? t(ui.admin.noRoleText) : t(ui.admin.noAccessText)}
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {loggedIn && (
            <button type="button" onClick={() => void logout()} className="btn-secondary">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {t(ui.auth.logout)}
            </button>
          )}
          <button type="button" onClick={() => openLogin()} className="btn-primary">
            <LogIn className="h-4 w-4" aria-hidden="true" />
            {t(ui.common.login)}
          </button>
        </div>
      </Container>
    </section>
  );
};

/* ------------------------------------------------------------------ *
 * Admin paneli
 * ------------------------------------------------------------------ */

const AdminDashboard = ({ user }: { user: AuthUser }) => {
  const t = useT();
  const { lang } = useLanguage();
  const { logout } = useAuth();

  // Bosh admin — barcha BYOX'lar, BYOX admini — faqat o'ziniki
  const scopeBranches = useMemo(
    () => (user.isAdmin ? orgBranches : orgBranches.filter((branch) => branch.id === user.branch)),
    [user],
  );
  const sections = useMemo(() => branchSectionsFor(lang), [lang]);

  const ownBranchName = orgBranches.find((branch) => branch.id === user.branch)?.name ?? '';
  const roleLabel = user.isAdmin
    ? t(ui.auth.roleAdmin)
    : fmt(t(ui.auth.roleByox), { branch: ownBranchName });

  /* --- Statistika --- */
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState(false);

  const loadStats = useCallback(async () => {
    setStatsLoading(true);
    setStatsError(false);
    try {
      setStats(await fetchAdminStats());
    } catch {
      setStatsError(true);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const countOf = (branchId: string, sectionId: BranchSectionId) =>
    stats?.branches[branchId]?.[sectionId] ?? 0;

  /* --- Ma'lumotlarni boshqarish --- */
  const [branchId, setBranchId] = useState(scopeBranches[0]?.id ?? '');
  const [sectionId, setSectionId] = useState<BranchSectionId>('rahbariyat');
  const [formOpen, setFormOpen] = useState(true);
  const branch = scopeBranches.find((item) => item.id === branchId) ?? scopeBranches[0];
  const section = sections.find((item) => item.id === sectionId) ?? sections[0];
  const data = useSectionRecords(branch?.id ?? '', section, loadStats);

  if (!branch) return null;

  return (
    <>
      {/* Sarlavha */}
      <section className="bg-primary-950 pb-12 pt-12" aria-labelledby="admin-heading">
        <Container size="wide">
          <nav aria-label={t(ui.orgPage.breadcrumb)} className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-400">
              <li>
                <a href="#/" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
                  <Home className="h-3.5 w-3.5" aria-hidden="true" />
                  {t(ui.common.home)}
                </a>
              </li>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <li className="font-medium text-white" aria-current="page">
                {t(ui.auth.adminPanel)}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <span className="badge badge-dark">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {roleLabel}
              </span>
              <h1 id="admin-heading" className="mt-4 text-3xl font-extrabold leading-tight text-white md:text-4xl">
                {t(ui.admin.welcome)}
              </h1>
              <p className="mt-3 max-w-2xl text-slate-400">
                {user.isAdmin
                  ? t(ui.admin.subtitleMain)
                  : fmt(t(ui.admin.subtitleByox), { branch: ownBranchName })}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-3">
              {user.isAdmin && (
                <a href="/admin/" target="_blank" rel="noopener" className="btn-on-dark">
                  <Database className="h-4 w-4" aria-hidden="true" />
                  {t(ui.admin.djangoAdmin)}
                  <ExternalLink className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </a>
              )}
              <button type="button" onClick={() => void logout()} className="btn-on-dark">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t(ui.auth.logout)}
              </button>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-grid bg-surface-muted py-12 md:py-16">
        <Container size="wide">
          <div className="mx-auto w-full max-w-6xl space-y-10">
            {/* Statistika */}
            <section aria-labelledby="stats-title">
              <div className="flex items-center justify-between gap-4">
                <h2 id="stats-title" className="text-xl font-bold text-slate-900">
                  {t(ui.admin.statsTitle)}
                </h2>
                <button
                  type="button"
                  onClick={() => void loadStats()}
                  disabled={statsLoading}
                  className="btn-secondary px-4 py-2"
                >
                  <RefreshCw className={cn('h-4 w-4', statsLoading && 'animate-spin')} aria-hidden="true" />
                  {t(ui.records.refresh)}
                </button>
              </div>

              {statsError && (
                <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                  {t(ui.admin.statsError)} {t(ui.branch.backendDown)}
                </p>
              )}

              <dl className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
                <div className="col-span-2 rounded-2xl border border-primary-700 bg-primary p-5 text-white shadow-lifted lg:col-span-1">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-primary-100">
                    {t(ui.admin.totalRecords)}
                  </dt>
                  <dd className="mt-2 text-4xl font-extrabold tabular-nums">{stats?.total ?? '—'}</dd>
                </div>
                {sections.map((item) => (
                  <div key={item.id} className="card p-5">
                    <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                      <item.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </dt>
                    <dd className="mt-2 text-3xl font-extrabold tabular-nums text-slate-900">
                      {stats ? (stats.sections[item.id] ?? 0) : '—'}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* BYOX × bo'lim jadvali */}
              <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card">
                <table className="w-full min-w-max text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <tr>
                      <th scope="col" className="px-4 py-3">BYOX</th>
                      {sections.map((item) => (
                        <th key={item.id} scope="col" className="px-4 py-3 text-right">
                          {item.label}
                        </th>
                      ))}
                      <th scope="col" className="px-4 py-3 text-right">{t(ui.admin.total)}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {scopeBranches.map((row) => {
                      const rowTotal = sections.reduce((sum, item) => sum + countOf(row.id, item.id), 0);
                      return (
                        <tr key={row.id} className="transition-colors hover:bg-slate-50">
                          <th scope="row" className="px-4 py-3 font-semibold text-slate-800">
                            {row.name}
                          </th>
                          {sections.map((item) => (
                            <td key={item.id} className="px-4 py-3 text-right tabular-nums text-slate-700">
                              {stats ? countOf(row.id, item.id) : '—'}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right font-bold tabular-nums text-slate-900">
                            {stats ? rowTotal : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Ma'lumotlarni boshqarish */}
            <section aria-labelledby="manage-title">
              <h2 id="manage-title" className="text-xl font-bold text-slate-900">
                {t(ui.admin.manageTitle)}
              </h2>
              <p className="mt-1 text-sm text-slate-500">{t(ui.admin.manageHint)}</p>

              {/* BYOX tanlash — faqat bosh admin uchun (BYOX admini o'zinikini ko'radi) */}
              {scopeBranches.length > 1 && (
                <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="BYOX">
                  {scopeBranches.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setBranchId(item.id)}
                      aria-pressed={item.id === branch.id}
                      className={cn(
                        'rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-200',
                        item.id === branch.id
                          ? 'bg-primary text-white'
                          : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-primary-50 hover:text-primary',
                      )}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Bo'lim tanlash */}
              <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label={t(ui.branch.directions)}>
                {sections.map((item) => {
                  const active = item.id === section.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSectionId(item.id);
                        setFormOpen(true);
                      }}
                      aria-pressed={active}
                      className={cn(
                        'card flex items-center gap-3 px-4 py-3 text-left transition-all duration-200',
                        active ? 'border-primary ring-4 ring-primary/15' : 'hover:border-primary-200',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                          active ? 'bg-primary text-white' : 'bg-primary-50 text-primary',
                        )}
                      >
                        <item.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn('block truncate text-sm font-bold', active ? 'text-primary' : 'text-slate-800')}>
                          {item.label}
                        </span>
                        <span className="text-xs tabular-nums text-slate-500">
                          {stats ? countOf(branch.id, item.id) : '—'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6">
                {formOpen ? (
                  <BranchSectionForm
                    key={`${branch.id}:${section.id}`}
                    branch={branch}
                    section={section}
                    position={sections.indexOf(section) + 1}
                    onClose={() => setFormOpen(false)}
                    onSubmit={data.create}
                  />
                ) : (
                  <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {section.title}
                  </button>
                )}

                <SectionRecordsTable
                  section={section}
                  records={data.records}
                  total={data.count}
                  hasMore={data.hasMore}
                  loading={data.loading}
                  error={data.error}
                  onRefresh={data.reload}
                  onLoadMore={data.loadMore}
                  onDelete={data.remove}
                />
              </div>
            </section>
          </div>
        </Container>
      </section>
    </>
  );
};

export default AdminPage;
