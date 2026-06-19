import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        redbin: {
          black: "#050505",
          surface: "#111111",
          soft: "#181818",
          border: "#2a2a2a",
          red: "#ef1111",
          redHover: "#ff2a2a",
          muted: "#a3a3a3",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
