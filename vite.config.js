import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // GitHub repository must be named "image-compressor" for this Pages setup.
  base: process.env.GITHUB_ACTIONS ? "/image-compressor/" : "/",
});
