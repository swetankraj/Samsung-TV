#!/bin/zsh

set -euo pipefail

# Default source paths for built React app
DEFAULT_DIST="/Users/mahendragurjar/developer/tv application/Samsung/samsung-web/dist"
DEFAULT_BUILD="/Users/mahendragurjar/developer/tv application/Samsung/samsung-web/build"

SRC_DIR="${1:-}"
DEST_DIR="/Users/mahendragurjar/developer/tv application/Samsung/www"

if [[ -z "$SRC_DIR" ]]; then
  if [[ -d "$DEFAULT_DIST" ]]; then
    SRC_DIR="$DEFAULT_DIST"
  elif [[ -d "$DEFAULT_BUILD" ]]; then
    SRC_DIR="$DEFAULT_BUILD"
  else
    echo "Error: Provide source build directory, or build exists in:"
    echo "  $DEFAULT_DIST"
    echo "  $DEFAULT_BUILD"
    exit 1
  fi
fi

if [[ ! -d "$SRC_DIR" ]]; then
  echo "Error: Source directory not found: $SRC_DIR"
  exit 1
fi

echo "Syncing built app from: $SRC_DIR"
echo "                   to: $DEST_DIR"

rm -rf "$DEST_DIR"
mkdir -p "$DEST_DIR"
cp -a "$SRC_DIR"/. "$DEST_DIR"/

echo "Done. Update appconfig.json to use: \"env\": \"production\", \"prodUrl\": \"./www/index.html\""

