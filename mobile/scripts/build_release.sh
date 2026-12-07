#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
: "${BEJESA_API_URL:=${MARKETLIFT_API_URL:-https://api.bejesa.com}}"
: "${BEJESA_WEBSOCKET_ORIGIN:=${MARKETLIFT_WEBSOCKET_ORIGIN:-https://bejesa.com}}"
if [[ "$BEJESA_API_URL" != https://* || "$BEJESA_WEBSOCKET_ORIGIN" != https://* ]]; then
  echo 'Release endpoints must use HTTPS.' >&2
  exit 1
fi
if [[ ! -f android/key.properties ]]; then
  echo 'Configure android/key.properties before building a signed release. See docs/PLAY_STORE.md.' >&2
  exit 1
fi
flutter analyze --no-fatal-infos
flutter test
flutter build appbundle --release \
  --dart-define="BEJESA_API_URL=$BEJESA_API_URL" \
  --dart-define="BEJESA_WEBSOCKET_ORIGIN=$BEJESA_WEBSOCKET_ORIGIN" "$@"
