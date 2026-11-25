import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { defaultPresetFiles } from "./default-presets.mjs";
import { jsxOptions } from "./jsx.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "dist");
await rm(output, { recursive: true, force: true });
await mkdir(path.join(output, "src"), { recursive: true });
await build({
  ...jsxOptions,
  absWorkingDir: root,
  entryPoints: ["src/main.jsx"],
  outfile: path.join(output, "src/main.js"),
  bundle: true,
  format: "esm",
  packages: "external",
  sourcemap: true,
});
await cp(path.join(root, "vendor"), path.join(output, "vendor"), { recursive: true });
await cp(path.join(root, "src/styles.css"), path.join(output, "src/styles.css"));
// Keep only the runtime, styling and font assets the built app needs; the demo
// gallery (index.html + example/) and the raw component source (src/) are not
// referenced, since the app bundles prototype-ui source during its own build.
await mkdir(path.join(output, "prototype-ui"), { recursive: true });
for (const asset of [
  "vendor",
  "styles",
  "fonts",
  "THIRD_PARTY_NOTICES.txt",
  "PROVENANCE.md",
]) {
  await cp(path.join(root, "prototype-ui", asset), path.join(output, "prototype-ui", asset), {
    recursive: true,
  });
}
await mkdir(path.join(output, "presets"), { recursive: true });
const defaultFiles = await defaultPresetFiles(root);
for (const file of defaultFiles)
  await cp(path.join(root, "presets", file), path.join(output, "presets", file));
await writeFile(path.join(output, "presets/index.json"), JSON.stringify(defaultFiles));
const html = await readFile(path.join(root, "index.html"), "utf8");
await writeFile(path.join(output, "index.html"), html.replace("./src/main.jsx", "./src/main.js"));
console.log("Built static app in dist/");
