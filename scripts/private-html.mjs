// Distribution builds contain only the local application entry point. Preview or
// hosting-editor telemetry injected into the template is not part of the product.
import { readFileSync, writeFileSync } from "node:fs";
const file = "index.html";
const html = readFileSync(file, "utf8").replace(
  /<script\b[^>]*>[\s\S]*?<\/script>/gi,
  (tag) => (/\bsrc=["']\/?src\/main\.tsx["']/.test(tag) ? tag : ""),
);
writeFileSync(file, html);
