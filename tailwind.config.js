/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Lilita One"', 'cursive'],
        body: ['Nunito', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        felt: {
          50: '#f0f7f1',
          100: '#dcede6',
          200: '#b7ddc9',
          300: '#86c6a4',
          400: '#54a97e',
          500: '#358e64',
          600: '#267250',
          700: '#205b41',
          800: '#1b4836',
          900: '#163b2d',
          950: '#0b211a',
        },
        cream: {
          50: '#fdfaf3',
          100: '#faf3e1',
          200: '#f3e4bd',
          300: '#ebd08f',
          400: '#e2b95f',
          500: '#d9a13e',
          600: '#c08031',
          700: '#9a5f2a',
          800: '#7d4e28',
          900: '#684025',
        },
        brick: {
          50: '#fdf3f2',
          100: '#fbe4e2',
          200: '#f6cdc9',
          300: '#eeaaa4',
          400: '#e37e76',
          500: '#d55a52',
          600: '#c1433d',
          700: '#a13532',
          800: '#862f2d',
          900: '#702c2b',
        },
        gold: {
          300: '#fde68a',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
        },
      },
      boxShadow: {
        token: '0 3px 0 0 rgba(0,0,0,0.25)',
        card: '0 4px 0 0 rgba(0,0,0,0.18), 0 8px 24px -8px rgba(11,33,26,0.35)',
        lifted: '0 6px 0 0 rgba(0,0,0,0.18), 0 16px 32px -8px rgba(11,33,26,0.45)',
      },
      keyframes: {
        'pop-in': {
          '0%': { transform: 'scale(0.92) translateY(8px)', opacity: '0' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        'score-bump': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.25)' },
          '100%': { transform: 'scale(1)' },
        },
        'dice-roll': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        shimmer: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
      },
      animation: {
        'pop-in': 'pop-in 0.25s ease-out both',
        'score-bump': 'score-bump 0.4s ease-out',
        'dice-roll': 'dice-roll 0.5s ease-out',
        shimmer: 'shimmer 2.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
