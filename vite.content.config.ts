import { defineConfig } from "vite";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Builds content.ts as a self-contained IIFE — Chrome content_scripts cannot use ES modules.
export default defineConfig({
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: false, // don't wipe the main build output
    rollupOptions: {
      input: resolve(__dirname, "src/content/content.ts"),
      output: {
        format: "iife",
        entryFileNames: "content/content.js",
        inlineDynamicImports: true,
      },
    },
    target: "esnext",
    minify: "esbuild",
    sourcemap: "inline",
  },
});
