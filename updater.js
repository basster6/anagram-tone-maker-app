// GitHub 최신 릴리스 확인과 설치. ad-hoc 서명이라 electron-updater 대신 직접 교체
const { app, net, shell } = require("electron");
const { spawn, execFile } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const LATEST = "https://api.github.com/repos/basster6/anagram-tone-maker-app/releases/latest";
const WIN = process.platform === "win32";
const SUFFIX = WIN ? "-win-x64.exe" : `-mac-${process.arch}.zip`;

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
    return WIN ? this.runInstaller(file) : this.replaceApp(file);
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

  // zip 을 풀어 새 .app 을 준비한 뒤, 앱 종료를 기다렸다가 교체하고 재실행
  // dmg 마운트는 보안 에이전트가 해제하는 환경이 있어 사용하지 않음. 교체 실패 시 기존 앱 복구
  async replaceApp(file) {
    const stage = fs.mkdtempSync(path.join(os.tmpdir(), "atm-"));
    await new Promise((resolve, reject) => execFile("ditto", ["-x", "-k", file, stage], err => (err ? reject(err) : resolve())));
    const src = path.join(stage, `${app.getName()}.app`);
    if (!fs.existsSync(path.join(src, "Contents", "Info.plist"))) throw new Error("The update archive has no app inside.");
    fs.rmSync(file, { force: true });
    const target = path.resolve(process.execPath, "../../..");
    let writable = !target.includes("/AppTranslocation/");
    try { fs.accessSync(path.dirname(target), fs.constants.W_OK); } catch { writable = false; }
    if (!writable) { shell.showItemInFolder(src); return "manual"; }
    const script = `while kill -0 ${process.pid} 2>/dev/null; do sleep 0.2; done
rm -rf "$2.old"
if mv "$2" "$2.old" && ditto "$1" "$2"; then rm -rf "$2.old"; else rm -rf "$2"; mv "$2.old" "$2"; fi
rm -rf "$3"
open "$2"`;
    spawn("/bin/sh", ["-c", script, "sh", src, target, stage], { detached: true, stdio: "ignore" }).unref();
    app.quit();
    return "auto";
  }
}

module.exports = new Updater();
