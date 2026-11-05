import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import Container from '../ui/Container';
import { contacts } from '../../data/site';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';

/**
 * Navbar ustidagi ingichka xizmat qatori.
 *
 * Telefon va e-pochta shu yerga chiqarilgani uchun asosiy
 * navigatsiya faqat bo'limlar bilan qoladi — bu rasmiy tashkilot saytlari
 * uchun odatiy va o'qilishi oson tuzilma. Faqat `lg` dan katta ekranlarda
 * ko'rinadi: mobil qurilmada bu ma'lumotlar menyu ichida beriladi.
 */
const TopBar = () => {
  const t = useT();

  return (
  <div className="hidden border-b border-white/5 bg-primary-950 lg:block">
    <Container>
      <div className="flex h-9 items-center justify-between text-[0.8125rem]">
        <div className="flex items-center gap-6 text-white/55">
          <a
            href={contacts.address.mapHref}
            target="_blank"
            rel="noreferrer noopener"
            className="topbar-link hidden xl:inline-flex"
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t(contacts.address.line2)}
          </a>

          <span className="hidden items-center gap-1.5 xl:inline-flex" title={t(ui.common.workingHours)}>
            <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {t(contacts.workingHours)}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <a href={contacts.phone.href} className="topbar-link">
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-medium tracking-wide">{contacts.phone.display}</span>
          </a>

          <a href={contacts.email.href} className="topbar-link">
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {contacts.email.display}
          </a>
        </div>
      </div>
    </Container>
  </div>
  );
};

export default TopBar;
