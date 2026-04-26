import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#0c1220",
        panel: "#121b30",
        panelSoft: "#17223a",
        border: "#243352",
        brand: "#3b82f6",
        human: "#f59e0b",
        approval: "#8b5cf6",
        data: "#06b6d4",
        success: "#10b981",
      },
      fontFamily: {
        sans: ["PingFang SC", "Noto Sans SC", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(59,130,246,0.22), 0 18px 40px rgba(8,15,32,0.28)",
      },
    },
  },
  plugins: [],
} satisfies Config;
