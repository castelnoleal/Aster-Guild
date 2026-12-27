#!/usr/bin/env bash
# Local, debug-only build. Does not contact a provider or publish an artifact.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
if [[ -z "$sdk" ]]; then echo "Set ANDROID_SDK_ROOT to an Android SDK with API 36 and build-tools 36.0.0." >&2; exit 1; fi
buildtools="$sdk/build-tools/36.0.0"
androidjar="$sdk/platforms/android-36/android.jar"
if [[ ! -r "$androidjar" || ! -x "$buildtools/aapt2" ]]; then
  echo "Install platforms;android-36 and build-tools;36.0.0." >&2; exit 1
fi
out="${1:-$PWD/out/guild-android}"
mkdir -p "$out"
out="$(cd "$out" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{assets,classes,dex,res/drawable}
cp -R android-companion/res/. "$work/res/"
cp build/icon.png "$work/res/drawable/guild_icon.png"
node tools/embed-guild-motion.mjs "$work/assets/guild.html"
"$buildtools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$buildtools/aapt2" link -I "$androidjar" --manifest android-companion/AndroidManifest.xml \
    -A "$work/assets" -o "$work/base.apk" "$work/res.zip"
find android-companion/src -name '*.java' -print0 |
    xargs -0 javac --release 8 -cp "$androidjar" -d "$work/classes"
jar cf "$work/classes.jar" -C "$work/classes" .
"$buildtools/d8" --min-api 26 --lib "$androidjar" --output "$work/dex" "$work/classes.jar"
(cd "$work/dex" && jar uf "$work/base.apk" classes.dex)
"$buildtools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"
# Reuse the same local TEST key so previews from this checkout can be updated.
key="${GUILD_ANDROID_TEST_KEY:-$out/guild-local-test.p12}"
if [[ ! -f "$key" ]]; then
  keytool -genkeypair -alias guild-test -keyalg RSA -keysize 2048 -validity 10000 \
    -dname 'CN=Aster Guild Local Test' -storetype PKCS12 -keystore "$key" -storepass android -keypass android
fi
apk="Aster-Guild-Android-TEST-ONLY.apk"
"$buildtools/apksigner" sign --ks "$key" --ks-key-alias guild-test --ks-pass pass:android --key-pass pass:android \
    --out "$work/$apk" "$work/aligned.apk"
"$buildtools/apksigner" verify "$work/$apk"
"$buildtools/zipalign" -c 4 "$work/$apk"
mv "$work/$apk" "$out/$apk"
printf '%s\n' "$out/$apk"
