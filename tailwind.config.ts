import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#FAF9F6",
        surface: "#FFFFFF",
        subtle: "#F3F2EE",
        segment: "#EAE8E2",
        ink: "#18181B",
        muted: "#52525B",
        hairline: "#E7E5DF",
        control: "#C9C6BE",
        rail: {
          DEFAULT: "#0F5D66",
          hover: "#0B4A52",
          soft: "#EAF5F6",
          ink: "#0B4A52",
          border: "#BEDEE2",
        },
      },
      fontFamily: {
        sans: [
          "'Plus Jakarta Sans Variable'",
          "'Plus Jakarta Sans'",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
