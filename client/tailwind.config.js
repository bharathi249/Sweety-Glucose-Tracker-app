/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#17544D',
          dark: '#0E3B3E',
          light: '#229473',
        },
        secondary: {
          DEFAULT: '#4CC9A7',
          soft: '#D5E8E4',
        },
        accent: {
          DEFAULT: '#E56B55',
          soft: '#FDECE9',
        },
        medcare: {
          DEFAULT: '#F0F6F6',
          card: '#FFFFFF',
          border: '#D5E8E4',
        },
        heading: {
          DEFAULT: '#22322F',
          muted: '#556865',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(23, 84, 77, 0.08), 0 1px 4px -1px rgba(34, 50, 47, 0.05)',
      },
    },
  },
  plugins: [],
};
