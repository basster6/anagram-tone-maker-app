// The launcher window: setup progress, pedal status, AI app connections.
const $ = id => document.getElementById(id);

const I18N = {
  en: {
    tagline: "Lets Claude, Codex, Gemini and other AI apps work with your Anagram.",
    preparing: "Preparing the tools", copying: "Copying files…", env: "Setting up Python. The first run takes about a minute.",
    setupFailed: "Setup failed", retry: "Retry",
    pedal: "Pedal", apps: "AI apps", ask: "Example request", audio: "Audio", checking: "Checking…",
    pedalOn: "Connected over USB", pedalOff: "Not found. Check the USB data cable and that the pedal is on.",
    suiteOff: "Closed", suiteOn: "Running. Quit it while an AI app works with the pedal.",
    audioOn: "Ready for measuring", audioOff: "Not found",
    connected: "Connected", notConnected: "Not connected", notInstalled: "Not installed",
    connect: "Connect", disconnect: "Disconnect",
    suiteQuit: "Quit", suiteOpen: "Open",
    suiteQuitFailed: "Could not quit Darkglass Suite.",
    suiteOpenFailed: "Could not open Darkglass Suite. Open it from the Start menu or the Applications folder.",
    hint: {
      "claude-desktop": "Quit Claude Desktop completely and open it again.",
      codex: "Restart the Codex app or Codex CLI.",
      antigravity: "Reload it with /mcp in Antigravity CLI, or restart the server under MCP in the app.",
      gemini: "Applies from the next Gemini CLI session.",
      "claude-code": "Applies from the next Claude Code session.",
      cursor: "Shown in Cursor under Settings > MCP.",
      lmstudio: "Restart LM Studio.",
    },
    services: "Services",
    t3kAbout: "Looks up which gear a TONE3000 NAM model captured.",
    t3kSaved: "API key saved", t3kMissing: "No API key",
    t3kAdd: "Add key", t3kRemove: "Remove key",
    t3kTitle: "TONE3000 API key",
    t3kStep1: "Sign in to TONE3000.",
    t3kStep2: "Open Settings > API and generate your keys.",
    t3kStep3: "Copy the Secret Key (it starts with t3k_cs_) and paste it below.",
    t3kOpen: "Open TONE3000 settings",
    t3kNote: "The key is stored only in this computer's data folder and is used only to look up NAM models.",
    save: "Save", cancel: "Cancel",
    prompt: "Read the Anagram tone guide first, then design a warm Motown bass tone with a verse scene and a chorus scene and let me hear it.",
    copy: "Copy", copied: "Copied",
    studio: "Open Studio", check: "Run check", folder: "Open data folder",
    checkTitle: "Check", running: "Running the check…", close: "Close",
    updateReady: v => `Version ${v} is available`, update: "Update",
    downloading: p => `Downloading the update… ${p}%`, restarting: "Installing. The app restarts on its own.", manual: "The new version is shown in Finder. Move it into Applications to finish.", updateFailed: "Update failed",
  },
  ko: {
    tagline: "Claude, Codex, Gemini 같은 AI 앱이 Anagram을 다룰 수 있게 연결합니다.",
    preparing: "도구 준비 중", copying: "파일 복사 중…", env: "Python 환경을 구성하고 있습니다. 첫 실행은 1분가량 걸립니다.",
    setupFailed: "준비 실패", retry: "다시 시도",
    pedal: "페달", apps: "AI 앱", ask: "요청 예시", audio: "오디오", checking: "확인 중",
    pedalOn: "USB 연결됨", pedalOff: "찾을 수 없습니다. USB 데이터 케이블과 페달 전원을 확인하시기 바랍니다.",
    suiteOff: "종료됨", suiteOn: "실행 중입니다. AI 앱이 페달을 다루는 동안에는 종료해야 합니다.",
    audioOn: "측정 가능", audioOff: "찾을 수 없음",
    connected: "연결됨", notConnected: "연결 안 됨", notInstalled: "설치되지 않음",
    connect: "연결", disconnect: "연결 해제",
    suiteQuit: "종료", suiteOpen: "실행",
    suiteQuitFailed: "Darkglass Suite를 종료하지 못했습니다.",
    suiteOpenFailed: "Darkglass Suite를 실행하지 못했습니다. 시작 메뉴나 응용 프로그램 폴더에서 직접 실행하시기 바랍니다.",
    hint: {
      "claude-desktop": "Claude Desktop을 완전히 종료한 뒤 다시 실행하면 적용됩니다.",
      codex: "Codex 앱이나 Codex CLI를 다시 실행하면 적용됩니다.",
      antigravity: "Antigravity CLI에서는 /mcp로 설정을 다시 불러오고, 앱에서는 MCP 설정에서 서버를 다시 시작하면 적용됩니다.",
      gemini: "다음 Gemini CLI 세션부터 적용됩니다.",
      "claude-code": "다음 Claude Code 세션부터 적용됩니다.",
      cursor: "Cursor 설정의 MCP 항목에서 확인할 수 있습니다.",
      lmstudio: "LM Studio를 다시 실행하면 적용됩니다.",
    },
    services: "서비스 연동",
    t3kAbout: "TONE3000 NAM 모델이 어떤 장비를 캡처했는지 조회합니다.",
    t3kSaved: "API 키 저장됨", t3kMissing: "API 키 없음",
    t3kAdd: "키 입력", t3kRemove: "키 삭제",
    t3kTitle: "TONE3000 API 키",
    t3kStep1: "TONE3000에 로그인합니다.",
    t3kStep2: "Settings의 API 항목에서 키를 발급합니다.",
    t3kStep3: "t3k_cs_로 시작하는 Secret Key를 복사해 아래 칸에 붙여넣습니다.",
    t3kOpen: "TONE3000 설정 열기",
    t3kNote: "키는 이 컴퓨터의 데이터 폴더에만 저장되며 NAM 모델 조회에만 사용됩니다.",
    save: "저장", cancel: "취소",
    prompt: "먼저 Anagram 톤 가이드를 읽고, 벌스 씬과 코러스 씬이 있는 따뜻한 모타운 베이스 톤을 설계해서 들려줘.",
    copy: "복사", copied: "복사됨",
    studio: "스튜디오 열기", check: "점검 실행", folder: "데이터 폴더 열기",
    checkTitle: "점검 결과", running: "점검 중…", close: "닫기",
    updateReady: v => `새 버전 ${v} 업데이트 가능`, update: "업데이트",
    downloading: p => `업데이트 다운로드 중 ${p}%`, restarting: "설치 중입니다. 완료되면 앱이 자동으로 다시 실행됩니다.", manual: "새 버전을 Finder에 표시했습니다. 응용 프로그램 폴더로 옮기면 업데이트가 완료됩니다.", updateFailed: "업데이트 실패",
  },
};

const stored = (() => { try { return localStorage.getItem("lang"); } catch { return null; } })();
let lang = stored || (navigator.language.startsWith("ko") ? "ko" : "en");
const t = k => I18N[lang][k] ?? I18N.en[k];

let ready = false;
let last = null;
let busy = false;

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-t-title]").forEach(el => { el.title = t(el.dataset.tTitle); });
  document.querySelectorAll("#lang button").forEach(b => b.classList.toggle("on", b.dataset.v === lang));
  $("prompt").textContent = t("prompt");
  if (typeof drawUpdate === "function") drawUpdate();
  draw();
}

function setDot(id, cls) { $(id).className = "dot" + (cls ? " " + cls : ""); }

function draw() {
  const s = last;
  if (!s || s.error) {
    ["pedal", "suite", "audio"].forEach(id => { $(id).textContent = t("checking"); });
    ["dotPedal", "dotSuite", "dotAudio"].forEach(id => setDot(id, ""));
  } else {
    $("pedal").textContent = s.pedal ? t("pedalOn") : t("pedalOff");
    setDot("dotPedal", s.pedal ? "ok" : "bad");
    $("suite").textContent = s.suite ? t("suiteOn") : t("suiteOff");
    setDot("dotSuite", s.suite ? "warn" : s.suite === false ? "ok" : "");
    $("suiteBtn").textContent = s.suite ? t("suiteQuit") : t("suiteOpen");
    $("suiteBtn").className = s.suite ? "primary" : "";
    $("suiteBtn").disabled = busy || s.suite == null;
    $("audio").textContent = s.audio ? t("audioOn") : t("audioOff");
    setDot("dotAudio", s.audio ? "ok" : "warn");
  }
  drawClients(s && !s.error ? s.clients : []);
  const key = s && !s.error ? s.tone3000 : null;
  $("t3k").textContent = key == null ? t("checking") : key ? t("t3kSaved") : t("t3kMissing");
  setDot("dotT3k", key ? "ok" : "");
  $("t3kBtn").textContent = key ? t("t3kRemove") : t("t3kAdd");
  $("t3kBtn").className = key ? "" : "primary";
  $("t3kBtn").disabled = busy || key == null;
}

function drawClients(clients) {
  const list = $("clients");
  list.replaceChildren();
  const sorted = [...clients].sort((a, b) => Number(b.installed) - Number(a.installed));
  for (const c of sorted) {
    const li = document.createElement("li");
    if (!c.installed) li.className = "absent";
    const dot = document.createElement("span");
    dot.className = "dot" + (c.connected ? " ok" : "");
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = c.label;
    const state = document.createElement("span");
    state.className = "state";
    state.textContent = c.error || (c.connected ? t("connected") : c.installed ? t("notConnected") : t("notInstalled"));
    const btn = document.createElement("button");
    btn.textContent = c.connected ? t("disconnect") : t("connect");
    if (!c.connected && c.installed) btn.className = "primary";
    btn.disabled = busy || (!c.installed && !c.connected);
    btn.onclick = () => toggle(c);
    li.append(dot, name, state, btn);
    list.append(li);
  }
}

async function refresh() {
  if (!ready || busy) return;
  const s = await window.api.status();
  if (!busy) { last = s; draw(); }
}

async function toggle(c) {
  busy = true;
  draw();
  const r = await window.api.connect(c.key, !c.connected);
  busy = false;
  const hint = $("hint");
  hint.hidden = false;
  hint.classList.toggle("error", !r.ok);
  hint.textContent = r.ok ? `${c.label}: ${t("hint")[c.key] || ""}` : r.out;
  await refresh();
}

async function toggleSuite() {
  const on = !last.suite;
  busy = true;
  $("suiteBtn").disabled = true;
  const r = await window.api.suite(on);
  busy = false;
  const hint = $("hint");
  hint.hidden = r.ok;
  if (!r.ok) { hint.classList.add("error"); hint.textContent = t(on ? "suiteOpenFailed" : "suiteQuitFailed"); }
  // 실행 직후에는 프로세스가 늦게 잡히므로 잠시 뒤 다시 조회
  await refresh();
  if (on) setTimeout(refresh, 2500);
}

async function setup() {
  $("setup").hidden = true;
  $("setup").classList.remove("error");
  $("retry").hidden = true;
  const r = await window.api.setup();
  if (!r.ok) {
    $("setup").hidden = false;
    $("setup").classList.add("error");
    $("setupTitle").textContent = t("setupFailed");
    $("setupLine").textContent = r.error;
    $("retry").hidden = false;
    return;
  }
  $("setup").hidden = true;
  ready = true;
  ["studio", "check"].forEach(id => { $(id).disabled = false; });
  await refresh();
}

window.api.onProgress(p => {
  $("setup").hidden = false;
  $("setupTitle").textContent = t("preparing");
  $("setupLine").textContent = p.line || (p.step === "copy" ? t("copying") : t("env"));
});

document.querySelectorAll("#lang button").forEach(b => {
  b.onclick = () => {
    lang = b.dataset.v;
    try { localStorage.setItem("lang", lang); } catch { /* private storage */ }
    applyLang();
  };
});

$("copy").onclick = async () => {
  await navigator.clipboard.writeText(t("prompt"));
  $("copy").textContent = t("copied");
  setTimeout(() => { $("copy").textContent = t("copy"); }, 1500);
};
$("studio").onclick = async () => {
  const r = await window.api.studio(lang);
  if (!r.ok) { $("hint").hidden = false; $("hint").classList.add("error"); $("hint").textContent = r.error; }
};
$("check").onclick = async () => {
  $("doctorOut").textContent = t("running");
  $("doctor").showModal();
  $("doctorOut").textContent = await window.api.doctor();
};
$("closeDoctor").onclick = () => $("doctor").close();
$("folder").onclick = () => window.api.openFolder();
$("retry").onclick = setup;
$("suiteBtn").onclick = toggleSuite;

// TONE3000 키: 입력 창에서 확인 후 저장, 저장된 상태에서는 삭제
const cleanError = out => out.replace(/^\w+Error: /, "");
$("t3kBtn").onclick = async () => {
  if (!last.tone3000) {
    $("t3kKey").value = "";
    $("t3kError").hidden = true;
    $("t3kDialog").showModal();
    return;
  }
  busy = true; draw();
  await window.api.tone3000(null);
  busy = false;
  await refresh();
};
$("t3kCancel").onclick = () => $("t3kDialog").close();
$("t3kForm").onsubmit = async e => {
  e.preventDefault();
  const key = $("t3kKey").value.trim();
  if (!key) return;
  $("t3kSave").disabled = true;
  $("t3kSave").textContent = t("checking");
  const r = await window.api.tone3000(key);
  $("t3kSave").disabled = false;
  $("t3kSave").textContent = t("save");
  if (!r.ok) { $("t3kError").hidden = false; $("t3kError").textContent = cleanError(r.out); return; }
  $("t3kDialog").close();
  await refresh();
};

let update = null;
function drawUpdate() {
  if (!update) return;
  $("update").hidden = false;
  $("updateTitle").textContent = t("updateReady")(update.version);
}
$("updateBtn").onclick = async () => {
  $("updateBtn").disabled = true;
  $("update").classList.remove("error");
  $("updateLine").textContent = t("downloading")(0);
  const r = await window.api.updateInstall();
  if (r.ok) { $("updateLine").textContent = t(r.mode === "manual" ? "manual" : "restarting"); return; }
  $("update").classList.add("error");
  $("updateTitle").textContent = t("updateFailed");
  $("updateLine").textContent = r.error;
  $("updateBtn").disabled = false;
};
window.api.onUpdateProgress(p => { $("updateLine").textContent = t("downloading")(p); });
window.api.updateCheck().then(u => { update = u; drawUpdate(); });

["studio", "check"].forEach(id => { $(id).disabled = true; });
window.api.version().then(v => { $("version").textContent = `v${v.app}${v.core ? " · core " + v.core.split("-")[0] : ""}`; });
applyLang();
setup();
setInterval(() => { if (document.visibilityState === "visible") refresh(); }, 4000);
window.addEventListener("focus", refresh);
