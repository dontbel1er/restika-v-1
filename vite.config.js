import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Каждая сборка получает уникальный id: service worker меняется побайтно,
 * поэтому браузер переустанавливает его и вычищает старые кэши,
 * а страница проверяет /version.json и сама перезагружается.
 */
function buildStamp() {
  let id = null;
  return {
    name: "restika-build-stamp",
    apply: "build",
    closeBundle() {
      const root = process.cwd();
      const dist = resolve(root, "dist");
      id = Date.now().toString(36);
      const sw = readFileSync(resolve(root, "public/sw.js"), "utf-8").replace(
        /const VERSION = '[^']+'/,
        `const VERSION = 'restika-${id}'`,
      );
      writeFileSync(resolve(dist, "sw.js"), sw);

      // подставляем id сборки прямо в index.html (meta build-id) - по нему
      // страница понимает, что на сервере появилась новая версия, и тихо
      // перезагружается сама (уведомление о сборке убрано)
      const html = readFileSync(resolve(dist, "index.html"), "utf-8").replace(
        /<!--BUILD_ID-->/g,
        id,
      );
      writeFileSync(resolve(dist, "index.html"), html);

      writeFileSync(
        resolve(dist, "version.json"),
        JSON.stringify({ id, builtAt: new Date().toISOString() }),
      );
      console.log(`\n  build stamp: restika-${id}`);
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    buildStamp(),
    {
      // в dev-режиме тоже отдаём version.json, чтобы проверка обновлений работала
      name: "restika-dev-version",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.split("?")[0] === "/version.json") {
            res.setHeader("Content-Type", "application/json");
            res.setHeader("Cache-Control", "no-store");
            res.end(
              JSON.stringify({ id: "dev", builtAt: new Date().toISOString() }),
            );
            return;
          }
          next();
        });
      },
    },
  ],
  server: { port: 5175, host: "127.0.0.1" },
});
