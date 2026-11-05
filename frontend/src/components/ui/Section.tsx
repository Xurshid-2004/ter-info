import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  /** Bo'lim foni */
  tone?: 'muted' | 'surface' | 'sunken' | 'dark';
  /** Vertikal bo'shliq zichligi */
  spacing?: 'default' | 'compact';
  'aria-labelledby'?: string;
  'aria-label'?: string;
}

const tones = {
  muted: 'bg-surface-muted',
  surface: 'bg-white',
  sunken: 'bg-surface-sunken',
  dark: 'bg-primary-950 text-white',
};

const spacings = {
  default: 'py-20 md:py-28',
  compact: 'py-14 md:py-20',
};

/**
 * Sahifa bo'limi uchun yagona qobiq: bir xil vertikal ritm,
 * sticky navbar uchun `scroll-mt` va fon variantlari.
 */
const Section = ({
  id,
  children,
  className,
  tone = 'muted',
  spacing = 'default',
  ...aria
}: SectionProps) => (
  <section
    id={id}
    className={cn('scroll-mt-24', tones[tone], spacings[spacing], className)}
    {...aria}
  >
    {children}
  </section>
);

export default Section;
