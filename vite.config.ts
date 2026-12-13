import { defineConfig } from "vite";
import dts from "vite-plugin-dts";
import { builtinModules } from "node:module";

// Psi 作为 Node/TS 库发布：用 Vite library mode 打包 dist，
// 并用 vite-plugin-dts 生成 .d.ts 类型声明。
export default defineConfig({
  plugins: [
    dts({
      entryRoot: "src",
      outDirs: ["dist"],
      include: ["src"],
    }),
  ],
  build: {
    outDir: "dist",
    sourcemap: true,
    minify: false,
    lib: {
      entry: "src/index.ts",
      formats: ["es"],
      fileName: "index",
    },
    rollupOptions: {
      // Node 内置模块与第三方依赖均不打包，保持外部引用
      external: [...builtinModules, ...builtinModules.map((m) => `node:${m}`), "dotenv/config"],
    },
  },
});
