import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { compileJSX } from "./jsx.mjs";

export { resolve } from "../prototype-ui/scripts/react-loader.mjs";

export async function load(url, context, next) {
  if (new URL(url).pathname.endsWith(".jsx")) {
    const filename = fileURLToPath(url);
    return {
      format: "module",
      source: await compileJSX(await readFile(filename, "utf8"), filename),
      shortCircuit: true,
    };
  }
  return next(url, context);
}
