import { build } from "esbuild";
// Keep the browser's no-install workflow and share its existing React runtime.
await build({
  stdin: {
    contents: 'export { CircleHelp, ChevronLeft, ChevronRight, ChevronDown, Check, MoveLeft, MoveRight, ArrowLeftRight, Trash, Plus, Copy, Pencil } from "lucide-react";',
    resolveDir: process.cwd(),
  },
  outfile: "vendor/lucide-react.js",
  bundle: true,
  format: "esm",
  external: ["react"],
});
