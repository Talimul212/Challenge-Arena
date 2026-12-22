/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        light: {
          ...require("daisyui/src/theming/themes")["light"],
          primary: "#0F7A47",
          "primary-content": "#ffffff",
          secondary: "#0A6AA8",
          "secondary-content": "#ffffff",
          accent: "#00BF63",
          "base-100": "#ffffff",
          "base-200": "#F4F7F5",
          "base-300": "#E3E9E6",
          "base-content": "#13201A",
        },
      },
    ],
  },
};
