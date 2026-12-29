import { mkdirSync, copyFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../dashboard/", import.meta.url));
const output = resolve(process.argv[2] || "dist");
mkdirSync(output, { recursive: true });
for (const file of ["index.html", "style.css", "app.js", "index.json"])
  copyFileSync(join(root, file), join(output, file));
console.log("Built India Ventures Index in", output);
