import { createHash } from "node:crypto";
import { mkdirSync, copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../dashboard/", import.meta.url));
const output = resolve(process.argv[2] || "dist");
if (output === resolve(root)) throw Error("Choose a separate output directory.");
mkdirSync(output, { recursive: true });

// A CDN may retain CSS and JS after index.html has been revalidated.
let page = readFileSync(join(root, "index.html"), "utf8");
for (const source of ["style.css", "app.js"]) {
  const bytes = readFileSync(join(root, source));
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 12);
  const name = source.replace(".", "-" + hash + ".");
  if (!page.includes("./" + source)) throw Error("Missing reference to " + source);
  writeFileSync(join(output, name), bytes);
  page = page.replaceAll("./" + source, "./" + name);
}
copyFileSync(join(root, "index.json"), join(output, "index.json"));
writeFileSync(join(output, "index.html"), page);
console.log("Built India Ventures Index in", output);
