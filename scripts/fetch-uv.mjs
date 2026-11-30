// Downloads the uv binary the app ships into build/uv/<target>/.
//   node scripts/fetch-uv.mjs [mac-arm64 mac-x64 win-x64]   (default: this machine)
// uv fetches its own Python on the player's machine, so nothing needs to be installed.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const UV_VERSION = "0.13.4";
const TRIPLES = {
  "mac-arm64": "aarch64-apple-darwin",
  "mac-x64": "x86_64-apple-darwin",
  "win-x64": "x86_64-pc-windows-msvc",
};

const here = `${process.platform === "win32" ? "win" : "mac"}-${process.arch}`;
const targets = process.argv.slice(2).length ? process.argv.slice(2) : [here];

for (const target of targets) {
  const triple = TRIPLES[target];
  if (!triple) throw new Error(`Unknown target ${target}; choose from ${Object.keys(TRIPLES).join(", ")}`);
  const win = target.startsWith("win");
  const archive = `uv-${triple}.${win ? "zip" : "tar.gz"}`;
  const url = `https://github.com/astral-sh/uv/releases/download/${UV_VERSION}/${archive}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "uv-"));
  fs.writeFileSync(path.join(tmp, archive), Buffer.from(await res.arrayBuffer()));
  execFileSync("tar", ["-xf", archive], { cwd: tmp });
  const exe = win ? "uv.exe" : "uv";
  const found = [path.join(tmp, exe), path.join(tmp, `uv-${triple}`, exe)].find(p => fs.existsSync(p));
  if (!found) throw new Error(`${exe} not found in ${archive}`);
  const out = path.resolve("build/uv", target);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });
  fs.copyFileSync(found, path.join(out, exe));
  fs.chmodSync(path.join(out, exe), 0o755);
  console.log(`uv ${UV_VERSION} for ${target}`);
}
