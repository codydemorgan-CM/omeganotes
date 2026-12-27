#!/bin/sh
# Builds omeganotes-alarms.apk. Needs ANDROID_HOME, and KEY and KEY_PASS for the signing key, which is never kept here.
set -e
cd "$(dirname "$0")"
T="$ANDROID_HOME/build-tools/35.0.0" P="$ANDROID_HOME/platforms/android-35/android.jar"
rm -rf build && mkdir -p build/gen build/classes
"$T/aapt2" compile --dir res -o build/res.zip
"$T/aapt2" link -o build/app.apk -I "$P" --manifest AndroidManifest.xml --java build/gen build/res.zip
javac -Xlint:all,-options,-deprecation -source 17 -target 17 -classpath "$P" -d build/classes $(find src build/gen -name '*.java')
"$T/d8" --release --min-api 33 --lib "$P" --output build $(find build/classes -name '*.class')
(cd build && zip -q app.apk classes.dex)
"$T/zipalign" -f 4 build/app.apk build/aligned.apk
"$T/apksigner" sign --ks "$KEY" --ks-pass "pass:$KEY_PASS" --out ../omeganotes-alarms.apk build/aligned.apk
rm -f ../omeganotes-alarms.apk.idsig
