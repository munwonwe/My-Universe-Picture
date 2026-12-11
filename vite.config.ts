import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "/My-Universe-Picture/",
  plugins: [react()],
  server: { port: 5173, strictPort: true, host: "0.0.0.0" },
  preview: { port: 5174, strictPort: true },
  build: { license: { fileName: "THIRD_PARTY_NOTICES.md" } },
});
