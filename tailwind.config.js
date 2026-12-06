/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: '#07040f',
        plumcard: '#130d24',
        aurora: '#a855f7',
        coral: '#fb7185',
        solargold: '#fbbf24',
        mint: '#2dd4bf',
      },
      boxShadow: {
        glow: '0 0 32px rgba(244, 63, 94, 0.28)',
        'glow-violet': '0 0 30px rgba(168, 85, 247, 0.30)',
        'glow-emerald': '0 0 26px rgba(45, 212, 191, 0.28)',
        'glow-danger': '0 0 28px rgba(239, 68, 68, 0.42)',
      },
    },
  },
  plugins: [],
};
