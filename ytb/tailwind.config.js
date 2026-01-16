/** @type {import('tailwindcss').Config} */
const defaultTheme = require('tailwindcss/defaultTheme');
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Thêm "Roboto Mono" vào *đầu* danh sách font mono
        // Bất cứ khi nào bạn dùng class "font-mono", nó sẽ ưu tiên dùng font này
        mono: ['"Roboto Mono"', ...defaultTheme.fontFamily.mono],
      },
    },
  },
  plugins: [],
}
