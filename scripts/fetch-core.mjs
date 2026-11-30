// Copies the anagram-tone-maker files the app runs into build/core.
//   CORE_SRC  a local checkout or a git URL (default: the GitHub repository)
//   CORE_REF  branch or tag when CORE_SRC is a URL (default: main)
// A local checkout is copied as it is on disk, uncommitted changes included.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const SRC = process.env.CORE_SRC || "https://github.com/basster6/anagram-tone-maker.git";
const REF = process.env.CORE_REF || "main";
const OUT = path.resolve("build/core");
const SKIP = [".DS_Store", "web/", ".github/"];

const git = (cwd, ...args) => execFileSync("git", ["-C", cwd, ...args], { encoding: "utf8" });

let src = path.resolve(SRC);
if (!fs.existsSync(src)) {
  src = fs.mkdtempSync(path.join(os.tmpdir(), "anagram-core-"));
  execFileSync("git", ["clone", "--quiet", "--depth", "1", "--branch", REF, SRC, src], { stdio: "inherit" });
}

const files = git(src, "ls-files", "-z", "--cached", "--others", "--exclude-standard").split("\0").filter(f => f && !SKIP.some(s => f === s || f.startsWith(s) || f.endsWith("/" + s)));
fs.rmSync(OUT, { recursive: true, force: true });
for (const f of files) {
  const from = path.join(src, f);
  if (!fs.existsSync(from)) continue;
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true });
  fs.copyFileSync(from, path.join(OUT, f));
}

const commit = git(src, "rev-parse", "--short", "HEAD").trim();
const dirty = git(src, "status", "--porcelain").trim() !== "";
const version = dirty ? `${commit}-dirty-${Date.now()}` : commit;
fs.writeFileSync(path.join(OUT, "VERSION"), version + "\n");
console.log(`core ${version}: ${files.length} files from ${SRC}`);
