import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface ContainerProps {
  children: ReactNode;
  className?: string;
  /** `wide` — tuzilma sxemasi kabi keng kontent uchun */
  size?: 'default' | 'wide' | 'narrow';
}

const widths = {
  narrow: 'max-w-3xl',
  default: 'max-w-7xl',
  wide: 'max-w-[90rem]',
};

const Container = ({ children, className, size = 'default' }: ContainerProps) => (
  <div className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', widths[size], className)}>
    {children}
  </div>
);

export default Container;
