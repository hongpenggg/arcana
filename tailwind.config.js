/** @type {import('tailwindcss').Config} */
const token = (name) => `color-mix(in srgb, var(--${name}) calc(<alpha-value> * 100%), transparent)`;

export default {
  content: ['./index.html', './*.{ts,tsx}', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ground: token('ground'),
        surface: token('surface'),
        ink: token('ink'),
        muted: token('muted'),
        accent: token('accent'),
        'accent-ink': token('accent-ink'),
        rule: token('rule'),
        'on-ground': token('on-ground'),
        'on-ground-muted': token('on-ground-muted'),
        gold: '#e3c27a',
      },
      fontFamily: {
        display: 'var(--font-display)',
        sans: ['Lato', 'system-ui', 'sans-serif'],
        serif: ['Cinzel', 'serif'],
      },
      // Type scale: nothing renders below 13px.
      fontSize: {
        xs: ['0.8125rem', '1.25rem'],
        sm: ['0.9375rem', '1.5rem'],
        base: ['1rem', '1.625rem'],
        lg: ['1.1875rem', '1.75rem'],
        xl: ['1.4375rem', '1.875rem'],
        '2xl': ['1.75rem', '2.125rem'],
        '3xl': ['2.25rem', '2.625rem'],
        '4xl': ['3rem', '3.375rem'],
        '5xl': ['4rem', '4.25rem'],
      },
      maxWidth: { page: '75rem', reading: '68ch' },
      minHeight: { touch: '2.75rem' },
      minWidth: { touch: '2.75rem' },
    },
  },
  plugins: [],
};
