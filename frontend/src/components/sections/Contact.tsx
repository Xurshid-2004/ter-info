import type { CSSProperties, ReactNode } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import Section from '../ui/Section';
import Container from '../ui/Container';
import SectionHeading from '../ui/SectionHeading';
import { contacts } from '../../data/site';
import { ui } from '../../data/ui';
import { useT } from '../../lib/i18n';

const Contact = () => {
  const t = useT();

  return (
  <Section id="aloqa" tone="muted" aria-labelledby="contact-heading">
    <Container>
      <SectionHeading
        id="contact-heading"
        eyebrow={t(ui.contact.eyebrow)}
        title={t(ui.contact.title)}
        description={t(ui.contact.description)}
      />

      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <ContactCard icon={<MapPin />} title={t(ui.contact.address)} delay={0}>
          <a
            href={contacts.address.mapHref}
            target="_blank"
            rel="noreferrer noopener"
            className="not-italic leading-relaxed text-slate-600 transition-colors hover:text-primary"
          >
            {t(contacts.address.line1)}
            <br />
            {t(contacts.address.line2)}
          </a>
        </ContactCard>

        <ContactCard icon={<Phone />} title={t(ui.contact.phone)} delay={90}>
          <a
            href={contacts.phone.href}
            className="text-slate-600 transition-colors hover:text-primary"
          >
            {contacts.phone.display}
          </a>
        </ContactCard>

        <ContactCard icon={<Mail />} title={t(ui.contact.email)} delay={180}>
          <a
            href={contacts.email.href}
            className="break-all text-slate-600 transition-colors hover:text-primary"
          >
            {contacts.email.display}
          </a>
        </ContactCard>

        <ContactCard icon={<Clock />} title={t(ui.common.workingHours)} delay={270}>
          <span className="text-slate-600">{t(contacts.workingHours)}</span>
        </ContactCard>
      </div>
    </Container>
  </Section>
  );
};

interface ContactCardProps {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  delay: number;
}

const ContactCard = ({ icon, title, children, delay }: ContactCardProps) => (
  <div
    className="card card-hover reveal group p-7"
    style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
  >
    <span
      className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary transition-colors duration-300 [&_svg]:h-5 [&_svg]:w-5 group-hover:bg-primary group-hover:text-white"
      aria-hidden="true"
    >
      {icon}
    </span>
    <h3 className="mt-5 font-bold text-slate-900">{title}</h3>
    <div className="mt-2 text-sm">{children}</div>
  </div>
);

export default Contact;
