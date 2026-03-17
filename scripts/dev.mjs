import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const host = process.env.HOST ?? "127.0.0.1";
const port = Number(process.env.PORT ?? "3000");

await mkdir(distDir, { recursive: true });

const htmlTemplate = await readFile(path.join(rootDir, "index.html"), "utf8");
await writeFile(
  path.join(distDir, "index.html"),
  htmlTemplate.replace("%SCRIPT_PATH%", "./app.js"),
  "utf8"
);

const context = await esbuild.context({
  entryPoints: [path.join(rootDir, "src", "main.tsx")],
  bundle: true,
  format: "iife",
  jsx: "automatic",
  outfile: path.join(distDir, "app.js"),
  platform: "browser",
  sourcemap: true,
  target: ["es2020"]
});

await context.watch();
const server = await context.serve({
  servedir: distDir,
  host,
  port
});

console.log(`Dev server running at http://${server.host}:${server.port}`);
