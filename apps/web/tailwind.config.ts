import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      animation: {
        flash: "flash 0.5s ease-in-out",
      },
      keyframes: {
        flash: {
          "0%, 100%": { backgroundColor: "#000000" },
          "50%": { backgroundColor: "#ffffff" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
