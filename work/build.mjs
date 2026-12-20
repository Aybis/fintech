import { mkdirSync } from "node:fs";
mkdirSync("../outputs", { recursive: true });
import fs from "node:fs";
import { build } from "esbuild";
import { createAvatar } from "@dicebear/core";
import * as style from "@dicebear/notionists";
let read = (p) => fs.readFileSync("node_modules/" + p);
let icons = {};
for (let i of "scan search bell arrow-up-right arrow-down-left plus layout-grid chart-no-axes-column coffee car house credit-card align-left user chevron-right chevron-left x check landmark wallet send users receipt-text piggy-bank chart-pie globe trending-up moon settings snowflake eye sliders-horizontal smartphone copy qr-code circle-help shield arrow-left-right gift calendar-days download lock sun trash-2 camera refresh-cw file-text circle-dollar-sign banknote repeat star shopping-bag circle-check".split(
  " ",
))
  icons[i] = read("lucide-static/icons/" + i + ".svg")
    .toString()
    .split("<svg")[1];
let faces = Array.from({ length: 10 }, (_, i) =>
  createAvatar(style, {
    seed: ["Alex", "Avery", "Sam", "Ryan", "Aidan", "Lily"][i] || String(i),
    backgroundColor: [
      ["c9c1ef", "ffdcab", "ffe49a", "bdeace", "d6cffb", "c4b6f7"][i] ||
        "ffcca8",
    ],
    gestureProbability: 0,
    scale: 115,
  }).toDataUri(),
);
let js = (
  await build({
    stdin: {
      contents:
        fs.readFileSync("app.js", "utf8") +
        "\n" +
        fs.readFileSync("gallery.js", "utf8"),
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    define: { icons: JSON.stringify(icons), faces: JSON.stringify(faces) },
    minify: true,
  })
).outputFiles[0].text;
fs.writeFileSync(
  "../outputs/Maya.html",
  fs
    .readFileSync("view", "utf8")
    .replace(
      "<\/style>",
      () => fs.readFileSync("gallery.css", "utf8") + "<\/style>",
    )
    .replace(
      "FONT",
      read(
        "@fontsource/faculty-glyphic/files/faculty-glyphic-latin-400-normal.woff2",
      ).toString("base64"),
    ) +
    "<script>" +
    js +
    "</script>",
);
let licenses = [
  "@fontsource/faculty-glyphic",
  "qrcode",
  "jsqr",
  "lucide-static",
  "@dicebear/notionists",
  "@dicebear/core",
]
  .map(
    (n) =>
      n +
      "\n" +
      read(
        n +
          "/" +
          fs.readdirSync("node_modules/" + n).find((f) => /^license/i.test(f)),
      ),
  )
  .join("\n");
fs.appendFileSync(
  "../outputs/Maya.html",
  "<!-- Notionists by Zoish (CC0), via DiceBear.\n" +
    licenses.replaceAll("--", "—") +
    "-->",
);
