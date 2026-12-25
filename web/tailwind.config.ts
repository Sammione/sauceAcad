import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // Warm editorial paper
        paper: {
          DEFAULT: '#FAF7F2',
          50: '#FDFBF8',
          100: '#FAF7F2',
          200: '#F3EEE5',
          300: '#E9E2D6',
        },
        line: '#E7E0D4',
        // Deep ink for text and dark surfaces
        ink: {
          50: '#F4F4F6',
          100: '#E6E7EB',
          200: '#CBCDD4',
          300: '#A5A9B4',
          400: '#7D8291',
          500: '#5D6271',
          600: '#454A58',
          700: '#323642',
          800: '#20232C',
          900: '#14161D',
          950: '#0C0D12',
        },
        // Signature accent: paprika "sauce"
        sauce: {
          50: '#FEF3EE',
          100: '#FCE2D6',
          200: '#F9C2AA',
          300: '#F49A76',
          400: '#EE7248',
          500: '#E2552D',
          600: '#C8421F',
          700: '#A5331A',
          800: '#842B1B',
        },
        saffron: {
          50: '#FEF9EB',
          100: '#FCEFC9',
          200: '#F9DF92',
          300: '#F6CB5C',
          400: '#F4B740',
          500: '#E39B1E',
          600: '#C27812',
        },
        sage: {
          50: '#EEF6F1',
          100: '#D5EADD',
          200: '#AAD3BA',
          400: '#4E9D77',
          500: '#2F7D5B',
          600: '#246449',
          700: '#1D503B',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(20,22,29,0.04), 0 4px 16px -4px rgba(20,22,29,0.06)',
        lift: '0 2px 4px rgba(20,22,29,0.04), 0 24px 48px -16px rgba(20,22,29,0.18)',
        ring: '0 0 0 1px rgba(20,22,29,0.06)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        draw: {
          '0%': { strokeDashoffset: '400' },
          '100%': { strokeDashoffset: '0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        rise: 'rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both',
        draw: 'draw 1.4s cubic-bezier(0.6, 0, 0.2, 1) both',
        marquee: 'marquee 40s linear infinite',
        float: 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};

export default config;
