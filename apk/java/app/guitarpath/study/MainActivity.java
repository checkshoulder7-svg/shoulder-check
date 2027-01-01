package app.guitarpath.study;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/* The app is the website in a window of its own. This class adds what a phone app needs: lesson links that open here,
   the back button, full-screen video, and a page to show when the very first start has no internet. */
public class MainActivity extends Activity {
    static final String HOST = "guitar.shoulder-check.workers.dev", HOME = "https://" + HOST + "/";
    static final int WOOD = 0xff4a2417;
    static final String OFFLINE = "<meta name=viewport content='width=device-width'><body style='margin:0;background:#4a2417;color:#f9edd1;font:18px/1.5 sans-serif;display:grid;place-content:center;min-height:100vh;text-align:center;padding:24px;box-sizing:border-box'><p>The first start needs the internet. After that it works without.</p><p><a href='" + HOME + "' style='color:#2a150b;background:#f6ead0;padding:14px 26px;border-radius:9px;text-decoration:none;font-weight:bold'>Try again</a></p>";
    FrameLayout root;
    WebView web;
    View film;                                  // the video while it fills the screen
    WebChromeClient.CustomViewCallback filmDone;
    String from = "";                           // the lesson a link opened, so one press of back returns to where the link was

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        root = new FrameLayout(this);
        root.setBackgroundColor(WOOD);
        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        CookieManager c = CookieManager.getInstance();
        c.setAcceptCookie(true);
        c.setAcceptThirdPartyCookies(web, true); // the YouTube player keeps its own settings in one
        web.setBackgroundColor(WOOD);
        web.setOverScrollMode(2);
        web.setWebViewClient(new Pages(this));
        web.setWebChromeClient(new Film(this));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        web.loadUrl(place(getIntent()));
    }

    /* https://guitar.../#lesson-5 opens lesson 5. Anything that isn't ours opens the start page. */
    String place(Intent i) {
        Uri u = i == null ? null : i.getData();
        String f = u != null && HOST.equals(u.getHost()) ? u.getEncodedFragment() : null;
        from = f != null && f.matches("[a-z0-9-]{1,40}") ? f : "";
        return from.length() > 0 ? HOME + "#" + from : HOME;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        setIntent(i);
        if (i != null && i.getData() != null) web.loadUrl(place(i));
    }

    @Override public void onBackPressed() {
        if (film != null) { shut(); return; }
        web.evaluateJavascript("window.gpBack ? gpBack('" + from + "') : false", new Back(this));
    }

    void show(View v, WebChromeClient.CustomViewCallback done) {
        if (film != null) { done.onCustomViewHidden(); return; }
        film = v;
        filmDone = done;
        v.setBackgroundColor(0xff000000);
        v.setKeepScreenOn(true);
        root.addView(v, new FrameLayout.LayoutParams(-1, -1));
        web.setVisibility(4);
        setRequestedOrientation(6);              // landscape, whichever way up
        getWindow().getDecorView().setSystemUiVisibility(0x1706);
    }

    void shut() {
        if (film == null) return;
        film.setKeepScreenOn(false);
        root.removeView(film);
        film = null;
        web.setVisibility(0);
        setRequestedOrientation(-1);
        getWindow().getDecorView().setSystemUiVisibility(0);
        WebChromeClient.CustomViewCallback d = filmDone;
        filmDone = null;
        if (d != null) d.onCustomViewHidden();
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); CookieManager.getInstance().flush(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { root.removeView(web); web.destroy(); super.onDestroy(); }

    static class Pages extends WebViewClient {
        final MainActivity a;
        Pages(MainActivity a) { this.a = a; }
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!r.isForMainFrame() || "https".equals(u.getScheme()) && HOST.equals(u.getHost())) return false;
            try { a.startActivity(new Intent("android.intent.action.VIEW", u).addFlags(0x10000000)); } catch (RuntimeException e) { }
            return true;
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
            if (r.isForMainFrame()) v.loadDataWithBaseURL(HOME, OFFLINE, "text/html", "utf-8", null);
        }
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { a.recreate(); return true; }
    }

    static class Film extends WebChromeClient {
        final MainActivity a;
        Film(MainActivity a) { this.a = a; }
        @Override public void onShowCustomView(View v, CustomViewCallback c) { a.show(v, c); }
        @Override public void onHideCustomView() { a.shut(); }
    }

    static class Back implements ValueCallback<String> {
        final MainActivity a;
        Back(MainActivity a) { this.a = a; }
        @Override public void onReceiveValue(String s) { if (!"true".equals(s)) a.moveTaskToBack(true); }
    }
}
