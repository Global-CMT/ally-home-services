import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ally: {
          primary: "#1a365d",
          accent: "#2b6cb0",
          trust: "#276749",
          surface: "#f7fafc",
          muted: "#718096",
        },
      },
fontFamily: {
      sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      display: ["Georgia", "serif"],
    },
    },
  },
  plugins: [],
} satisfies Config;
