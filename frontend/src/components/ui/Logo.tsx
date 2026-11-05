import logoImage from '../../assets/uz-railway-logo.png';
import { cn } from '../../lib/cn';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTitle?: boolean;
  /** `short` — kirillcha «ТЭР» qisqartmasi (navbar uchun) */
  titleVariant?: 'full' | 'short';
  variant?: 'light' | 'dark';
  className?: string;
}

const sizeMap = {
  sm: { image: 'h-11', title: 'text-xs md:text-sm', short: 'text-2xl' },
  md: { image: 'h-14', title: 'text-sm md:text-[0.95rem]', short: 'text-3xl' },
  lg: { image: 'h-16', title: 'text-base md:text-lg', short: 'text-4xl' },
};

const Logo = ({
  size = 'md',
  showTitle = false,
  titleVariant = 'full',
  variant = 'light',
  className,
}: LogoProps) => {
  const sizes = sizeMap[size];
  const isDark = variant === 'dark';

  return (
    <div className={cn('group flex items-center gap-3', className)}>
      {/*
        Rasmiy emblema (railway.uz) — shaffof fonli PNG, shu sababli hech qanday
        blend yoki oq "plastinka" kerak emas: oq navbarda ham, qorong'i footerda
        ham to'g'ri ko'rinadi.
      */}
      <div className="flex shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105">
        <img
          src={logoImage}
          alt="O'zbekiston Temir Yo'llari rasmiy belgisi"
          className={cn(sizes.image, 'w-auto object-contain')}
          width={145}
          height={192}
        />
      </div>

      {showTitle &&
        (titleVariant === 'short' ? (
          // «O'zbekiston Temir Yo'llari» ning kirillcha qisqartmasi
          <span
            className={cn(
              sizes.short,
              'font-extrabold leading-none tracking-[0.18em]',
              isDark ? 'text-white' : 'text-primary',
            )}
            lang="uz-Cyrl"
          >
            ТЭР
          </span>
        ) : (
          <span
            className={cn(
              sizes.title,
              'hidden font-extrabold leading-tight tracking-tight sm:block',
              isDark ? 'text-white' : 'text-slate-900',
            )}
          >
            O&apos;zbekiston
            <br className="hidden lg:block" />{' '}
            <span className={isDark ? 'text-accent' : 'text-primary'}>Temir Yo&apos;llari</span>
          </span>
        ))}
    </div>
  );
};

export default Logo;
