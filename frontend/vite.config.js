
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// ==========================================
// VITE CONFIGURATION
// Keeps the standard React development server
// without the additional Vite DevTools dock.
// ==========================================

export default defineConfig({
  plugins: [react()],
});
