import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0F172A",
        surface: "#1E293B",
        primary: "#2563EB",
        secondary: "#7C3AED",
        accent: "#06B6D4",
        success: "#10B981",
        text: "#F8FAFC",
        muted: "#94A3B8"
      },
      boxShadow: {
        soft: "0 24px 80px rgba(2, 6, 23, 0.28)"
      }
    }
  },
  plugins: []
} satisfies Config;
