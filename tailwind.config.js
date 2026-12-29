/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Cream palette (backgrounds)
        cream: {
          50: '#FDFCF9',       // Lightest cream
          100: '#FAF6EA',      // Page background
          200: '#F3ECD6',      // Surface/cards alternative
          300: '#EBE3C8',      // Subtle borders
          400: '#DCD3B8',      // Dividers/borders
          500: '#C9BEA3',      // Muted elements
        },
        // Green palette (primary actions, headers, accents)
        primary: {
          50: '#F0F9F3',       // Very light green tint
          100: '#D9F0E0',      // Light accent
          200: '#B3E1C1',      // Light green
          300: '#8DD2A2',      // Medium light
          400: '#67C383',      // Accent green
          500: '#2F6B3C',      // PRIMARY GREEN (buttons, links)
          600: '#275A32',      // Darker green
          700: '#1F4D2B',      // DARK GREEN (headings, hover, footer)
          800: '#173D22',      // Very dark
          900: '#0F2D18',      // Deepest green
        },
        // Same green as "primary", so every page matches
        green: {
          50: '#F0F9F3', 100: '#DDF1E3', 200: '#B9E0C4', 300: '#8DCBA0', 400: '#5BAA74',
          500: '#3F8B56', 600: '#2F6B3C', 700: '#275A32', 800: '#1F4D2B', 900: '#173D22',
        },
        // Grays with a soft leaf tone
        gray: {
          50: '#F8FAF6', 100: '#F0F3EC', 200: '#E3E8DE', 300: '#CDD5C8', 400: '#929E90',
          500: '#616C61', 600: '#4C574E', 700: '#39433B', 800: '#273029', 900: '#19221C',
        },
        accent: {
          light: '#7FB685',    // Light green (badges, highlights)
          DEFAULT: '#2F6B3C',  // Same as primary-500
          dark: '#1F4D2B',     // Same as primary-700
        },
        text: {
          DEFAULT: '#1E2A22',  // Dark text
          muted: '#5C6B5F',    // Muted text
          light: '#8A9690',    // Light text
        },
        border: {
          DEFAULT: '#DCD3B8',  // Border color
          light: '#EBE3C8',    // Light border
          dark: '#C9BEA3',     // Dark border
        },
        // Keep secondary for gray tones
        secondary: {
          50: '#FDFCF9',
          100: '#F3ECD6',
          200: '#DCD3B8',
          300: '#C9BEA3',
          400: '#8A9690',
          500: '#5C6B5F',
          600: '#4A554E',
          700: '#3A433E',
          800: '#2A312D',
          900: '#1E2A22',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      borderRadius: {
        md: '0.5rem',
        lg: '0.75rem',
        xl: '1rem',
        '2xl': '1.25rem',
      },
      boxShadow: {
        sm: '0 1px 2px rgba(23, 61, 34, 0.06)',
        DEFAULT: '0 1px 2px rgba(23, 61, 34, 0.05), 0 4px 14px rgba(23, 61, 34, 0.06)',
        md: '0 1px 3px rgba(23, 61, 34, 0.05), 0 6px 20px rgba(23, 61, 34, 0.07)',
        lg: '0 2px 4px rgba(23, 61, 34, 0.05), 0 12px 30px rgba(23, 61, 34, 0.11)',
        xl: '0 4px 8px rgba(23, 61, 34, 0.05), 0 20px 44px rgba(23, 61, 34, 0.15)',
        '2xl': '0 28px 64px rgba(23, 61, 34, 0.22)',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '2rem',
          lg: '4rem',
          xl: '5rem',
          '2xl': '6rem',
        },
      },
    },
  },
  plugins: [],
}
