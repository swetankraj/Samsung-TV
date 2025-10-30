#!/bin/zsh

set -euo pipefail

ROOT_DIR="/Users/mahendragurjar/developer/tv application/Samsung"
WEB_DIR="$ROOT_DIR/samsung-web"
WWW_DIR="$ROOT_DIR/www"
OUT_DIR="$ROOT_DIR/out"
CONFIG_FILE="$ROOT_DIR/config.xml"
APPCONFIG_FILE="$ROOT_DIR/appconfig.json"

echo "==> Building web app (production)"
cd "$WEB_DIR"
npm run build:prod --silent

echo "==> Syncing web build to $WWW_DIR"
"$ROOT_DIR/scripts/sync.sh"

echo "==> Preparing widget package directory"
PKG_DIR="$ROOT_DIR/.pkg"
rm -rf "$PKG_DIR" "$OUT_DIR"
mkdir -p "$PKG_DIR" "$OUT_DIR"

cp -a "$ROOT_DIR/index.html" "$PKG_DIR/"
cp -a "$ROOT_DIR/main.js" "$PKG_DIR/"
cp -a "$ROOT_DIR/css" "$PKG_DIR/"
cp -a "$ROOT_DIR/icon.png" "$PKG_DIR/"
cp -a "$ROOT_DIR/www" "$PKG_DIR/"
cp -a "$CONFIG_FILE" "$PKG_DIR/config.xml"
cp -a "$APPCONFIG_FILE" "$PKG_DIR/appconfig.json"

WGT_NAME="LionsgatePlayTV_$(date +%Y%m%d_%H%M%S).wgt"
WGT_PATH="$OUT_DIR/$WGT_NAME"

echo "==> Creating unsigned .wgt at $WGT_PATH"
cd "$PKG_DIR"
zip -qry "$WGT_PATH" .

SIGN_WGT=${1:-}
if [[ -n "$SIGN_WGT" && "$SIGN_WGT" == "--sign" ]]; then
  if command -v tizen >/dev/null 2>&1; then
    echo "==> Tizen CLI found. Attempting to sign package..."
    # Note: Requires a default security profile to be configured via: tizen security-profiles add ...
    tizen package -t wgt -s default -o "$OUT_DIR" -- "$PKG_DIR"
    echo "==> Signed package created in $OUT_DIR"
  else
    echo "!! Tizen CLI not found. Skipping signing."
  fi
fi

echo "==> Done. Output: $WGT_PATH"


