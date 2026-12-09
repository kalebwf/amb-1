#!/bin/sh
# AMB-1 for iPhone: build the engine (upstream app/dsp/amb.c + web/app/amb_api.c, unchanged) to WebAssembly,
# then put it beside upstream's worklet.js and this app's page, service worker, manifest and icons in dist/.
#   ./build.sh   ->  dist/  (a static folder: serve it over HTTPS)
set -e
cd "$(dirname "$0")"
UP=vendor/fm1-amb
[ -f "$UP/app/dsp/amb.c" ] || { echo "no upstream source: git clone --depth 1 --branch v1.3.3 --recursive https://github.com/charlesvestal/fm1-amb $UP"; exit 1; }
rm -rf dist && mkdir -p dist
emcc -O2 -ffp-contract=off -std=gnu99 -Wall -Wextra -Wno-unused-function \
    -DEN_HOST -I"$UP/app/dsp" -I"$UP/base/include" \
    --no-entry -sSTANDALONE_WASM -sSTACK_SIZE=262144 -sINITIAL_MEMORY=8388608 -sFILESYSTEM=0 \
    -o dist/amb.wasm "$UP/web/app/amb_api.c" "$UP/app/dsp/amb.c"
cp "$UP/web/app/worklet.js" dist/
cp src/index.html src/sw.js src/manifest.webmanifest src/icon-180.png src/icon-512.png dist/
# the service worker's cache is named after what it holds, so a new build replaces the old one on the phone
HASH=$(cat dist/index.html dist/worklet.js dist/amb.wasm | shasum | cut -c1-10)
sed -i '' "s/__BUILD__/$HASH/" dist/sw.js
node "$UP/tests/host/app_test.mjs" dist/amb.wasm
echo "dist: $(ls dist | tr '\n' ' ')(build $HASH, $(wc -c < dist/amb.wasm | tr -d ' ') B wasm)"
