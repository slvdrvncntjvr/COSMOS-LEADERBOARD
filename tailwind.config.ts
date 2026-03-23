import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gdg: {
          blue:   "#4285F4",
          red:    "#EA4335",
          yellow: "#FBBC04",
          green:  "#34A853",
        },
        dark: {
          900: "#080C14",
          800: "#0D1321",
          700: "#111827",
          600: "#1a2236",
          500: "#232d3f",
        }
      },
      fontFamily: {
        google: ["Google Sans", "Inter", "sans-serif"],
        inter:  ["Inter", "sans-serif"],
      },
      backgroundImage: {
        "gdg-gradient": "linear-gradient(135deg, #4285F4 0%, #34A853 50%, #FBBC04 100%)",
        "dark-gradient": "linear-gradient(180deg, #080C14 0%, #0D1321 100%)",
      },
      boxShadow: {
        "gdg-blue":   "0 0 30px rgba(66, 133, 244, 0.3)",
        "gdg-red":    "0 0 30px rgba(234, 67, 53, 0.3)",
        "gdg-yellow": "0 0 30px rgba(251, 188, 4, 0.3)",
        "gdg-green":  "0 0 30px rgba(52, 168, 83, 0.3)",
        "glass":      "0 8px 32px rgba(0, 0, 0, 0.4)",
        "podium":     "0 20px 60px rgba(66, 133, 244, 0.25)",
      },
      animation: {
        "float":       "float 6s ease-in-out infinite",
        "pulse-slow":  "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "rank-in":     "rankIn 0.5s ease-out forwards",
        "shimmer":     "shimmer 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-10px)" },
        },
        rankIn: {
          "0%":   { opacity: "0", transform: "translateX(-20px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
}

export default config
