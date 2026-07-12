/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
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
      },
      fontFamily: {
        sans: ['"PingFang SC"', '"Noto Sans SC"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Inter', '"PingFang SC"', '"Helvetica Neue"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        'display-lg': ['2.25rem', { lineHeight: '2.75rem', fontWeight: '600' }],
        'display-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'display-sm': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'body-md': ['0.938rem', { lineHeight: '1.5rem' }],
        'body-sm': ['0.813rem', { lineHeight: '1.25rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      borderRadius: {
        'sm': '6px',
        'md': '8px',
        'lg': '12px',
        'xl': '16px',
      },
      boxShadow: {
        'card': '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04)',
        'dialog': '0 20px 60px rgba(0,0,0,0.12), 0 8px 20px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
