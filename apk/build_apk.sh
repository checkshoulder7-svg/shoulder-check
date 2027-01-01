#!/bin/bash
# Builds the Android app. Usage: VERSION=1 ./build_apk.sh
# Needs Java 17 or newer, python3, git. The signing key (key.jks) and its password (key.pass) live in apk/private and never go in the repository:
# updates only install over the app if they are signed with the same key. Without one, a new key is made.
set -e; unset JAVA_TOOL_OPTIONS _JAVA_OPTIONS
W=$(cd "$(dirname "$0")" && pwd); D=${TOOLS:-$W/dl}; A=$W/build/app; K=$W/private; N=${VERSION:-1}; H=guitar.shoulder-check.workers.dev; mkdir -p $D $K; rm -rf $W/build; mkdir -p $A/res/values $A/res/values-v31 $A/res/mipmap-anydpi-v26 $W/build/cls $W/build/out
get(){ [ -f $D/$1 ] || curl -fsSL -o $D/$1 $2; echo "$3  $D/$1" | sha256sum -c --quiet; }
get apktool.jar https://github.com/iBotPeaches/Apktool/releases/download/v2.10.0/apktool_2.10.0.jar c0350abbab5314248dfe2ee0c907def4edd14f6faef1f5d372d3d4abd28f0431
get signer.jar https://github.com/patrickfav/uber-apk-signer/releases/download/v1.3.0/uber-apk-signer-1.3.0.jar e1299fd6fcf4da527dd53735b56127e8ea922a321128123b9c32d619bba1d835
if [ ! -f $D/dx.jar ]; then # Android's class compiler, built from Google's GitHub mirror
  git clone -q --depth 1 --branch android-11.0.0_r1 --filter=blob:none --sparse https://github.com/aosp-mirror/platform_dalvik $D/dalvik; (cd $D/dalvik && git sparse-checkout set dx)
  mkdir -p $D/dxc; javac -nowarn -d $D/dxc $(find $D/dalvik/dx/src -name '*.java') 2>/dev/null; printf 'Main-Class: com.android.dx.command.Main\n' > $D/m.txt; jar cfm $D/dx.jar $D/m.txt -C $D/dxc .; fi
python3 $W/stubs.py $W/build/stubs; mkdir -p $W/build/sc; javac --release 8 -nowarn -Xlint:-options -d $W/build/sc $(find $W/build/stubs -name '*.java')
javac --release 8 -Xlint:-options -cp $W/build/sc -d $W/build/cls $(find $W/java -name '*.java'); java -jar $D/dx.jar --dex --min-sdk-version=24 --output=$A/classes.dex $W/build/cls
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do mkdir -p $A/res/mipmap-$d; cp $W/icons/legacy-$d.png $A/res/mipmap-$d/ic_launcher.png; done; cp $W/icons/fg.png $A/res/mipmap-xxxhdpi/ic_fg.png; cp $W/icons/bg.png $A/res/mipmap-xxxhdpi/ic_bg.png
cat > $A/apktool.yml <<Y
version: 2.10.0
apkFileName: Guitar-path.apk
usesFramework:
  ids:
  - 1
sdkInfo:
  minSdkVersion: 24
  targetSdkVersion: 34
packageInfo:
  forcedPackageId: 127
versionInfo:
  versionCode: $N
  versionName: '1.$N'
doNotCompress:
- arsc
Y
cat > $A/AndroidManifest.xml <<X
<?xml version="1.0" encoding="utf-8" standalone="no"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="app.guitarpath.study" android:versionCode="$N" android:versionName="1.$N" android:compileSdkVersion="34" android:compileSdkVersionCodename="14">
    <uses-permission android:name="android.permission.INTERNET"/>
    <application android:allowBackup="true" android:hardwareAccelerated="true" android:icon="@mipmap/ic_launcher" android:label="@string/app_name" android:theme="@style/App">
        <activity android:name="app.guitarpath.study.MainActivity" android:exported="true" android:launchMode="singleTask" android:configChanges="density|fontScale|keyboard|keyboardHidden|layoutDirection|locale|navigation|orientation|screenLayout|screenSize|smallestScreenSize|uiMode" android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW"/>
                <category android:name="android.intent.category.DEFAULT"/>
                <category android:name="android.intent.category.BROWSABLE"/>
                <data android:scheme="https"/>
                <data android:host="$H"/>
            </intent-filter>
        </activity>
    </application>
</manifest>
X
echo '<?xml version="1.0" encoding="utf-8"?><resources><string name="app_name">Guitar path</string></resources>' > $A/res/values/strings.xml
echo '<?xml version="1.0" encoding="utf-8"?><resources><color name="wood">#ff4a2417</color><color name="bar">#ff371a10</color><color name="ebony">#ff17100d</color><color name="bone">#fff3e6c6</color></resources>' > $A/res/values/colors.xml
S='<item name="android:windowBackground">@color/wood</item><item name="android:statusBarColor">@color/bar</item><item name="android:navigationBarColor">@color/ebony</item><item name="android:colorAccent">@color/bone</item>'
echo "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><style name=\"App\" parent=\"@android:style/Theme.Material.NoActionBar\">$S</style></resources>" > $A/res/values/styles.xml
echo "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><style name=\"App\" parent=\"@android:style/Theme.Material.NoActionBar\">$S<item name=\"android:windowSplashScreenBackground\">@color/bar</item></style></resources>" > $A/res/values-v31/styles.xml
echo '<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@mipmap/ic_bg"/><foreground android:drawable="@mipmap/ic_fg"/></adaptive-icon>' > $A/res/mipmap-anydpi-v26/ic_launcher.xml
[ -f $K/key.pass ] || python3 -c "import secrets;print(secrets.token_urlsafe(24),end='')" > $K/key.pass; P=$(cat $K/key.pass)
[ -f $K/key.jks ] || keytool -genkeypair -keystore $K/key.jks -storepass "$P" -keypass "$P" -alias app -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Guitar path" 2>/dev/null
java -jar $D/apktool.jar b --use-aapt2 -f -p $W/build/fw -o $W/build/out/raw.apk $A; java -jar $D/signer.jar -a $W/build/out/raw.apk -o $W/build/out --ks $K/key.jks --ksPass "$P" --ksKeyPass "$P" --ksAlias app | grep -iE "VERIFY|sign|error|SHA256" | head -12
mv $W/build/out/raw-aligned-signed.apk $W/Guitar-path.apk; ls -la $W/Guitar-path.apk
# the fingerprint the website has to name, so Android opens lesson links in the app
keytool -list -v -keystore $K/key.jks -storepass "$P" 2>/dev/null | grep 'SHA256:' | sed 's/.*SHA256: //' > $W/build/fingerprint.txt; cat $W/build/fingerprint.txt
