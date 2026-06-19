import { defineConfig, Plugin } from "vite";
import { resolve } from "path";

const removeCrossoriginFromLinks: Plugin = {
  name: "remove-crossorigin-from-links",
  transformIndexHtml(html) {
    return html.replace(/(<link\b[^>]*?) crossorigin\b/g, "$1");
  },
};

export default defineConfig({
  plugins: [removeCrossoriginFromLinks],
  root: resolve(__dirname, "src"),
  base: "./",
  build: {
    outDir: resolve(__dirname, "dist"),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "src/popup/popup.html"),
        options: resolve(__dirname, "src/options/options.html"),
        "service-worker": resolve(__dirname, "src/background/service-worker.ts"),
      },
      output: {
        entryFileNames: (chunk) => {
          if (chunk.name === "service-worker") return "background/service-worker.js";
          return "[name]/[name].js";
        },
        chunkFileNames: "shared/[name].js",
        assetFileNames: (asset) => {
          if (asset.name?.endsWith(".css")) {
            const name = asset.name.replace(".css", "");
            return `${name}/${name}.css`;
          }
          return "assets/[name][extname]";
        },
      },
    },
    target: "esnext",
    minify: "esbuild",
    sourcemap: "inline",
  },
  publicDir: resolve(__dirname, "public"),
});
