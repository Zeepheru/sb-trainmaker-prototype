import { readdir } from "node:fs/promises";
import path from "node:path";

export async function defaultPresetFiles(root) {
  try {
    const entries = await readdir(path.join(root, "presets"), { withFileTypes: true });
    return entries.filter(entry => entry.isFile() && /\.json$/i.test(entry.name) && entry.name !== "index.json")
      .map(entry => entry.name).sort();
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}
