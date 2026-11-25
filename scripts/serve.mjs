import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileModule, needsCompilation } from "./jsx.mjs";
import { defaultPresetFiles } from "./default-presets.mjs";
const preview = process.argv.includes("--dist");
const root = fileURLToPath(new URL(preview ? "../dist/" : "../", import.meta.url));
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".jsx": "text/javascript",
  ".ts": "text/javascript",
  ".tsx": "text/javascript",
  ".css": "text/css",
  ".otf": "font/otf",
  ".ttf": "font/ttf",
  ".json": "application/json",
  ".map": "application/json",
};
http
  .createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (!preview && pathname === "/presets/index.json") {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(await defaultPresetFiles(root)));
        return;
      }
      const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
      if (path.relative(root, file).startsWith("..")) {
        res.writeHead(403).end();
        return;
      }
      let bytes = await fs.readFile(file);
      if (!preview && needsCompilation(file)) bytes = await compileModule(bytes.toString(), file);
      res
        .writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" })
        .end(bytes);
    } catch (error) {
      const missing = error.code === "ENOENT" || error.code === "ENOTDIR";
      if (!missing) console.error(error);
      if (!res.headersSent) res.writeHead(missing ? 404 : 500);
      res.end(
        missing ? "Not found" : "Could not compile or serve the requested file. See the server console.",
      );
    }
  })
  .listen(Number(process.env.PORT || 5173), "127.0.0.1", () =>
    console.log(`Train designer: http://127.0.0.1:${process.env.PORT || 5173}`),
  );
