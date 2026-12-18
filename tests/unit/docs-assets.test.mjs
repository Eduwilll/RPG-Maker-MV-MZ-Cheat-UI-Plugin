import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DOCS = path.join(ROOT, "docs");

function markdownFiles(directory) {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".vitepress" || entry.name === "node_modules") continue;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...markdownFiles(full));
    else if (entry.name.endsWith(".md")) files.push(full);
  }
  return files;
}

function imageReferences(markdown) {
  const refs = [];
  for (const match of markdown.matchAll(
    /!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g,
  ))
    refs.push(match[1]);
  for (const match of markdown.matchAll(/<img\b[^>]*\bsrc=(["'])(.*?)\1/gi))
    refs.push(match[2]);
  for (const match of markdown.matchAll(/^\s*src:\s*(\S+)\s*$/gm))
    refs.push(match[1]);
  return refs;
}

function localAsset(file, reference) {
  if (/^(?:[a-z]+:|\/\/)/i.test(reference) || reference.startsWith("#"))
    return null;
  const clean = reference.split(/[?#]/)[0];
  if (!clean) return null;
  if (clean.startsWith("/")) return path.join(DOCS, "public", clean.slice(1));
  return path.resolve(path.dirname(file), clean);
}

test("documentation image references resolve to existing files", () => {
  const readmes = readdirSync(ROOT)
    .filter((name) => /^README.*\.md$/.test(name))
    .map((name) => path.join(ROOT, name));
  const missing = [];
  for (const file of [...markdownFiles(DOCS), ...readmes]) {
    const markdown = readFileSync(file, "utf8");
    for (const reference of imageReferences(markdown)) {
      const asset = localAsset(file, reference);
      if (asset && (!existsSync(asset) || !statSync(asset).isFile()))
        missing.push(`${path.relative(ROOT, file)} -> ${reference}`);
    }
  }
  assert.deepEqual(missing, []);
});
