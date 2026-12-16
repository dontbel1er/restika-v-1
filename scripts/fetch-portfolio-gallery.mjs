/**
 * Скачивание фотогалерей проектов портфолио.
 *
 * Оригиналы на сайте весят по 2-3 МБ (PNG 1500x1500), поэтому качаем
 * их во временную папку и ужимаем в JPEG 900 px через PowerShell
 * (scripts/resize-image.ps1) - на выходе около 100 КБ на фото.
 *
 * Запуск: node scripts/fetch-portfolio-gallery.mjs
 */
import {
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  rmSync,
} from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const IMG_DIR = resolve(ROOT, "public/img/portfolio");
const TMP = resolve(tmpdir(), "restika-gallery");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const BASE = "https://restochef.ru";

// скрипт ресайза (PowerShell + System.Drawing)
const RESIZE = resolve(__dirname, "resize-image.ps1");

/** Сколько фотографий галереи берём на проект. */
const LIMIT = 6;
/** Размер стороны итогового фото, px. */
const SIZE = 900;

const projects = JSON.parse(
  readFileSync(resolve(ROOT, "data/portfolio-projects.json"), "utf8"),
);

function resize(inFile, outFile) {
  try {
    execFileSync(
      "powershell",
      [
        "-NoProfile",
        "-File",
        RESIZE,
        "-In",
        inFile,
        "-Out",
        outFile,
        "-Size",
        String(SIZE),
      ],
      { stdio: "pipe" },
    );
    return existsSync(outFile);
  } catch {
    return false;
  }
}

let downloaded = 0;
let skipped = 0;
let failed = 0;
let total = 0;

for (const p of projects) {
  if (p.error || !p.gallery?.length) continue;
  const dir = resolve(IMG_DIR, p.slug);
  mkdirSync(dir, { recursive: true });

  const photos = p.gallery.slice(0, LIMIT);
  for (const [j, url] of photos.entries()) {
    total++;
    const name = `${String(j + 1).padStart(2, "0")}.jpg`;
    const out = resolve(dir, name);
    if (existsSync(out)) {
      skipped++;
      continue;
    }
    try {
      const res = await fetch(BASE + url, { headers: { "User-Agent": UA } });
      if (!res.ok) {
        failed++;
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());
      const real =
        (buf[0] === 0xff && buf[1] === 0xd8) ||
        (buf[0] === 0x89 && buf[1] === 0x50);
      if (!real) {
        failed++;
        continue;
      }
      mkdirSync(TMP, { recursive: true });
      const tmpIn = resolve(TMP, `raw-${total}`);
      const tmpOut = resolve(TMP, `small-${total}.jpg`);
      writeFileSync(tmpIn, buf);
      if (resize(tmpIn, tmpOut)) {
        writeFileSync(out, readFileSync(tmpOut));
      } else {
        // ресайз не удался - сохраняем оригинал как есть
        writeFileSync(out, buf);
      }
      rmSync(tmpIn, { force: true });
      rmSync(tmpOut, { force: true });
      downloaded++;
    } catch {
      failed++;
    }
    await new Promise((r) => setTimeout(r, 40));
  }
}

console.log(
  `фото: скачано ${downloaded}, уже было ${skipped}, без фото ${failed} (всего ${total})`,
);
