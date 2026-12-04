/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#F6F8FC',
          deep: '#EDF0F6',
        },
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#17191D',
          soft: '#3D424B',
          muted: '#666E7C',
        },
        line: {
          DEFAULT: '#E3E6EB',
          strong: '#CFD4DD',
        },
        brand: {
          50: '#EEF1FE',
          100: '#DFE5FD',
          200: '#C2CCFA',
          300: '#9BAAF4',
          400: '#7389EE',
          500: '#405FE8',
          600: '#3550CC',
          700: '#2B43A8',
          800: '#26398A',
          900: '#22316E',
        },
        action: {
          DEFAULT: '#263B59',
          hover: '#344E73',
          soft: '#F0F3F8',
        },
        ice: {
          50: '#F2F7FD',
          100: '#E5EFFA',
          200: '#C9DEF4',
          300: '#A6C9EA',
          400: '#7FAFD9',
          500: '#5F8FBF',
          600: '#4A749F',
          700: '#395C7E',
        },
        steel: {
          50: '#F4F6F9',
          100: '#E9EDF3',
          200: '#D6DDE8',
          300: '#B8C3D4',
          400: '#93A1B7',
          500: '#738198',
          600: '#5A677D',
          700: '#485363',
          800: '#3B4452',
          900: '#323945',
        },
        sidebar: {
          DEFAULT: '#15171C',
          soft: '#1B1E25',
          line: '#282C35',
          ink: '#E9EBF0',
          muted: '#8D95A5',
        },
        landing: {
          warm: '#F7F8FB',
          ink: '#0E1320',
          muted: '#5C6675',
          line: '#E6E8EF',
          accent: {
            DEFAULT: '#263B59',
            deep: '#344E73',
            soft: '#EDF1F6',
          },
          navy: {
            DEFAULT: '#0A1020',
            soft: '#101A30',
            line: '#24304A',
            ink: '#F2F5FA',
            muted: '#93A2BC',
          },
          orange: '#FF6A3D',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '"SF Pro Text"',
          '"Segoe UI Variable Text"',
          '"Segoe UI"',
          '"Helvetica Neue"',
          '"PingFang SC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          'system-ui',
          'sans-serif',
        ],
        mono: [
          '"JetBrains Mono"',
          '"SFMono-Regular"',
          '"Cascadia Mono"',
          '"Roboto Mono"',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
      borderRadius: {
        control: '5px',
        panel: '8px',
      },
      boxShadow: {
        pop: '0 12px 32px rgba(23, 25, 29, 0.12)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.24s cubic-bezier(0.22, 1, 0.36, 1) both',
        'fade-in': 'fade-in 0.18s ease-out both',
      },
    },
  },
  plugins: [],
}
