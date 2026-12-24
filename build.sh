#!/bin/bash
# Build dist/atlas-monitor.zip: a Universal 2 app and a browser edition.
# Needs macOS 14 or later with the Xcode Command Line Tools. Writes only to build/ and dist/.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf build dist
mkdir -p build/icon.iconset dist
name="ATLAS Monitor"
dir="build/$name"
app="$dir/$name.app"
res="$app/Contents/Resources"
mkdir -p "$app/Contents/MacOS" "$res/web"
cp index.html *.css *.js "$res/web/"
cp adapter.py "$res/"
# The browser edition does not depend on the Mac app.
cp index.html "$dir/Open.html"
cp *.css *.js macos/README.txt macos/README.ja.txt LICENSE THIRD_PARTY.md \
  DATA_SOURCES.md DATA_SOURCES.en.md DETECTOR.md DETECTOR.en.md LEARNING.md LEARNING.en.md "$dir/"

plist="$app/Contents/Info.plist"
cp macos/Info.plist "$plist"
plutil -replace CFBundleIdentifier -string local.atlas-monitor "$plist"
plutil -replace CFBundleShortVersionString -string 1.0.0 "$plist"
flags=(-swift-version 6 -module-cache-path build/modules)
for arch in arm64 x86_64; do
  swiftc "${flags[@]}" -O -target "$arch-apple-macosx14.0" macos/{main,Language,Strings}.swift -o "build/$arch"
done
lipo -create build/arm64 build/x86_64 -output "$app/Contents/MacOS/AtlasMonitor"
strip -Sx "$app/Contents/MacOS/AtlasMonitor"
swiftc "${flags[@]}" macos/icon.swift -o build/icon
build/icon build/icon.iconset
iconutil -c icns build/icon.iconset -o "$res/Atlas.icns"
codesign -s - --force "$app"
codesign --verify --strict "$app"
ditto -c -k --norsrc --keepParent "$dir" dist/atlas-monitor.zip
echo "dist/atlas-monitor.zip"
