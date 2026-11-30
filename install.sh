#!/bin/sh
# macOS 설치: 최신 릴리스 zip 을 /Applications 에 풀고 quarantine 속성 제거
set -e
case "$(uname -m)" in arm64) ARCH=arm64 ;; *) ARCH=x64 ;; esac
URL=$(curl -fsSL https://api.github.com/repos/basster6/anagram-tone-maker-app/releases/latest | grep -o "https://[^\"]*-mac-$ARCH\.zip" | head -1)
[ -n "$URL" ] || { echo "No macOS $ARCH build in the latest release." >&2; exit 1; }
APP="/Applications/Anagram Tone Maker.app"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
echo "Downloading ${URL##*/}"
curl -fL --progress-bar -o "$TMP/app.zip" "$URL"
ditto -x -k "$TMP/app.zip" "$TMP/x"
osascript -e 'quit app "Anagram Tone Maker"' >/dev/null 2>&1 || true
sleep 1
rm -rf "$APP"
ditto "$TMP/x/Anagram Tone Maker.app" "$APP"
xattr -dr com.apple.quarantine "$APP" 2>/dev/null || true
echo "Installed to $APP"
open "$APP"
