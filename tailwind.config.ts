import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#17243a", muted: "#758198", brand: "#315efb" } } },
  plugins: []
};
export default config;