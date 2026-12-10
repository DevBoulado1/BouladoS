// Gera as mídias web a partir dos originais em E:\BouladoPort (nunca publica os originais).
// Uso: node scripts/media.mjs [--skip-video]
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, "..");
const root = path.resolve(site, "..");
const out = path.join(site, "public", "media");
const cache = path.join(here, ".cache");
const skipVideo = process.argv.includes("--skip-video");

const src = {
  work: (f) => path.join(root, "referenciastrabalhos", f),
  asset: (f) => path.join(root, "referenciastrabalhos", "3d", f),
  oldWork: (f) => path.join(root, "BouladoSStudio", "assets", "work", f),
  material: (...f) => path.join(root, "referenciasImagens", "Material", ...f),
};
const nts = (...f) => src.material("Workshop Notorious", "Notorious", "Notorious", ...f);

const DUNGEON = src.work("DungeonShowcase-1.mp4");
const CHURCH = src.work("Church.mp4");
// Recorte vertical do hero no celular: 608x1080 (9:16) centrado nas mesas iluminadas do pátio.
const MOBILE_CROP = { w: 608, h: 1080, x: 1251, y: 0 };

mkdirSync(out, { recursive: true });
mkdirSync(cache, { recursive: true });

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: ["ignore", "ignore", "pipe"] });
  if (r.status !== 0) throw new Error(`${cmd} falhou: ${r.stderr?.toString().slice(-800)}`);
}

function frame(video, time, file) {
  const target = path.join(cache, file);
  run("ffmpeg", ["-y", "-v", "error", "-ss", String(time), "-i", video, "-frames:v", "1", target]);
  return target;
}

const manifest = {};

async function image(key, input, widths, { formats = ["avif", "webp"], extract, trim = false } = {}) {
  let base = sharp(input);
  // Recorte e trim materializados em buffer para que metadata() reflita o tamanho final.
  if (extract) base = sharp(await base.extract(extract).png().toBuffer());
  if (trim) base = sharp(await base.trim().png().toBuffer());
  const meta = await base.metadata();
  const usable = [...new Set(widths.map((w) => Math.min(w, meta.width)))].sort((a, b) => a - b);
  const dir = path.join(out, path.dirname(key));
  mkdirSync(dir, { recursive: true });
  for (const w of usable) {
    for (const fmt of formats) {
      const file = path.join(out, `${key}-${w}.${fmt}`);
      const pipeline = base.clone().resize({ width: w, withoutEnlargement: true });
      if (fmt === "avif") await pipeline.avif({ quality: 55, effort: 5 }).toFile(file);
      else await pipeline.webp({ quality: 80, effort: 5, alphaQuality: 90 }).toFile(file);
    }
  }
  // Miniatura para fundos desfocados (Backdrop): o navegador amplia e o blur leve termina o efeito.
  await base.clone().resize({ width: 24 }).webp({ quality: 60 }).toFile(path.join(out, `${key}-ph.webp`));
  manifest[key] = {
    src: `/media/${key}`,
    width: meta.width,
    height: meta.height,
    widths: usable,
    formats,
  };
  console.log(`img  ${key} ${meta.width}x${meta.height} -> [${usable.join(", ")}]`);
}

function video(name, input, filters, { crf264, crf9 }) {
  const mp4 = path.join(out, "video", `${name}.mp4`);
  const webm = path.join(out, "video", `${name}.webm`);
  mkdirSync(path.dirname(mp4), { recursive: true });
  run("ffmpeg", ["-y", "-v", "error", "-i", input, "-an", "-vf", filters,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf264), "-profile:v", "high",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", mp4]);
  run("ffmpeg", ["-y", "-v", "error", "-i", input, "-an", "-vf", filters,
    "-c:v", "libvpx-vp9", "-crf", String(crf9), "-b:v", "0", "-row-mt", "1",
    "-deadline", "good", "-cpu-used", "2", "-pix_fmt", "yuv420p", webm]);
  const mb = (f) => (statSync(f).size / 1048576).toFixed(2);
  console.log(`vid  ${name}: mp4 ${mb(mp4)} MB, webm ${mb(webm)} MB`);
}

// --- Quadros-pôster -------------------------------------------------------
const dungeonFrame = frame(DUNGEON, 2.5, "dungeon-poster.png");
const churchFrame = frame(CHURCH, 12.6, "church-poster.png");

// --- Hero ------------------------------------------------------------------
await image("hero/poster", dungeonFrame, [828, 1280, 1920, 2592]);
await image("hero/poster-mobile", dungeonFrame, [430, 608], {
  extract: { left: MOBILE_CROP.x, top: MOBILE_CROP.y, width: MOBILE_CROP.w, height: MOBILE_CROP.h },
});

// --- Galeria: ambientes ----------------------------------------------------
await image("work/dungeon", dungeonFrame, [640, 1024, 1600, 2400]);
await image("work/church", churchFrame, [640, 1024, 1600, 2400]);
await image("work/school-hall", src.work("SchoolHall.png"), [640, 1024, 1600, 1920]);
await image("work/theater", src.work("Theather.png"), [640, 1024, 1600, 1920]);
await image("work/poolrooms", src.work("poolroomsglare.png"), [640, 1024, 1600, 2120]);

// --- Galeria: assets 3D ----------------------------------------------------
await image("asset/pipe-organ", src.asset("OrganRenderBlender.png"), [480, 800, 968]);
await image("asset/turret-set", src.asset("TorresSimulator.png"), [640, 1024, 1600, 2048]);
await image("asset/gothic-chapel", src.asset("churchpart.png"), [480, 800, 1200]);
await image("asset/city-building-01", src.asset("citybulding1png.png"), [640, 1024, 1600]);
await image("asset/city-building-02", src.asset("citybulding2.png"), [640, 1024, 1600]);

// --- Jogos e estúdios ------------------------------------------------------
await image("game/omni-x", src.oldWork("omni-x.webp"), [480, 768]);
await image("game/roblox-podcasts", src.oldWork("roblox-podcasts.webp"), [480, 768]);
await image("game/whale-studio", src.oldWork("whale-studio.webp"), [480, 768, 1024]);
await image("game/244-studios", src.oldWork("244-studios.webp"), [480, 640]);
await image("game/crescent-moon", src.material("BannerRoblox", "bannerCrescentMoon.webp"), [480, 764]);

// --- Pessoas, persona e marcas ---------------------------------------------
await image("people/boulados", src.material("pessoas", "gabriel.webp"), [400, 800, 1254]);
await image("people/henrique", src.material("pessoas", "henrique.webp"), [400, 800]);
await image("about/banner", src.material("LogosBoulado", "Banners", "BannerX.png"), [750, 1500]);
await image("brand/wordmark", src.material("LogosBoulado", "Banners", "BouladoRedWhite.png"), [240, 480, 926], { formats: ["webp"], trim: true });
await image("brand/monogram", src.material("LogosBoulado", "RedIcon", "RedWhiteNoBackground.png"), [64, 128, 256], { formats: ["webp"], trim: true });
await image("nts/monogram", nts("monograma", "png", "NTS_sem_fundo_branco.png"), [160, 320, 640], { formats: ["webp"], trim: true });
await image("nts/notorious", nts("palavras", "png", "NOTORIOUS_sem_fundo_branco.png"), [600, 1200], { formats: ["webp"], trim: true });
await image("nts/workshop", nts("palavras", "png", "WORKSHOP_sem_fundo_branco.png"), [600, 1200], { formats: ["webp"], trim: true });

// --- Ícones e Open Graph (arquivos de convenção do app router) --------------
const appDir = path.join(site, "src", "app");
const monogramTrim = await sharp(src.material("LogosBoulado", "RedIcon", "RedWhiteNoBackground.png")).trim().png().toBuffer();
async function icon(size, file) {
  const pad = Math.round(size * 0.14);
  const inner = await sharp(monogramTrim).resize({ width: size - pad * 2, height: size - pad * 2, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const radius = Math.round(size * 0.22);
  const bg = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="#07080A"/></svg>`);
  await sharp(bg).composite([{ input: inner, gravity: "center" }]).png().toFile(path.join(appDir, file));
}
await icon(512, "icon.png");
await icon(180, "apple-icon.png");

{
  const W = 1200, H = 630;
  const photo = await sharp(dungeonFrame).resize({ width: W, height: H, fit: "cover", position: "centre" }).modulate({ brightness: 0.85 }).toBuffer();
  const shade = Buffer.from(`<svg width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#07080A" stop-opacity="0.92"/><stop offset="0.65" stop-color="#07080A" stop-opacity="0.35"/><stop offset="1" stop-color="#07080A" stop-opacity="0.1"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/><rect x="80" y="470" width="64" height="4" fill="#00B0F1"/></svg>`);
  const word = await sharp(src.material("LogosBoulado", "Banners", "BouladoRedWhite.png")).trim().resize({ width: 560 }).png().toBuffer();
  await sharp(photo).composite([{ input: shade }, { input: word, left: 72, top: 250 }]).png().toFile(path.join(appDir, "opengraph-image.png"));
}

// --- Vídeos ------------------------------------------------------------------
if (!skipVideo) {
  video("hero-desktop", DUNGEON, "fps=30,scale=1920:-2", { crf264: 20, crf9: 30 });
  video("hero-mobile", DUNGEON, `crop=${MOBILE_CROP.w}:${MOBILE_CROP.h}:${MOBILE_CROP.x}:${MOBILE_CROP.y},fps=30,scale=540:-2`, { crf264: 22, crf9: 32 });
  video("church", CHURCH, "fps=30,scale=1600:-2", { crf264: 21, crf9: 31 });
}

const manifestFile = path.join(site, "src", "data", "media.json");
mkdirSync(path.dirname(manifestFile), { recursive: true });
writeFileSync(manifestFile, JSON.stringify(manifest, null, 2) + "\n");
console.log(`manifest -> ${path.relative(site, manifestFile)} (${Object.keys(manifest).length} entradas)`);
if (!existsSync(path.join(out, "video"))) console.log("(vídeos não gerados)");
