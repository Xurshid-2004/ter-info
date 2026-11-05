import { useMemo } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import Logo from '../ui/Logo';
import Container from '../ui/Container';
import { footerLinksFor, ROUTES } from '../../data/navigation';
import { contacts, legalLinks, site, socialLinks } from '../../data/site';
import { orgBranches } from '../../data/org';
import { ui } from '../../data/ui';
import { useLanguage, useT } from '../../lib/i18n';

const Footer = () => {
  const t = useT();
  const { lang } = useLanguage();
  const footerLinks = useMemo(() => footerLinksFor(lang), [lang]);

  return (
  <footer className="relative bg-primary-950 text-slate-300" role="contentinfo">
    <div className="h-1 w-full bg-gradient-to-r from-primary via-accent to-primary" aria-hidden="true" />

    <Container className="pb-8 pt-16">
      <div className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-12">
        {/* Brend */}
        <div className="space-y-5 lg:col-span-4">
          <Logo size="md" variant="dark" />
          <p className="text-lg font-bold leading-tight text-white">{t(site.name)}</p>
          <p className="text-sm leading-relaxed text-slate-400">{t(site.about)}</p>

          <div className="flex gap-2 pt-1" aria-label={t(ui.footer.social)}>
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-slate-400 ring-1 ring-white/10 transition-all duration-300 hover:-translate-y-1 hover:bg-primary hover:text-white hover:ring-primary"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {/* Havolalar */}
        <nav className="lg:col-span-2" aria-label={t(ui.footer.quickLinks)}>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
            {t(ui.footer.quickLinks)}
          </h2>
          <ul className="space-y-3">
            {footerLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="footer-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Tuzilmalar */}
        <nav className="lg:col-span-3" aria-label={t(ui.common.orgStructures)}>
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
            {t(ui.common.orgStructures)}
          </h2>
          <ul className="space-y-3">
            {orgBranches.map((branch) => (
              <li key={branch.id}>
                <a href={`#${ROUTES.orgBranch(branch.id)}`} className="footer-link">
                  {branch.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Aloqa */}
        <div className="lg:col-span-3">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wider text-white">
            {t(ui.footer.contact)}
          </h2>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <address className="not-italic leading-relaxed text-slate-400">
                {t(contacts.address.line1)}
                <br />
                {t(contacts.address.line2)}
              </address>
            </li>
            <li className="flex gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={contacts.phone.href} className="text-slate-400 transition-colors hover:text-white">
                {contacts.phone.display}
              </a>
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <a href={contacts.email.href} className="text-slate-400 transition-colors hover:text-white">
                {contacts.email.display}
              </a>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <span className="text-slate-400">{t(contacts.workingHours)}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm text-slate-500 md:flex-row">
        <p className="text-center md:text-left">
          &copy; {site.copyrightYear} {t(site.name)}. {t(ui.footer.rights)}
        </p>
        <div className="flex gap-6">
          {legalLinks.map((link) => (
            <a
              key={link.label.uz}
              href={link.href}
              className="transition-colors hover:text-white"
            >
              {t(link.label)}
            </a>
          ))}
        </div>
      </div>
    </Container>
  </footer>
  );
};

export default Footer;
