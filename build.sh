#!/bin/bash
# Compile Gaspard Grandpied (APK signé + bundle AAB pour le Play Store) sans le SDK Android.
# Besoins : JDK 17+, python3, et ces jars dans $JARS :
#   android-all-14-robolectric-10818077.jar (org.robolectric:android-all, Maven Central)
#   dalvik-dx-16.0.1.jar (com.jakewharton.android.repackaged:dalvik-dx, Maven Central)
#   apksig-2.3.0.jar (com.android.tools.build:apksig, Maven Central)
#   bundletool.jar (github.com/google/bundletool, version 1.18.1)
set -euo pipefail
cd "$(dirname "$0")"
JARS=${JARS:-/tmp/dl/jars}
ANDROID_JAR=$JARS/android-all-14-robolectric-10818077.jar
DX=$JARS/dalvik-dx-16.0.1.jar
APKSIG=$JARS/apksig-2.3.0.jar
BUNDLETOOL=${BUNDLETOOL:-$JARS/bundletool.jar}
PKG=com.gaspardgrandpied.game
VCODE=${VCODE:-1}; VNAME=${VNAME:-1.0}
: "${PASS:?Définir PASS (mot de passe du keystore)}"
python3 tools/assemble.py
rm -rf build && mkdir -p build/classes build/bin build/tools
python3 tools/android_bin.py build/bin $PKG $VCODE $VNAME "Gaspard Grandpied"
javac -nowarn --release 8 -cp "$ANDROID_JAR" -d build/classes $(find app/src -name '*.java')
java -cp "$DX" com.android.dx.command.Main --dex --min-sdk-version=24 --output=build/classes.dex build/classes
python3 tools/zipalign_pack.py build/unsigned.apk build/bin build/classes.dex app/res/icon.png app/assets
if [ ! -f keystore.p12 ]; then
  keytool -genkeypair -keystore keystore.p12 -storetype PKCS12 -storepass $PASS -keypass $PASS \
    -alias gaspard -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Gaspard Grandpied" 2>/dev/null
fi
javac -nowarn -cp "$APKSIG" -d build/tools tools/Sign.java
java --add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED -cp "$APKSIG:build/tools" Sign keystore.p12 $PASS gaspard build/unsigned.apk build/GaspardGrandpied.apk

# ---- Bundle AAB (Play Store) ----
javac -nowarn -cp "$BUNDLETOOL" -d build/tools tools/ProtoGen.java
java -cp "$BUNDLETOOL:build/tools" ProtoGen build/bin/manifest.txt $PKG build/proto
python3 tools/assemble.py
rm -rf build/base && mkdir -p build/base/manifest build/base/dex build/base/res/drawable build/base/assets
cp build/proto/AndroidManifest.xml build/base/manifest/
cp build/proto/resources.pb build/base/
cp build/classes.dex build/base/dex/
cp app/res/icon.png build/base/res/drawable/
cp -r app/assets/. build/base/assets/
(cd build/base && zip -qr ../base.zip .)
java -jar "$BUNDLETOOL" build-bundle --modules=build/base.zip --output=build/GaspardGrandpied-unsigned.aab
cp build/GaspardGrandpied-unsigned.aab build/GaspardGrandpied.aab
jarsigner -keystore keystore.p12 -storetype PKCS12 -storepass $PASS -sigalg SHA256withRSA -digestalg SHA-256 build/GaspardGrandpied.aab gaspard >/dev/null
jarsigner -verify build/GaspardGrandpied.aab | tail -1
ls -la build/GaspardGrandpied.apk build/GaspardGrandpied.aab
