import { transform } from "esbuild";

// Share the bundled automatic JSX runtime across development, tests and builds.
export const jsxOptions = {
  jsx: "automatic",
  jsxImportSource: "react",
};

export async function compileJSX(source, filename) {
  const result = await transform(source, {
    ...jsxOptions,
    loader: "jsx",
    format: "esm",
    sourcefile: filename,
    sourcemap: "inline",
  });
  return result.code;
}
