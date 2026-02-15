/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  theme: {
    extend: {
      colors: {
        ink: '#07090d',
        carbon: '#0d1017',
        slate: '#121621',
        mist: '#a2acc3',
        neon: '#63e4ff',
        pulse: '#8b5bff',
        ion: '#2b4bff'
      },
      boxShadow: {
        glow: '0 0 24px rgba(99, 228, 255, 0.35)',
        soft: '0 22px 60px rgba(7, 9, 13, 0.6)'
      },
      fontFamily: {
        display: ['Space Grotesk', 'IBM Plex Sans', 'Segoe UI', 'sans-serif'],
        body: ['IBM Plex Sans', 'Space Grotesk', 'Segoe UI', 'sans-serif']
      }
    }
  },
  plugins: []
};
