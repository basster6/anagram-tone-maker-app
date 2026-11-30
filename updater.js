// GitHub 최신 릴리스 확인과 설치. ad-hoc 서명이라 electron-updater 대신 직접 교체
const { app, net, shell } = require("electron");
const { spawn, execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const LATEST = "https://api.github.com/repos/basster6/anagram-tone-maker-app/releases/latest";
const WIN = process.platform === "win32";
const SUFFIX = WIN ? "-win-x64.exe" : `-mac-${process.arch}.dmg`;

const parse = v => v.replace(/^v/, "").split(".").map(Number);
const newer = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
  return false;
};

class Updater {
  constructor() { this.asset = null; }

  // 새 버전이 있으면 { version } 반환
  async check() {
    if (!app.isPackaged) return null;
    try {
      const res = await net.fetch(LATEST, { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) return null;
      const rel = await res.json();
      const asset = rel.assets.find(a => a.name.endsWith(SUFFIX));
      if (!asset || !newer(rel.tag_name, app.getVersion())) return null;
      this.asset = asset;
      return { version: rel.tag_name.replace(/^v/, "") };
    } catch { return null; }
  }

  async install(onProgress) {
    const file = path.join(os.tmpdir(), this.asset.name);
    await this.download(file, onProgress);
    return WIN ? await this.runInstaller(file) : this.replaceApp(file);
  }

  async download(file, onProgress) {
    const res = await net.fetch(this.asset.browser_download_url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const out = fs.createWriteStream(file);
    const reader = res.body.getReader();
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!out.write(value)) await new Promise(r => out.once("drain", r));
      got += value.length;
      onProgress(Math.floor((got / this.asset.size) * 100));
    }
    // finish 뒤에도 핸들이 남아 있으면 Windows 에서 실행이 EBUSY 로 실패하므로 close 까지 대기
    await new Promise((resolve, reject) => { out.once("close", resolve); out.once("error", reject); out.end(); });
  }

  // NSIS 무인 설치 후 --force-run 으로 앱 재실행. 백신 검사로 잠긴 동안은 재시도
  async runInstaller(file) {
    for (let i = 0; ; i++) {
      try {
        await new Promise((resolve, reject) => {
          const child = spawn(file, ["/S", "--force-run"], { detached: true, stdio: "ignore" });
          child.once("spawn", () => { child.unref(); resolve(); });
          child.once("error", reject);
        });
        break;
      } catch (err) {
        if (err.code !== "EBUSY" || i >= 20) throw err;
        await new Promise(r => setTimeout(r, 500));
      }
    }
    app.quit();
    return "auto";
  }

  // 앱 종료를 기다렸다가 dmg 의 .app 으로 교체 후 재실행. 쓰기 불가 위치면 dmg 만 엶
  replaceApp(file) {
    const target = path.resolve(process.execPath, "../../..");
    try { fs.accessSync(path.dirname(target), fs.constants.W_OK); } catch { shell.openPath(file); return "manual"; }
    if (target.includes("/AppTranslocation/")) { shell.openPath(file); return "manual"; }
    const mount = fs.mkdtempSync(path.join(os.tmpdir(), "atm-"));
    execFileSync("hdiutil", ["attach", "-nobrowse", "-noautoopen", "-mountpoint", mount, file]);
    const src = path.join(mount, `${app.getName()}.app`);
    const script = `while kill -0 ${process.pid} 2>/dev/null; do sleep 0.2; done
rm -rf "$2" && ditto "$1" "$2"
hdiutil detach "$3" -quiet
open "$2"`;
    spawn("/bin/sh", ["-c", script, "sh", src, target, mount], { detached: true, stdio: "ignore" }).unref();
    app.quit();
    return "auto";
  }
}

module.exports = new Updater();
