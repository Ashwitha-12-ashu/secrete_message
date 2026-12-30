/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      spacing: {
        4.5: '1.125rem',
      },
      colors: {
        canvas: '#F7F5FF',
        ink: '#1E1436',
        plum: '#3B2866',
        muted: '#6B5D8C',
        amethyst: '#7C3AED',
        orchid: '#9333EA',
        lavender: '#EDE9FE',
        blush: '#EC4899',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 12px 36px -12px rgba(124, 58, 237, 0.32)',
        'glow-lg': '0 24px 70px -18px rgba(124, 58, 237, 0.28)',
        glass: '0 20px 55px -20px rgba(59, 40, 102, 0.16), inset 0 1px 0 0 rgba(255, 255, 255, 0.9)',
      },
    },
  },
  plugins: [],
};
