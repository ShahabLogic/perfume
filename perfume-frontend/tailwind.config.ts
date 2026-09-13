import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bottle: {
          DEFAULT: '#152420',
          light: '#1F362F',
        },
        parchment: '#EDE7D9',
        brass: {
          DEFAULT: '#B08D4F',
          light: '#D2B77F',
        },
        wine: '#5C2438',
        ink: '#211D18',
      },
      fontFamily: {
        display: ['var(--font-fraunces)', 'serif'],
        body: ['var(--font-worksans)', 'sans-serif'],
      },
      letterSpacing: {
        wideish: '0.03em',
      },
    },
  },
  plugins: [],
};

export default config;
