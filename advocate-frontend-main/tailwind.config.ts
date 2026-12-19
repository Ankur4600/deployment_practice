import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#080808',
        surface: '#141414',
        gold: { DEFAULT: '#C5A46D', soft: 'rgba(197,164,109,0.12)' },
        ink: '#F5F2ED',
        muted: '#A5A19A',
        line: '#303030',
      },
      fontFamily: {
        heading: ['var(--font-playfair)', 'Noto Sans Devanagari', 'serif'],
        sans: ['var(--font-inter)', 'var(--font-devanagari)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'fluid-hero': ['clamp(2.125rem, 1.4rem + 3.6vw, 4.5rem)', { lineHeight: '1.1' }],
        'fluid-h2': ['clamp(1.625rem, 1.2rem + 2vw, 2.75rem)', { lineHeight: '1.2' }],
        'fluid-h3': ['clamp(1.125rem, 1rem + 0.6vw, 1.5rem)', { lineHeight: '1.3' }],
      },
      borderRadius: { card: '14px' },
      maxWidth: { content: '76rem' },
      boxShadow: { card: '0 10px 30px -12px rgba(0,0,0,0.6)' },
      screens: { xs: '375px' },
      keyframes: { loadbar: { '0%': { transform: 'translateX(-100%)' }, '100%': { transform: 'translateX(300%)' } } },
      animation: { loadbar: 'loadbar 1s ease-in-out infinite' },
    },
  },
  plugins: [],
};
export default config;
