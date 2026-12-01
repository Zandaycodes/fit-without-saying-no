// Dependency-free ZIP packaging. Only allowlisted public files are exported.
import fs from "node:fs";
import path from "node:path";
import { deflateRawSync } from "node:zlib";
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((f) =>
      f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)],
    );
const crc = (data) => {
  let c = 0xffffffff;
  for (const b of data) {
    c ^= b;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
};
function zip(entries) {
  const local = [],
    directory = [];
  let offset = 0,
    size = 0;
  for (const [name, bytes] of entries) {
    const n = Buffer.from(name),
      z = deflateRawSync(bytes),
      checksum = crc(bytes);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50);
    h.writeUInt16LE(20, 4);
    h.writeUInt16LE(8, 8);
    h.writeUInt16LE(0x21, 12);
    h.writeUInt32LE(checksum, 14);
    h.writeUInt32LE(z.length, 18);
    h.writeUInt32LE(bytes.length, 22);
    h.writeUInt16LE(n.length, 26);
    local.push(h, n, z);
    const d = Buffer.alloc(46);
    d.writeUInt32LE(0x02014b50);
    d.writeUInt16LE(20, 4);
    d.writeUInt16LE(20, 6);
    d.writeUInt16LE(8, 10);
    d.writeUInt16LE(0x21, 14);
    d.writeUInt32LE(checksum, 16);
    d.writeUInt32LE(z.length, 20);
    d.writeUInt32LE(bytes.length, 24);
    d.writeUInt16LE(n.length, 28);
    d.writeUInt32LE(offset, 42);
    directory.push(d, n);
    size += 46 + n.length;
    offset += 30 + n.length + z.length;
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...directory, end]);
}
const staticFiles = walk("dist").filter((f) => !f.includes("/downloads/"));
fs.mkdirSync("dist/downloads", { recursive: true });
fs.writeFileSync(
  "dist/downloads/planner-static.zip",
  zip(staticFiles.map((f) => [f.slice(5), fs.readFileSync(f)])),
);
const sources = [
  "README.md",
  "package.json",
  "package-lock.json",
  "index.html",
  "tsconfig.json",
  "tsconfig.app.json",
  "tsconfig.node.json",
  "vite.config.ts",
  "eslint.config.js",
  ...["src", "public", "scripts", "tests"].flatMap(walk),
].filter((f) => !f.includes("__pycache__") && !f.endsWith(".pyc"));
fs.writeFileSync(
  "dist/downloads/planner-source.zip",
  zip(sources.map((f) => [f, fs.readFileSync(f)])),
);
const index = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(
    "</head>",
    '<meta name="planner-downloads" content="available" />' +
      (fs.existsSync("api/edition.js")
        ? '<meta name="planner-publisher" content="available" />'
        : "") +
      "</head>",
  );
fs.writeFileSync("dist/index.html", index);
console.log(
  "Created deploy-ready static app and complete static project downloads.",
);
