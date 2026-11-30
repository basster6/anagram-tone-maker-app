// Darkglass Suite 종료와 실행. Suite 가 페달을 잡고 있으면 AI 앱 도구가 페달에 접근할 수 없음
const { shell } = require("electron");
const { execFile } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const WIN = process.platform === "win32";
const MAC_ID = "com.darkglass.suite.mobile";
const EXE = "Darkglass Suite.exe";

const exec = (cmd, args) => new Promise(resolve => execFile(cmd, args, { windowsHide: true }, err => resolve(!err)));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const running = () => WIN
  ? new Promise(resolve => execFile("tasklist", ["/FI", `IMAGENAME eq ${EXE}`], { windowsHide: true }, (_e, out) => resolve(String(out).includes(EXE))))
  : exec("pgrep", ["-f", "Darkglass Suite.app"]);

// 정상 종료를 요청하고 3초 안에 끝나지 않으면 강제 종료
async function quit() {
  if (WIN) await exec("taskkill", ["/IM", EXE]);
  else await exec("osascript", ["-e", `quit app id "${MAC_ID}"`]);
  for (let i = 0; i < 15; i++) {
    if (!(await running())) return { ok: true };
    await sleep(200);
  }
  if (WIN) await exec("taskkill", ["/F", "/IM", EXE]);
  else await exec("pkill", ["-f", "Darkglass Suite.app"]);
  return { ok: !(await running()) };
}

// 시작 메뉴 바로 가기, 설치 폴더 순서로 검색
function findWindows() {
  const env = process.env;
  const menus = [env.ProgramData, env.APPDATA].filter(Boolean).map(d => path.join(d, "Microsoft", "Windows", "Start Menu", "Programs"));
  const roots = [env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, "Programs")].filter(Boolean);
  const walk = (dir, depth, match) => {
    let entries = [];
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return null; }
    for (const e of entries) {
      const p = path.join(dir, e.name);
      if (e.isFile() && match(e.name)) return p;
      if (e.isDirectory() && depth > 0 && (depth > 1 || /darkglass/i.test(e.name))) {
        const hit = walk(p, depth - 1, match);
        if (hit) return hit;
      }
    }
    return null;
  };
  for (const m of menus) {
    const hit = walk(m, 2, n => /^darkglass suite.*\.lnk$/i.test(n));
    if (hit) return hit;
  }
  for (const r of roots) {
    for (const e of (() => { try { return fs.readdirSync(r, { withFileTypes: true }); } catch { return []; } })()) {
      if (!e.isDirectory() || !/darkglass/i.test(e.name)) continue;
      const hit = walk(path.join(r, e.name), 2, n => n.toLowerCase() === EXE.toLowerCase());
      if (hit) return hit;
    }
  }
  return null;
}

async function open() {
  if (!WIN) return { ok: await exec("open", ["-b", MAC_ID]) };
  const target = findWindows();
  if (!target) return { ok: false };
  return { ok: (await shell.openPath(target)) === "" };
}

module.exports = { quit, open };
