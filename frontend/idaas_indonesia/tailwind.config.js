/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Dark theme background overrides
        white: '#111A1D', // Replaces white backgrounds with dark teal-gray
        black: '#FFFFFF', // Inverts black
        
        slate: {
          50: '#0B1113',  // Darkest backgrounds
          100: '#111A1D', // Dark panels
          200: '#172327', // Borders / subtle backgrounds
          300: '#203036',
          400: '#8A9CA8', // Muted text
          500: '#A2B1BC', // Normal text
          600: '#C1CED6', // Bright text
          700: '#DFE6EC',
          800: '#F4F7F9', // Headings
          900: '#FFFFFF', // Brightest text
        },
        
        blue: {
          50: '#172327',
          100: '#203036',
          200: '#2D4148',
          300: '#8A9CA8',
          400: '#A3D900',
          500: '#B8F500',
          600: '#CCFF00', // Primary Neon Lime
          700: '#AACC00',
          800: '#88A300',
          900: '#667A00',
        },

        indigo: {
          50: '#172327',
          100: '#203036',
          200: '#2D4148',
          300: '#8A9CA8',
          400: '#8CE600',
          500: '#9EF200',
          600: '#A1E600', // Secondary Neon Lime
          700: '#80B300',
          800: '#608000',
          900: '#405A00',
        },

        emerald: {
          50: '#0B1113',
          100: '#111A1D',
          200: '#172327',
          300: '#203036',
          400: '#CCFF00',
          500: '#CCFF00',
          600: '#CCFF00',
          700: '#AACC00',
          800: '#88A300',
          900: '#667A00',
        },

        purple: {
          400: '#A1E600',
          600: '#8CE600',
        }
      }
    },
  },
  plugins: [],
}
