import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");

await rm(distDir, { recursive: true, force: true });
await mkdir(distDir, { recursive: true });

await esbuild.build({
  entryPoints: [path.join(rootDir, "src", "main.tsx")],
  bundle: true,
  format: "iife",
  jsx: "automatic",
  minify: true,
  outfile: path.join(distDir, "app.js"),
  platform: "browser",
  sourcemap: false,
  target: ["es2020"]
});

const htmlTemplate = await readFile(path.join(rootDir, "index.html"), "utf8");
await writeFile(
  path.join(distDir, "index.html"),
  htmlTemplate.replace("%SCRIPT_PATH%", "./app.js"),
  "utf8"
);
