// Main process: keeps the Python tools and their environment up to date, and runs
// tools/cli.py for the window (status, connect, doctor, studio).
const { app, BrowserWindow, ipcMain, shell } = require("electron");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");
const net = require("node:net");
const path = require("node:path");
const updater = require("./updater");
const suite = require("./suite");

const WIN = process.platform === "win32";
const RES = app.isPackaged ? process.resourcesPath : path.join(__dirname, "build");
const UV = app.isPackaged
  ? path.join(RES, "uv", WIN ? "uv.exe" : "uv")
  : path.join(RES, "uv", `${WIN ? "win" : "mac"}-${process.arch}`, WIN ? "uv.exe" : "uv");
const DATA = app.getPath("userData");
const CORE = path.join(DATA, "core");
const VENV = path.join(DATA, "venv");
const PY = WIN ? path.join(VENV, "Scripts", "python.exe") : path.join(VENV, "bin", "python");
const STAMP = path.join(DATA, "env-version");

let win = null;
let studio = null;
let studioWin = null;

const readText = p => { try { return fs.readFileSync(p, "utf8").trim(); } catch { return ""; } };
const send = (channel, payload) => win && !win.isDestroyed() && win.webContents.send(channel, payload);

// Runs a program, streaming its output lines to `onLine`; resolves with { code, out }.
function run(cmd, args, { env, onLine } = {}) {
  return new Promise(resolve => {
    const child = spawn(cmd, args, { cwd: CORE, env: { ...process.env, ...env, PYTHONIOENCODING: "utf-8" }, windowsHide: true });
    let out = "";
    const take = chunk => {
      const text = chunk.toString();
      out += text;
      if (onLine) text.split(/\r?\n/).filter(Boolean).forEach(onLine);
    };
    child.stdout.on("data", take);
    child.stderr.on("data", take);
    child.on("error", err => resolve({ code: -1, out: String(err) }));
    child.on("close", code => resolve({ code, out }));
  });
}

const cli = (...args) => run(PY, [path.join(CORE, "tools", "cli.py"), ...args]);

// Copies the bundled tools over CORE and builds the environment when the bundle changed.
// Only files the bundle contains are overwritten, so rig.yaml, backups and measurements stay.
async function setup() {
  const version = readText(path.join(RES, "core", "VERSION"));
  if (version && version === readText(STAMP) && fs.existsSync(PY)) return { ok: true };
  send("progress", { step: "copy" });
  fs.mkdirSync(DATA, { recursive: true });
  fs.cpSync(path.join(RES, "core"), CORE, { recursive: true, force: true });
  send("progress", { step: "env" });
  const { code, out } = await run(UV, ["sync", "--frozen", "--python", "3.12", "--project", CORE], {
    env: {
      UV_PROJECT_ENVIRONMENT: VENV,
      UV_PYTHON_INSTALL_DIR: path.join(DATA, "python"),
      UV_CACHE_DIR: path.join(DATA, "uv-cache"),
      UV_PYTHON_PREFERENCE: "only-managed",
    },
    onLine: line => send("progress", { step: "env", line }),
  });
  if (code !== 0) return { ok: false, error: out.trim().split("\n").slice(-6).join("\n") };
  fs.writeFileSync(STAMP, version + "\n");
  return { ok: true };
}

async function status() {
  const { code, out } = await cli("status");
  if (code !== 0) return { error: out.trim() };
  try { return JSON.parse(out.trim().split("\n").pop()); } catch { return { error: out.trim() }; }
}

function freePort() {
  return new Promise(resolve => {
    const srv = net.createServer();
    srv.listen(0, "127.0.0.1", () => { const { port } = srv.address(); srv.close(() => resolve(port)); });
  });
}

// fetch 는 본문을 읽지 않은 채 서버가 연결을 닫으면 undici assertion 으로 main 프로세스가 종료됨
const ping = url => new Promise(resolve => {
  http.get(url, res => { res.resume(); resolve(res.statusCode === 200); }).on("error", () => resolve(false));
});

async function waitFor(url, tries = 50) {
  for (let i = 0; i < tries; i++) {
    if (await ping(url)) return true;
    await new Promise(r => setTimeout(r, 200));
  }
  return false;
}

async function openStudio(lang) {
  if (studioWin && !studioWin.isDestroyed()) { studioWin.focus(); return { ok: true }; }
  if (!studio) {
    const port = await freePort();
    studio = { port, child: spawn(PY, [path.join(CORE, "tools", "cli.py"), "studio", "--port", String(port)], { cwd: CORE, windowsHide: true, stdio: "ignore" }) };
    studio.child.on("close", () => { studio = null; });
  }
  const base = `http://127.0.0.1:${studio.port}/`;
  if (!(await waitFor(base))) return { ok: false, error: "The studio did not start." };
  studioWin = new BrowserWindow({ width: 1280, height: 860, title: "Tone Studio", autoHideMenuBar: true });
  studioWin.loadURL(`${base}?embed=1&lang=${lang}`);
  studioWin.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
  return { ok: true };
}

function createWindow() {
  win = new BrowserWindow({
    width: 760, height: 800, minWidth: 560, minHeight: 600,
    title: "Anagram Tone Maker", autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, nodeIntegration: false },
  });
  win.loadFile(path.join(__dirname, "renderer", "index.html"));
  win.webContents.setWindowOpenHandler(({ url }) => { shell.openExternal(url); return { action: "deny" }; });
}

ipcMain.handle("setup", () => setup().catch(err => ({ ok: false, error: String(err) })));
ipcMain.handle("status", () => status());
ipcMain.handle("connect", async (_e, key, on) => {
  const { code, out } = await cli("connect", ...(on ? [] : ["--remove"]), key);
  return { ok: code === 0, out: out.trim() };
});
ipcMain.handle("doctor", async () => (await cli("doctor")).out);
ipcMain.handle("studio", (_e, lang) => openStudio(lang));
ipcMain.handle("open-folder", () => shell.openPath(CORE));
ipcMain.handle("tone3000", async (_e, key) => {
  const { code, out } = await cli("nam", ...(key ? ["--key", key] : ["--forget"]));
  return { ok: code === 0, out: out.trim() };
});
ipcMain.handle("suite", (_e, on) => (on ? suite.open() : suite.quit()));
ipcMain.handle("update-check", () => updater.check());
ipcMain.handle("update-install", () => updater.install(p => send("update-progress", p)).then(mode => ({ ok: true, mode }), err => ({ ok: false, error: String(err) })));
ipcMain.handle("version", () => ({ app: app.getVersion(), core: readText(path.join(RES, "core", "VERSION")) }));

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
app.on("before-quit", () => { if (studio) studio.child.kill(); });
