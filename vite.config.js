import { defineConfig } from "vite";

export default defineConfig({
  build: {
    outDir: "dist",
    target: "es2020",
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        // Keep Three.js in its own long-cached chunk
        manualChunks: { three: ["three"] },
      },
    },
  },
});
