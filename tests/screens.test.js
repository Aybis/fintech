import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { mkdtemp, rm } from "node:fs/promises";
import { screens } from "../src/lib/catalog.js";

// Render the same React tree used in both the gallery and the wallet.
test("all gallery destinations render in both themes", async () => {
  const dir = await mkdtemp("node_modules/.maya-render-");
  try {
    const entry = fileURLToPath(new URL("./render.jsx", import.meta.url));
    await build({
      configFile: false,
      publicDir: false,
      logLevel: "error",
      plugins: [react()],
      resolve: {
        alias: { "@": fileURLToPath(new URL("../src", import.meta.url)) },
      },
      build: {
        ssr: entry,
        outDir: dir,
        rolldownOptions: { output: { entryFileNames: "render.mjs" } },
      },
    });
    const { render } = await import("../" + dir + "/render.mjs");
    for (const dark of [false, true])
      for (const key of screens) {
        const html = render(key, dark);
        assert.ok(
          html.includes(dark ? 'class="phone dark"' : 'class="phone"'),
          key,
        );
        assert.ok(html.includes('class="surface"'), key);
        assert.ok(!html.includes("NaN"), key);
      }
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
