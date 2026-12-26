#!/usr/bin/env bash
set -euo pipefail

ROOT="/home/antigravity/SheruBhai3D"
APP_DIR="$ROOT/android/app"
SRC_MAIN="$APP_DIR/src/main"
WEB_SRC="$ROOT/web"
ASSETS_WWW="$SRC_MAIN/assets/www"
BUILD_DIR="$APP_DIR/build/sdk-out"
OUT_APK="$ROOT/SheruBhai3D.apk"

SDK="/opt/android-sdk"
BT="$SDK/build-tools/35.0.0"
PLATFORM_JAR="$SDK/platforms/android-35/android.jar"

echo "[1/7] Syncing web game into Android assets..."
rm -rf "$ASSETS_WWW"
mkdir -p "$ASSETS_WWW"
cp -r "$WEB_SRC"/* "$ASSETS_WWW/"

echo "[2/7] Preparing build directory..."
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/compiled_res" "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex"

echo "[3/7] Compiling Android resources (aapt2)..."
"$BT/aapt2" compile --dir "$SRC_MAIN/res" -o "$BUILD_DIR/compiled_res.zip"

echo "[4/7] Linking resources & assets (aapt2)..."
"$BT/aapt2" link \
  -o "$BUILD_DIR/unsigned.apk" \
  -I "$PLATFORM_JAR" \
  --manifest "$SRC_MAIN/AndroidManifest.xml" \
  -A "$SRC_MAIN/assets" \
  --java "$BUILD_DIR/gen" \
  --min-sdk-version 24 \
  --target-sdk-version 35 \
  --version-code 4 \
  --version-name "1.3.0" \
  "$BUILD_DIR/compiled_res.zip"

echo "[5/7] Compiling Java sources (javac)..."
find "$SRC_MAIN/java" "$BUILD_DIR/gen" -name "*.java" > "$BUILD_DIR/sources.txt"
javac --release 17 -cp "$PLATFORM_JAR" -d "$BUILD_DIR/classes" @"$BUILD_DIR/sources.txt"

echo "[6/7] Converting bytecode to DEX (d8)..."
find "$BUILD_DIR/classes" -name "*.class" > "$BUILD_DIR/classes.txt"
"$BT/d8" --lib "$PLATFORM_JAR" --min-api 24 --output "$BUILD_DIR/dex" @"$BUILD_DIR/classes.txt"

# Add classes.dex to APK cleanly at archive root
cp "$BUILD_DIR/unsigned.apk" "$BUILD_DIR/with_dex.apk"
zip -j -q "$BUILD_DIR/with_dex.apk" "$BUILD_DIR/dex/classes.dex"

echo "[7/7] Aligning & signing APK..."
"$BT/zipalign" -f -p 4 "$BUILD_DIR/with_dex.apk" "$BUILD_DIR/aligned.apk"

KEYSTORE="$ROOT/android/debug.keystore"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v -keystore "$KEYSTORE" \
    -storepass android -alias androiddebugkey -keypass android \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Sheru Bhai Game,O=SheruStudio,C=IN" >/dev/null 2>&1
fi

"$BT/apksigner" sign \
  --ks "$KEYSTORE" --ks-pass pass:android --key-pass pass:android \
  --out "$OUT_APK" "$BUILD_DIR/aligned.apk"

"$BT/apksigner" verify --verbose "$OUT_APK" | head -n 6
ls -lh "$OUT_APK"
echo "SUCCESS: Built $OUT_APK"
