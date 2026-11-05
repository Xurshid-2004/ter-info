import { ArrowLeft, Compass } from 'lucide-react';
import Container from '../components/ui/Container';
import { ROUTES } from '../data/navigation';
import { ui } from '../data/ui';
import { useT } from '../lib/i18n';

const NotFoundPage = () => {
  const t = useT();

  return (
  <section className="flex min-h-[70vh] items-center bg-surface-muted py-20">
    <Container size="narrow" className="text-center">
      <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary">
        <Compass className="h-7 w-7" aria-hidden="true" />
      </span>

      <p className="mt-8 text-6xl font-extrabold tracking-tight text-primary">404</p>

      <h1 className="mt-4 text-2xl font-bold text-slate-900 md:text-3xl">{t(ui.common.pageNotFound)}</h1>

      <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
        {t(ui.notFound.text)}
      </p>

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        <a href="#/" className="btn-primary group">
          <ArrowLeft
            className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1"
            aria-hidden="true"
          />
          {t(ui.notFound.backHome)}
        </a>
        <a href={`#${ROUTES.org}`} className="btn-secondary">
          {t(ui.common.orgStructures)}
        </a>
      </div>
    </Container>
  </section>
  );
};

export default NotFoundPage;
