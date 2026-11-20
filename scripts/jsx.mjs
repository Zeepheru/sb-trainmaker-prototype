import { transform } from "esbuild";
import { extname } from "node:path";

const sourceLoaders = { ".jsx": "jsx", ".ts": "ts", ".tsx": "tsx" };
export const needsCompilation = (filename) => Object.hasOwn(sourceLoaders, extname(filename));

// Share the bundled automatic JSX runtime across development, tests and builds.
export const jsxOptions = {
  jsx: "automatic",
  jsxImportSource: "react",
};

export async function compileModule(source, filename) {
  const result = await transform(source, {
    ...jsxOptions,
    loader: sourceLoaders[extname(filename)],
    format: "esm",
    sourcefile: filename,
    sourcemap: "inline",
  });
  return result.code;
}
