import { cn } from '../../lib/cn';

interface SectionHeadingProps {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
  tone?: 'light' | 'dark';
  className?: string;
}

const SectionHeading = ({
  id,
  eyebrow,
  title,
  description,
  align = 'center',
  tone = 'light',
  className,
}: SectionHeadingProps) => (
  <div
    className={cn(
      'reveal max-w-2xl',
      align === 'center' ? 'mx-auto text-center' : 'text-left',
      className,
    )}
  >
    {eyebrow && (
      <span
        className={cn(
          'mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]',
          tone === 'dark' ? 'text-accent' : 'text-primary',
        )}
      >
        <span
          className={cn('h-px w-6', tone === 'dark' ? 'bg-accent' : 'bg-primary')}
          aria-hidden="true"
        />
        {eyebrow}
      </span>
    )}

    <h2
      id={id}
      className={cn(
        'text-3xl font-bold leading-tight md:text-4xl',
        tone === 'dark' ? 'text-white' : 'text-slate-900',
      )}
    >
      {title}
    </h2>

    {description && (
      <p
        className={cn(
          'mt-4 text-base leading-relaxed md:text-lg',
          tone === 'dark' ? 'text-slate-300' : 'text-slate-600',
        )}
      >
        {description}
      </p>
    )}
  </div>
);

export default SectionHeading;
