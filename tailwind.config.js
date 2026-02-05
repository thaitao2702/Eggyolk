/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      color: {
        primary: "#f3c614",
        secondary: "#353535",
        ['gray-400']:"#A0A0AB",
        ['gray-500']:"#70707B",
        ['gray-600']:"#51525C",
        ['gray-700']:"#3F3F46",
        ['gray-800']:"#26272B",
        ['primary-400']:"#FF805C",
        ['primary-500']:"#F75F34",
        ['primary-600']:"#D4461D",
        ['primary-700']:"#B12E02",
        ['primary-800']:"#882000",
        ['primary-900']:"#741A00",
      },
    },
  },
  plugins: [],
};
