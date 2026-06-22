const preset = require('@app/config/tailwind-preset');
const primeui = require('tailwindcss-primeui');

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [preset],
  content: ['./index.html', './src/**/*.{vue,ts}'],
  plugins: [primeui],
};
