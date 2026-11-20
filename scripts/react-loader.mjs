import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { compileModule, needsCompilation } from "./jsx.mjs";

export { resolve } from "../prototype-ui/scripts/react-loader.mjs";

export async function load(url, context, next) {
  if (needsCompilation(new URL(url).pathname)) {
    const filename = fileURLToPath(url);
    return {
      format: "module",
      source: await compileModule(await readFile(filename, "utf8"), filename),
      shortCircuit: true,
    };
  }
  return next(url, context);
}
