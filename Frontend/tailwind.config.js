/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class", // enable dark mode via .dark class
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        sm: "640px",
        md: "768px",
        lg: "1024px",
        xl: "1280px",
        "2xl": "1536px",
      },
    },
    extend: {
      colors: {
        brand: {
          blue: "#2563eb", // pharmacy blue
          green: "#10b981", // healthy green
          gray: "#374151", // neutral gray
        },
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "slide-down": {
          "0%": { transform: "translateY(-10%)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        "slide-up": {
          "0%": { transform: "translateY(20px)", opacity: 0 },
          "100%": { transform: "translateY(0)", opacity: 1 },
        },
        "slide-left": {
          "0%": { transform: "translateX(20px)", opacity: 0 },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        "slide-right": {
          "0%": { transform: "translateX(-20px)", opacity: 0 },
          "100%": { transform: "translateX(0)", opacity: 1 },
        },
        "bg-zoom": {
          "0%": { transform: "scale(1)" },
          "100%": { transform: "scale(1.1)" },
        },
        "bg-pan": {
          "0%": { backgroundPosition: "center top" },
          "100%": { backgroundPosition: "center bottom" },
        },
        "bg-pulse": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.8s ease-out forwards",
        "slide-down": "slide-down 0.8s ease-out forwards",
        "slide-up": "slide-up 0.8s ease-out forwards",
        "slide-left": "slide-left 0.8s ease-out forwards",
        "slide-right": "slide-right 0.8s ease-out forwards",
        "bg-zoom": "bg-zoom 20s ease-in-out infinite alternate",
        "bg-pan": "bg-pan 30s linear infinite alternate",
        "bg-pulse": "bg-pulse 10s ease-in-out infinite",
      },
    },
  },
  plugins: [
    require("@tailwindcss/typography"), // 📖 for beautiful text styling
  ],
};
