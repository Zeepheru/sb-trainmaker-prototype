import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { defaultPresetFiles } from "../scripts/default-presets.mjs";

test("default manifest discovers sorted JSON files and supports empty or absent directories", async t => {
  const root = await mkdtemp(path.join(tmpdir(), "train-default-presets-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  assert.deepEqual(await defaultPresetFiles(root), []);
  await mkdir(path.join(root, "presets"));
  assert.deepEqual(await defaultPresetFiles(root), []);
  for (const name of ["b.json", "a.json", "index.json", "notes.md"])
    await writeFile(path.join(root, "presets", name), "{}");
  await mkdir(path.join(root, "presets", "directory.json"));
  assert.deepEqual(await defaultPresetFiles(root), ["a.json", "b.json"]);
});
