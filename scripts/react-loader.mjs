import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { compileModule, needsCompilation } from "./jsx.mjs";

import { resolve as resolveReact } from "../prototype-ui/scripts/react-loader.mjs";
export async function resolve(specifier, context, next) {
  if (specifier === "lucide-react") return {
    url: new URL("../vendor/lucide-react.js", import.meta.url).href,
    shortCircuit: true,
  };
  return resolveReact(specifier, context, next);
}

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
