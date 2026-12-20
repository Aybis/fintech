import { readFile, readdir } from "node:fs/promises";
import { strict as assert } from "node:assert";
import sharp from "sharp";
const read = (name) =>
  readFile(new URL("../dist/" + name, import.meta.url), "utf8");
const manifest = JSON.parse(await read("manifest.webmanifest"));
assert.equal(manifest.display, "standalone");
assert.equal(manifest.start_url, "./");
assert.equal(manifest.scope, "./");
assert.ok(manifest.icons.some((i) => i.purpose === "maskable"));
for (const size of ["192x192", "512x512"])
  assert.ok(manifest.icons.some((i) => i.sizes === size && !i.purpose));
for (const icon of manifest.icons) {
  const { width, height } = await sharp("dist/" + icon.src).metadata();
  assert.equal(icon.sizes, width + "x" + height);
}
const worker = await read("sw.js");
const files = await readdir("dist", { recursive: true });
const offline = files.filter(
  (name) =>
    /\.(html|js|css|woff2?|png|svg|webmanifest)$/.test(name) &&
    !/^sw\.js$|^workbox-/.test(name),
);
for (const file of offline)
  assert.ok(worker.includes(file), "Missing from precache: " + file);
console.log(
  "Validated app manifest, icon sizes and offline coverage for " +
    offline.length +
    " files.",
);
