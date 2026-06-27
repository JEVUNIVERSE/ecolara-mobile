/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // EcoLara custom colors for easy use in className props
        eco: {
          dark: '#0D2818', // Main background
          card: '#1a3a28', // Card surfaces
          input: '#102010', // Input fields
          head: '#0a1f10', // Header bar
        },
      },
    },
  },
  plugins: [],
};
