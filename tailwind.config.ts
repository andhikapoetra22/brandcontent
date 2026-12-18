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
        canvas: "#FFFFFF",
        surface: "#FFFFFF",
        subtle: "#F8FAFC",
        segment: "#F1F5F9",
        ink: "#0F172A",
        muted: "#475569",
        hairline: "#E2E8F0",
        control: "#CBD5E1",
        rail: {
          DEFAULT: "#0F5A5E",
          hover: "#0B464A",
          soft: "#F0FDFA",
          ink: "#0F5A5E",
          border: "#B5E4E8",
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
