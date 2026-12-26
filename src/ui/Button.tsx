import type { ButtonHTMLAttributes } from 'react';

export type ButtonVariant = 'primary' | 'quiet' | 'danger';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink border-on-ground/60 hover:brightness-110',
  quiet: 'bg-surface text-ink border-rule hover:border-muted',
  danger: 'bg-[#8f1d16] text-white border-white/70 hover:brightness-110',
};

/** Shared classes, so links that act as buttons look the same. */
export const buttonClass = (variant: ButtonVariant = 'primary', extra = ''): string =>
  [
    'inline-flex min-h-touch min-w-touch items-center justify-center gap-2 rounded-md border px-5 py-2',
    'text-base font-bold transition-[filter,border-color] disabled:cursor-not-allowed disabled:opacity-60',
    VARIANTS[variant],
    extra,
  ]
    .filter(Boolean)
    .join(' ');

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, className)} {...rest} />;
}
