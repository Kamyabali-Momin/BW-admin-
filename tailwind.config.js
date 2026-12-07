export default {
  content: [
  './index.html',
  './src/**/*.{js,ts,jsx,tsx}'
],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        canvas: "#EBEEF6",
        sidebar: {
          DEFAULT: "#111113",
          hover: "#1C1C21",
          active: "#26262D",
          text: "#C9C9D0",
          border: "#2A2A30",
        },
        brand: {
          DEFAULT: "#5E4B9C",
          hover: "#4E3E85",
          soft: "#EFEBFA",
        },
        ink: {
          DEFAULT: "#1B1B2F",
          soft: "#374151",
          muted: "#6B7280",
          faint: "#9CA3AF",
        },
        line: "#E4E6EE",
        thead: "#F1F1F1",
        field: "#F5F7FB",
        sky: { soft: "#EAF2FD", ink: "#3B5BA9" },
        alert: "#F0294E",
      },
      boxShadow: {
        card: "0 1px 3px rgba(16, 24, 40, 0.06), 0 1px 2px rgba(16, 24, 40, 0.04)",
      },
    },
  },
  plugins: [],
};
