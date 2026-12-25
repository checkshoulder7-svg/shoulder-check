#!/bin/bash
set -e
export JAVA_TOOL_OPTIONS= _JAVA_OPTIONS=
W=$(cd "$(dirname "$0")" && pwd); G=$(dirname "$W"); A=$W/app; T=$W/dl/tools
# the password for key.jks: KS_PASS, or the file key.pass beside it. Neither the key nor the password belongs in this project.
P=${KS_PASS:-$(cat $W/key.pass)}
VN=$(python3 -c "import json;print(json.load(open('$G/src/version.json'))['n'])") # the game's version number is the app's too
rm -rf $A/build $W/out; mkdir -p $W/out $A/assets
cp $W/offline.html $A/assets/offline.html
I=$G/art/out
for d in mdpi hdpi xhdpi xxhdpi xxxhdpi; do mkdir -p $A/res/mipmap-$d; cp $I/apk-$d.png $A/res/mipmap-$d/ic_launcher.png; done
mkdir -p $A/res/mipmap-xxxhdpi $A/res/values $A/res/values-v27 $A/res/values-v31 $A/res/mipmap-anydpi-v26 $A/smali/app/cornerlot/game; cp $I/apk-fg.png $A/res/mipmap-xxxhdpi/ic_fg.png; cp $I/apk-bg.png $A/res/mipmap-xxxhdpi/ic_bg.png
cat > $A/apktool.yml <<'Y'
version: 2.10.0
apkFileName: CornerLot.apk
usesFramework:
  ids:
  - 1
sdkInfo:
  minSdkVersion: 24
  targetSdkVersion: 34
packageInfo:
  forcedPackageId: 127
versionInfo:
  versionCode: 1
  versionName: 1.0
doNotCompress:
- arsc
Y
cat > $A/AndroidManifest.xml <<'X'
<?xml version="1.0" encoding="utf-8" standalone="no"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="app.cornerlot.game" android:versionCode="1" android:versionName="1.0" android:compileSdkVersion="34" android:compileSdkVersionCodename="14">
    <uses-permission android:name="android.permission.VIBRATE"/>
    <uses-permission android:name="android.permission.INTERNET"/>
    <uses-permission android:name="android.permission.CAMERA"/>
    <uses-feature android:name="android.hardware.camera" android:required="false"/>
    <application android:allowBackup="true" android:appCategory="game" android:hardwareAccelerated="true" android:icon="@mipmap/ic_launcher" android:label="@string/app_name" android:theme="@style/App">
        <activity android:configChanges="density|fontScale|keyboard|keyboardHidden|orientation|screenLayout|screenSize|smallestScreenSize|uiMode" android:exported="true" android:launchMode="singleTask" android:name="app.cornerlot.game.MainActivity" android:screenOrientation="fullUser" android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>
    </application>
</manifest>
X
sed -i "s/versionCode: 1/versionCode: $VN/; s/versionName: 1.0/versionName: '$VN'/" $A/apktool.yml; sed -i "s/android:versionCode=\"1\" android:versionName=\"1.0\"/android:versionCode=\"$VN\" android:versionName=\"$VN\"/" $A/AndroidManifest.xml
cat > $A/res/values/strings.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<resources><string name="app_name">Corner Lot</string></resources>
X
cat > $A/res/values/colors.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<resources><color name="amber">#ffdca673</color><color name="night">#ff07080d</color><color name="clear">#00000000</color></resources>
X
# full screen: no status bar, no navigation bar, and drawn right around the camera cutout
S='<item name="android:windowBackground">@color/night</item><item name="android:windowFullscreen">true</item><item name="android:statusBarColor">@color/clear</item><item name="android:navigationBarColor">@color/clear</item><item name="android:colorAccent">@color/amber</item>'
echo "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><style name=\"App\" parent=\"@android:style/Theme.Material.NoActionBar\">$S</style></resources>" > $A/res/values/styles.xml
N='<item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>'
echo "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><style name=\"App\" parent=\"@android:style/Theme.Material.NoActionBar\">$S$N</style></resources>" > $A/res/values-v27/styles.xml
echo "<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><style name=\"App\" parent=\"@android:style/Theme.Material.NoActionBar\">$S$N<item name=\"android:windowSplashScreenBackground\">@color/night</item></style></resources>" > $A/res/values-v31/styles.xml
echo '<?xml version="1.0" encoding="utf-8"?><adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@mipmap/ic_bg"/><foreground android:drawable="@mipmap/ic_fg"/></adaptive-icon>' > $A/res/mipmap-anydpi-v26/ic_launcher.xml
rmdir $A/res/drawable 2>/dev/null || true
cat > $A/smali/app/cornerlot/game/MainActivity.smali <<'M'
.class public Lapp/cornerlot/game/MainActivity;
.super Landroid/app/Activity;
.source "MainActivity.java"
.implements Ljava/lang/Runnable;

# The game is the website, which keeps itself on the phone after the first opening. This class only shows it.
.field private web:Landroid/webkit/WebView;

.field ask:Landroid/webkit/PermissionRequest;

.method public constructor <init>()V
    .registers 1
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V
    return-void
.end method

.method protected onCreate(Landroid/os/Bundle;)V
    .registers 5
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    new-instance v0, Landroid/webkit/WebView;
    invoke-direct {v0, p0}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V
    iput-object v0, p0, Lapp/cornerlot/game/MainActivity;->web:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;
    move-result-object v1
    const/4 v2, 0x1
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V
    const/4 v2, 0x0
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V
    const/16 v2, 0x64
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    invoke-virtual {v1}, Landroid/webkit/WebSettings;->getUserAgentString()Ljava/lang/String;
    move-result-object v2
    const-string v3, " CornerLotApp"
    invoke-virtual {v2, v3}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v1, v2}, Landroid/webkit/WebSettings;->setUserAgentString(Ljava/lang/String;)V

    new-instance v1, Lapp/cornerlot/game/Page;
    invoke-direct {v1, p0}, Lapp/cornerlot/game/Page;-><init>(Landroid/app/Activity;)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V
    new-instance v1, Lapp/cornerlot/game/Camera;
    invoke-direct {v1, p0}, Lapp/cornerlot/game/Camera;-><init>(Lapp/cornerlot/game/MainActivity;)V
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    invoke-virtual {p0}, Lapp/cornerlot/game/MainActivity;->getWindow()Landroid/view/Window;
    move-result-object v1
    const/16 v2, 0x80
    invoke-virtual {v1, v2}, Landroid/view/Window;->addFlags(I)V

    const v2, -0xf8f7f3
    invoke-virtual {v0, v2}, Landroid/webkit/WebView;->setBackgroundColor(I)V
    const/4 v2, 0x2
    invoke-virtual {v0, v2}, Landroid/webkit/WebView;->setOverScrollMode(I)V

    invoke-virtual {p0, v0}, Lapp/cornerlot/game/MainActivity;->setContentView(Landroid/view/View;)V
    const-string v1, "https://corner-lot.shoulder-check.workers.dev/"
    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->fill()V
    return-void
.end method

# Fills the whole screen, camera cutout included. Android can forget this while the app is in the background, so it is set again every time the app comes back.
.method private fill()V
    .registers 6
    invoke-virtual {p0}, Lapp/cornerlot/game/MainActivity;->getWindow()Landroid/view/Window;
    move-result-object v0
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;
    move-result-object v1
    sget v2, Landroid/os/Build$VERSION;->SDK_INT:I
    const/16 v3, 0x1c
    if-lt v2, v3, :old
    invoke-virtual {v0}, Landroid/view/Window;->getAttributes()Landroid/view/WindowManager$LayoutParams;
    move-result-object v3
    const/4 v4, 0x1
    iput v4, v3, Landroid/view/WindowManager$LayoutParams;->layoutInDisplayCutoutMode:I
    const/16 v4, 0x1e
    if-lt v2, v4, :set
    const/4 v4, 0x3
    iput v4, v3, Landroid/view/WindowManager$LayoutParams;->layoutInDisplayCutoutMode:I
    :set
    invoke-virtual {v0, v3}, Landroid/view/Window;->setAttributes(Landroid/view/WindowManager$LayoutParams;)V
    const/16 v3, 0x1e
    if-lt v2, v3, :old
    const/4 v3, 0x0
    invoke-virtual {v0, v3}, Landroid/view/Window;->setDecorFitsSystemWindows(Z)V
    invoke-virtual {v0}, Landroid/view/Window;->getInsetsController()Landroid/view/WindowInsetsController;
    move-result-object v3
    if-eqz v3, :done
    const/4 v4, 0x2
    invoke-interface {v3, v4}, Landroid/view/WindowInsetsController;->setSystemBarsBehavior(I)V
    invoke-static {}, Landroid/view/WindowInsets$Type;->systemBars()I
    move-result v4
    invoke-interface {v3, v4}, Landroid/view/WindowInsetsController;->hide(I)V
    goto :done
    :old
    const/16 v2, 0x1706
    invoke-virtual {v1, v2}, Landroid/view/View;->setSystemUiVisibility(I)V
    :done
    invoke-virtual {v1}, Landroid/view/View;->requestApplyInsets()V
    invoke-virtual {v1}, Landroid/view/View;->requestLayout()V
    return-void
.end method

# Once now, and twice more after the phone's own switching animation has finished.
.method private refill()V
    .registers 5
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->fill()V
    invoke-virtual {p0}, Lapp/cornerlot/game/MainActivity;->getWindow()Landroid/view/Window;
    move-result-object v0
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;
    move-result-object v0
    const-wide/16 v1, 0x190
    invoke-virtual {v0, p0, v1, v2}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z
    const-wide/16 v1, 0x4b0
    invoke-virtual {v0, p0, v1, v2}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z
    return-void
.end method

.method public run()V
    .registers 1
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->fill()V
    return-void
.end method

.method public onWindowFocusChanged(Z)V
    .registers 2
    invoke-super {p0, p1}, Landroid/app/Activity;->onWindowFocusChanged(Z)V
    if-eqz p1, :away
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->refill()V
    :away
    return-void
.end method

.method public onConfigurationChanged(Landroid/content/res/Configuration;)V
    .registers 2
    invoke-super {p0, p1}, Landroid/app/Activity;->onConfigurationChanged(Landroid/content/res/Configuration;)V
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->refill()V
    return-void
.end method

.method protected onPause()V
    .registers 2
    invoke-super {p0}, Landroid/app/Activity;->onPause()V
    iget-object v0, p0, Lapp/cornerlot/game/MainActivity;->web:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->onPause()V
    return-void
.end method

.method protected onResume()V
    .registers 2
    invoke-super {p0}, Landroid/app/Activity;->onResume()V
    iget-object v0, p0, Lapp/cornerlot/game/MainActivity;->web:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->onResume()V
    invoke-direct {p0}, Lapp/cornerlot/game/MainActivity;->refill()V
    return-void
.end method

.method protected onDestroy()V
    .registers 2
    iget-object v0, p0, Lapp/cornerlot/game/MainActivity;->web:Landroid/webkit/WebView;
    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V
    return-void
.end method

# The answer to Android's own camera question, passed on to the game.
.method public onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    .registers 7
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onRequestPermissionsResult(I[Ljava/lang/String;[I)V
    iget-object v0, p0, Lapp/cornerlot/game/MainActivity;->ask:Landroid/webkit/PermissionRequest;
    if-eqz v0, :end
    const/4 v1, 0x0
    iput-object v1, p0, Lapp/cornerlot/game/MainActivity;->ask:Landroid/webkit/PermissionRequest;
    array-length v1, p3
    if-eqz v1, :no
    const/4 v2, 0x0
    aget v1, p3, v2
    if-nez v1, :no
    invoke-virtual {v0}, Landroid/webkit/PermissionRequest;->getResources()[Ljava/lang/String;
    move-result-object v1
    invoke-virtual {v0, v1}, Landroid/webkit/PermissionRequest;->grant([Ljava/lang/String;)V
    goto :end
    :no
    invoke-virtual {v0}, Landroid/webkit/PermissionRequest;->deny()V
    :end
    return-void
.end method

# Back asks the game first. The game answers "false" when there is nothing left to close.
.method public onBackPressed()V
    .registers 4
    iget-object v0, p0, Lapp/cornerlot/game/MainActivity;->web:Landroid/webkit/WebView;
    const-string v1, "window.clBack ? clBack() : false"
    new-instance v2, Lapp/cornerlot/game/BackAnswer;
    invoke-direct {v2, p0}, Lapp/cornerlot/game/BackAnswer;-><init>(Landroid/app/Activity;)V
    invoke-virtual {v0, v1, v2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V
    return-void
.end method
M
cat > $A/smali/app/cornerlot/game/BackAnswer.smali <<'M'
.class final Lapp/cornerlot/game/BackAnswer;
.super Ljava/lang/Object;
.source "BackAnswer.java"
.implements Landroid/webkit/ValueCallback;

.field private final host:Landroid/app/Activity;

.method constructor <init>(Landroid/app/Activity;)V
    .registers 2
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V
    iput-object p1, p0, Lapp/cornerlot/game/BackAnswer;->host:Landroid/app/Activity;
    return-void
.end method

.method public onReceiveValue(Ljava/lang/Object;)V
    .registers 4
    const-string v0, "true"
    invoke-virtual {v0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-nez v0, :handled
    iget-object v1, p0, Lapp/cornerlot/game/BackAnswer;->host:Landroid/app/Activity;
    invoke-virtual {v1}, Landroid/app/Activity;->finish()V
    :handled
    return-void
.end method
M
cat > $A/smali/app/cornerlot/game/Camera.smali <<'M'
.class final Lapp/cornerlot/game/Camera;
.super Landroid/webkit/WebChromeClient;
.source "Camera.java"

.field private final host:Lapp/cornerlot/game/MainActivity;

.method constructor <init>(Lapp/cornerlot/game/MainActivity;)V
    .registers 2
    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V
    iput-object p1, p0, Lapp/cornerlot/game/Camera;->host:Lapp/cornerlot/game/MainActivity;
    return-void
.end method

# Only the camera, and only for the game's own address.
.method public onPermissionRequest(Landroid/webkit/PermissionRequest;)V
    .registers 7
    invoke-virtual {p1}, Landroid/webkit/PermissionRequest;->getOrigin()Landroid/net/Uri;
    move-result-object v0
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v0
    const-string v1, "corner-lot.shoulder-check.workers.dev"
    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v0
    if-eqz v0, :no
    invoke-virtual {p1}, Landroid/webkit/PermissionRequest;->getResources()[Ljava/lang/String;
    move-result-object v0
    array-length v1, v0
    const/4 v2, 0x1
    if-ne v1, v2, :no
    const/4 v2, 0x0
    aget-object v1, v0, v2
    const-string v3, "android.webkit.resource.VIDEO_CAPTURE"
    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-eqz v1, :no
    iget-object v1, p0, Lapp/cornerlot/game/Camera;->host:Lapp/cornerlot/game/MainActivity;
    const-string v3, "android.permission.CAMERA"
    invoke-virtual {v1, v3}, Landroid/app/Activity;->checkSelfPermission(Ljava/lang/String;)I
    move-result v4
    if-nez v4, :ask
    invoke-virtual {p1, v0}, Landroid/webkit/PermissionRequest;->grant([Ljava/lang/String;)V
    return-void
    :ask
    iput-object p1, v1, Lapp/cornerlot/game/MainActivity;->ask:Landroid/webkit/PermissionRequest;
    const/4 v4, 0x1
    new-array v0, v4, [Ljava/lang/String;
    aput-object v3, v0, v2
    invoke-virtual {v1, v0, v4}, Landroid/app/Activity;->requestPermissions([Ljava/lang/String;I)V
    return-void
    :no
    invoke-virtual {p1}, Landroid/webkit/PermissionRequest;->deny()V
    return-void
.end method
M
cat > $A/smali/app/cornerlot/game/Page.smali <<'M'
.class final Lapp/cornerlot/game/Page;
.super Landroid/webkit/WebViewClient;
.source "Page.java"

.field private final host:Landroid/app/Activity;

.method constructor <init>(Landroid/app/Activity;)V
    .registers 2
    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V
    iput-object p1, p0, Lapp/cornerlot/game/Page;->host:Landroid/app/Activity;
    return-void
.end method

# The very first opening needs the internet. Without it, say so instead of showing a browser error.
.method public onReceivedError(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;Landroid/webkit/WebResourceError;)V
    .registers 5
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->isForMainFrame()Z
    move-result v0
    if-eqz v0, :end
    const-string v0, "file:///android_asset/offline.html"
    invoke-virtual {p1, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V
    :end
    return-void
.end method

# Anything that isn't the game opens in the browser.
.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .registers 7
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;
    move-result-object v0
    const-string v1, "corner-lot.shoulder-check.workers.dev"
    invoke-virtual {v0}, Landroid/net/Uri;->getHost()Ljava/lang/String;
    move-result-object v2
    invoke-virtual {v1, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z
    move-result v1
    if-eqz v1, :out
    const/4 v0, 0x0
    return v0
    :out
    :try_start
    new-instance v1, Landroid/content/Intent;
    const-string v2, "android.intent.action.VIEW"
    invoke-direct {v1, v2, v0}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V
    iget-object v2, p0, Lapp/cornerlot/game/Page;->host:Landroid/app/Activity;
    invoke-virtual {v2, v1}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    :try_end
    .catch Landroid/content/ActivityNotFoundException; {:try_start .. :try_end} :none
    goto :done
    :none
    move-exception v0
    :done
    const/4 v0, 0x1
    return v0
.end method
M
[ -f $W/key.jks ] || keytool -genkeypair -keystore $W/key.jks -storepass "$P" -keypass "$P" -alias app -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=Corner Lot" 2>/dev/null
java -jar $T/apktool_2.10.0.jar b --use-aapt2 -f -o $W/out/raw.apk $A 2>&1 | grep -v "Picked up"
java -jar $T/uber-apk-signer-1.3.0.jar -a $W/out/raw.apk -o $W/out --ks $W/key.jks --ksPass "$P" --ksKeyPass "$P" --ksAlias app 2>&1 | grep -v "Picked up"
ls -la $W/out
# goes online beside the game, so there is always one link to the newest file
[ -d $G/site ] && cp $W/out/raw-aligned-signed.apk $G/site/Corner-Lot.apk
