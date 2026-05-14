/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        papyrus: '#F5E6C8',
        mahogany: {
          DEFAULT: '#2C1810',
          light: '#3D2218',
        },
        gold: {
          DEFAULT: '#C9A84C',
          dim: '#9A7A34',
          glow: 'rgba(201, 168, 76, 0.25)',
        },
        lapis: {
          DEFAULT: '#1B4F8A',
          dim: '#143D6B',
        },
      },
      fontFamily: {
        display: ['Philosopher', 'serif'],
        body: ['Inter', '"Segoe UI"', 'Arial', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Courier New"', 'monospace'],
      },
      borderRadius: {
        card: '12px',
        btn: '8px',
        badge: '999px',
      },
      boxShadow: {
        panel: '0 8px 32px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
}
