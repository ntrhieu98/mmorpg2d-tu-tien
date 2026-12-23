#!/usr/bin/env bash
set -euo pipefail

TAG="${1:-v0.2.0-assets}"
ARCHIVE="assets-${TAG}.tar.gz"
REPO="ntrhieu98/mmorpg2d-tu-tien"
URL="https://github.com/${REPO}/releases/download/${TAG}/${ARCHIVE}"

echo "Downloading ${URL} ..."
if command -v gh >/dev/null 2>&1; then
  gh release download "${TAG}" -R "${REPO}" -p "${ARCHIVE}" --clobber
else
  curl -fL "${URL}" -o "${ARCHIVE}"
fi

echo "Extracting ${ARCHIVE} into project root ..."
tar -xzf "${ARCHIVE}"
rm -f "${ARCHIVE}"
echo "Done. Assets restored."
