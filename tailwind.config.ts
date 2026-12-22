import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#3E63DD',
          dark: '#3151BE',
          soft: '#EDF1FC',
        },
        mint: {
          DEFAULT: '#CDEFC2',
          dark: '#2F6F44',
          soft: '#EAF8E6',
        },
        lavender: {
          DEFAULT: '#E9EEFA',
          soft: '#F3F6FD',
        },
        navy: '#1E293B',
        surface: '#FFFFFF',
        background: '#F7F9FC',
        muted: '#64748B',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
