#!/usr/bin/env node
/**
 * Arma una carpeta `site/` con la app lista para GitHub Pages:
 *   site/index.html          portada con enlace a la app
 *   site/<todo lo de la app>  los archivos estáticos
 *
 * Uso: node scripts/build_site.mjs [origen destino]
 *   origen:  . (defecto)
 *   destino: site (defecto)
 */
import { cpSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join, resolve, basename } from "node:path";

const ENTRY = [
  "index.html",
  "styles.css",
  "data.js",
  "manifest.webmanifest",
  "sw.js",
  "icon.svg"
];
const SUB = ["js", "icons"];

const src = resolve(process.argv[2] || ".");
const dest = resolve(process.argv[3] || "site");

if (!existsSync(join(src, "index.html"))) {
  console.error(`No existe index.html en ${src}. ¿Estás en la raíz de la app?`);
  process.exit(1);
}

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

// Archivos sueltos
for (const f of ENTRY) {
  if (!existsSync(join(src, f))) {
    console.error(`Falta ${f}`);
    process.exit(1);
  }
  cpSync(join(src, f), join(dest, f));
}

// Subcarpetas
for (const d of SUB) {
  if (existsSync(join(src, d))) {
    cpSync(join(src, d), join(dest, d), { recursive: true });
  }
}

// Portada
const manifestPath = join(dest, "manifest.webmanifest");
let name = "Guitarra paso a paso";
let shortName = "Guitarra";
let bg = "#1f6feb";
let fg = "#ffffff";
if (existsSync(manifestPath)) {
  try {
    const m = JSON.parse(readFileSync(manifestPath, "utf8"));
    if (m.name) name = m.name;
    if (m.short_name) shortName = m.short_name;
    if (m.background_color) bg = m.background_color;
    if (m.theme_color) fg = m.theme_color;
  } catch { /* ignora */ }
}

const url = new URL("../index.html", "https://example.invalid/").href;
const card = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(shortName)} — curso gratis</title>
<meta name="description" content="${esc(name)}. Cursos, ejercicios y herramientas para aprender en español, sin conexión.">
<meta name="theme-color" content="${esc(bg)}">
<link rel="icon" href="icon.svg" type="image/svg+xml">
<style>
  :root { --fg:#${fg}; --bg:${esc(bg)}; --card:#ffffff; --muted:#5b6b7b; --line:#e2e8f0; }
  * { box-sizing:border-box; }
  body {
    margin:0; min-height:100vh; display:grid; place-items:center;
    font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
    background:${esc(bg)}; color:#ffffff; padding:24px;
  }
  .card {
    max-width:560px; width:100%; background:${esc("#ffffff")}; color:#1a2733;
    border-radius:18px; padding:32px; box-shadow:0 20px 60px rgba(0,0,0,.25);
  }
  h1 { font-size:1.6rem; margin:0 0 8px; }
  p { line-height:1.55; color:${esc("#3b4a59")}; margin:0 0 20px; }
  .btns { display:flex; gap:12px; flex-wrap:wrap; }
  a.btn {
    display:inline-block; padding:12px 20px; border-radius:10px; text-decoration:none;
    font-weight:600; background:${esc(bg)}; color:#fff;
  }
  a.btn.alt { background:transparent; color:${esc(bg)}; border:2px solid ${esc(bg)}; }
  footer { margin-top:24px; font-size:.85rem; color:${esc("#6b7a8a")}; }
  code { background:${esc("#f0f4f8")}; padding:2px 6px; border-radius:4px; }
</style>
</head>
<body>
  <main class="card">
    <h1>${esc(name)}</h1>
    <p>${esc("Curso de guitarra desde cero con contenido completo: teoría en capítulos, mástil interactivo, afinador, 39 acordes, escalas en 12 tonalidades, entrenador de cambios, metrónomo, riffs y canciones. Todo funciona sin conexión.")}</p>
    <div class="btns">
      <a class="btn" href="./index.html">Abrir la app</a>
      <a class="btn alt" href="./README.md">README</a>
    </div>
    <footer>Hecho con HTML, CSS y JavaScript. PWA: funciona offline.</footer>
  </main>
</body>
</html>`;

writeFileSync(join(dest, "index.html"), card, "utf8");
console.log(`site/ generado con la app + portada (${basename(dest)})`);

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}