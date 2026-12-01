import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "private-static-release",
      apply: "build",
      transformIndexHtml(html) {
        const policy =
          "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";
        return html.replace(
          "<head>",
          `<head>\n<meta http-equiv="Content-Security-Policy" content="${policy}" />\n<meta name="referrer" content="no-referrer" />`,
        );
      },
    },
  ],
  build: { target: "es2022" },
  server: { host: "0.0.0.0" },
});
