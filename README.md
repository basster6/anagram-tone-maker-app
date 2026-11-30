# Anagram Tone Maker (desktop app)

Connects a **Darkglass Anagram** to Claude Desktop, ChatGPT and other AI apps, so
you can ask for a tone in a chat and hear it on the pedal. No terminal, no Python
install, no config files.

It is a launcher around [anagram-tone-maker](https://github.com/basster6/anagram-tone-maker),
which does the actual work: the pedal's USB protocol, the preset format, measuring,
and the MCP server the AI apps talk to.

The launcher approach (ship uv, set up Python on first run, register the server
with each AI app from one button) follows [Patchbay](https://github.com/lexasoft123/qc-mcp/tree/main/app),
the Quad Cortex launcher of qc-mcp.

## Install

Download the file for your computer from the latest release:

- macOS, Apple Silicon: `Anagram-Tone-Maker-<version>-mac-arm64.dmg`
- macOS, Intel: `Anagram-Tone-Maker-<version>-mac-x64.dmg`
- Windows: `Anagram-Tone-Maker-<version>-win-x64.exe`

The app is not signed by Apple or Microsoft yet, so the first launch asks for
permission:

- **macOS**: open the app once, close the warning, then go to *System Settings >
  Privacy & Security* and click *Open Anyway*.
- **Windows**: on the SmartScreen warning click *More info > Run anyway*.

## First run

1. Open the app. It sets up its tools the first time (about a minute, once).
2. Quit **Darkglass Suite**: it holds the pedal while it runs.
3. Click **Connect** next to the AI app you use, then restart that app.
4. Ask it for a tone, for example "Read the Anagram tone guide first, then design
   a warm Motown bass tone with a verse scene and a chorus scene and let me hear it."

| AI app | How it connects |
|---|---|
| Claude Desktop | `claude_desktop_config.json` |
| ChatGPT desktop, Codex | `~/.codex/config.toml` |
| Claude Code | `claude mcp add --scope user` |
| Cursor | `~/.cursor/mcp.json` |
| LM Studio | `~/.lmstudio/mcp.json` |

ChatGPT on the web, Gemini and other apps that only accept a remote server URL
cannot reach a pedal on your desk.

**Open Studio** shows measurements and recordings, and lets you compare takes.
**Open data folder** holds your `rig.yaml`, preset backups and measurements; app
updates leave them alone.

## Building

```sh
npm install
CORE_SRC=../anagram-tone-maker npm run fetch   # or leave CORE_SRC out to clone from GitHub
npm start                                      # run from source
npm run dist                                   # package for this machine into dist/
```

`scripts/fetch-core.mjs` copies the tool files into `build/core`, and
`scripts/fetch-uv.mjs` downloads [uv](https://docs.astral.sh/uv/) into `build/uv`.
On first launch the app copies the tools to its data folder and runs `uv sync`, which
fetches Python 3.12 and the packages from `uv.lock`.

Pushing a `v*` tag builds every platform in GitHub Actions and publishes a release.
