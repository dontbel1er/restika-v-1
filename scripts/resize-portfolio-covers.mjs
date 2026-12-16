/**
 * Ужимание обложек проектов портфолио.
 *
 * Обложки скачиваются как есть (до 2 МБ), поэтому уменьшаем их
 * до JPEG 1200 px - карточки и обложка страницы проекта этого
 * достаточно, а вес падает в несколько раз.
 *
 * Запуск: node scripts/resize-portfolio-covers.mjs
 */
import {
  readdirSync,
  readFileSync,
  writeFileSync,
  statSync,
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
const TMP = resolve(tmpdir(), "restika-covers");
const RESIZE = resolve(__dirname, "resize-image.ps1");

/** Обложки меньше этого размера не трогаем - они уже лёгкие. */
const MIN_SIZE = 150 * 1024;
/** Размер стороны итоговой обложки, px. */
const SIZE = 1200;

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

// только файлы в корне папки (обложки), без подпапок (галереи)
const covers = readdirSync(IMG_DIR).filter((f) => f.endsWith(".jpg"));

let resized = 0;
let skipped = 0;
let failed = 0;
let before = 0;
let after = 0;

for (const name of covers) {
  const file = resolve(IMG_DIR, name);
  const size = statSync(file).size;
  before += size;
  if (size < MIN_SIZE) {
    skipped++;
    after += size;
    continue;
  }
  try {
    execFileSync("mkdir", ["-p", TMP], { stdio: "pipe" });
    const tmpIn = resolve(TMP, `raw-${name}`);
    const tmpOut = resolve(TMP, `small-${name}`);
    writeFileSync(tmpIn, readFileSync(file));
    if (resize(tmpIn, tmpOut)) {
      const out = readFileSync(tmpOut);
      writeFileSync(file, out);
      after += out.length;
      resized++;
    } else {
      failed++;
      after += size;
    }
    rmSync(tmpIn, { force: true });
    rmSync(tmpOut, { force: true });
  } catch {
    failed++;
    after += size;
  }
}

console.log(
  `обложек: ${covers.length} (ужато ${resized}, пропущено ${skipped}, ошибок ${failed})`,
);
console.log(
  `вес: ${(before / 1024 / 1024).toFixed(1)} МБ → ${(after / 1024 / 1024).toFixed(1)} МБ`,
);
