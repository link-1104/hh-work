/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{vue,js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          50: '#FAFAFA',
          100: '#F4F4F5',
          200: '#E4E4E7',
          300: '#D4D4D8',
          400: '#A1A1AA',
          500: '#71717A',
          600: '#52525B',
          700: '#3F3F46',
          800: '#27272A',
          900: '#18181B',
          950: '#09090B',
        },
        cdx: {
          50: '#F0F7F8',
          100: '#D9EBED',
          200: '#B0D6DB',
          700: '#185058',
          800: '#143F47',
        },
        warm: {
          50: '#FBF9F4',
          700: '#6E582C',
        },
        success: '#3F8F5C',
        warning: '#C28A2C',
        danger: '#A8453B',
        error: '#DC2626',
        hl: {
          bg: '#FEF3C7',
          border: '#C28A2C',
          deep: '#92400E',
        },
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Noto Sans SC"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', '"PingFang SC"', '"Helvetica Neue"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        'page-h1': ['1.833rem', { lineHeight: '1.3', fontWeight: '500' }],
        'admin-h1': ['20px', { lineHeight: '1.4', fontWeight: '600' }],
        'admin-body': ['14px', { lineHeight: '1.6', fontWeight: '400' }],
        'button': ['14px', { lineHeight: '1', fontWeight: '500' }],
        'table-header': ['12px', { lineHeight: '1.2', fontWeight: '600', letterSpacing: '0.04em' }],
        'badge': ['11px', { lineHeight: '1', fontWeight: '600' }],
      },
      borderRadius: {
        'xs': '2px',
        'sm': '4px',
        'DEFAULT': '6px',
        'md': '8px',
        'lg': '12px',
        'modality': '14px',
        'full': '999px',
      },
      boxShadow: {
        'subtle': '0 1px 2px rgba(15,23,42,0.04)',
        'soft': '0 4px 16px rgba(15,23,42,0.06)',
        'card-hover': '0 12px 28px rgba(24,80,88,0.08)',
        'drawer': '-16px 0 48px rgba(15,23,42,0.12)',
        'tooltip': '0 8px 24px rgba(0,0,0,0.18)',
        'focus-ink': '0 0 0 3px rgba(24,24,27,0.06)',
        'focus-cdx': '0 0 0 2px rgba(24,80,88,0.15)',
      },
      maxWidth: {
        'narrow': '720px',
        'wide': '1280px',
        'ultra': '1440px',
      },
      transitionTimingFunction: {
        'expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
    },
  },
  plugins: [],
}
