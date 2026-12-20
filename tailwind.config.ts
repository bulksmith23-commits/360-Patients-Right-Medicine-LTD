import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"], theme: { extend: { colors: { navy: "#14243C", gold: "#E7B92E", magenta: "#C91B72", pharmacyGreen: "#21834A" } } }, plugins: [] };
export default config;