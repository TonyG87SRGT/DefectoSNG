import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";

const root = new URL("../", import.meta.url);
function dataDigest() {
  const hash = createHash("sha256");
  for (const name of fs.readdirSync(new URL("data/", root)).sort()) hash.update(fs.readFileSync(new URL(`data/${name}`, root)));
  return hash.digest("hex");
}
test("исторические генераторы завершаются до изменения данных", () => {
  const before = dataDigest();
  const active = new Set(["check-syntax.mjs", "serve-static.mjs", "validate-project.mjs", "validate-atlas.mjs"]);
  const scripts = fs.readdirSync(new URL("scripts/", root)).filter(name => name.endsWith(".mjs") && !active.has(name));
  assert.ok(scripts.length > 0);
  for (const name of scripts) {
    const result = spawnSync(process.execPath, [`scripts/${name}`], { cwd: root, encoding: "utf8", timeout: 5000 });
    assert.equal(result.status, 1, `${name}: генератор должен быть отключён`);
  }
  assert.equal(dataDigest(), before);
});
