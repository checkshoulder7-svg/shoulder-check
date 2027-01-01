# Outlines of the Android classes the app uses, so it can be compiled without the whole Android kit. The phone supplies the real ones.
import os,sys
O=sys.argv[1]; C='android.content.Context'; V='android.view.View'
F={
'android/os/Bundle':'public final class Bundle{}',
'android/content/Context':'public abstract class Context{public void startActivity(Intent i){}}',
'android/content/ContextWrapper':'public class ContextWrapper extends Context{}',
'android/content/Intent':'public class Intent{public Intent(String a,android.net.Uri u){}public android.net.Uri getData(){return null;}public Intent addFlags(int f){return this;}}',
'android/net/Uri':'public abstract class Uri{public abstract String getHost();public abstract String getScheme();public abstract String getEncodedFragment();}',
'android/view/ContextThemeWrapper':'public class ContextThemeWrapper extends android.content.ContextWrapper{}',
'android/view/Window':'public abstract class Window{public abstract View getDecorView();}',
'android/view/View':f'public class View{{public View({C} c){{}}public void setBackgroundColor(int c){{}}public void setOverScrollMode(int m){{}}public void setVisibility(int v){{}}public void setKeepScreenOn(boolean b){{}}public void setSystemUiVisibility(int v){{}}}}',
'android/view/ViewGroup':f'public abstract class ViewGroup extends View{{public ViewGroup({C} c){{super(c);}}public void addView(View v,LayoutParams p){{}}public void removeView(View v){{}}public static class LayoutParams{{public LayoutParams(int w,int h){{}}}}public static class MarginLayoutParams extends LayoutParams{{public MarginLayoutParams(int w,int h){{super(w,h);}}}}}}',
'android/widget/FrameLayout':f'public class FrameLayout extends android.view.ViewGroup{{public FrameLayout({C} c){{super(c);}}public static class LayoutParams extends android.view.ViewGroup.MarginLayoutParams{{public LayoutParams(int w,int h){{super(w,h);}}}}}}',
'android/widget/AbsoluteLayout':f'public class AbsoluteLayout extends android.view.ViewGroup{{public AbsoluteLayout({C} c){{super(c);}}}}',
'android/app/Activity':f'public class Activity extends android.view.ContextThemeWrapper{{protected void onCreate(android.os.Bundle b){{}}protected void onNewIntent(android.content.Intent i){{}}protected void onPause(){{}}protected void onResume(){{}}protected void onDestroy(){{}}public void onBackPressed(){{}}public android.content.Intent getIntent(){{return null;}}public void setIntent(android.content.Intent i){{}}public void setContentView({V} v){{}}public android.view.Window getWindow(){{return null;}}public void setRequestedOrientation(int o){{}}public boolean moveTaskToBack(boolean b){{return true;}}public void recreate(){{}}}}',
'android/webkit/ValueCallback':'public interface ValueCallback<T>{void onReceiveValue(T v);}',
'android/webkit/WebResourceRequest':'public interface WebResourceRequest{android.net.Uri getUrl();boolean isForMainFrame();}',
'android/webkit/WebResourceError':'public abstract class WebResourceError{}',
'android/webkit/RenderProcessGoneDetail':'public abstract class RenderProcessGoneDetail{}',
'android/webkit/WebSettings':'public abstract class WebSettings{'+''.join(f'public abstract void set{n}({t} v);' for n,t in[('JavaScriptEnabled','boolean'),('DomStorageEnabled','boolean'),('MediaPlaybackRequiresUserGesture','boolean'),('AllowFileAccess','boolean'),('AllowContentAccess','boolean'),('TextZoom','int')])+'}',
'android/webkit/WebViewClient':'public class WebViewClient{public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return false;}public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){}public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){return false;}}',
'android/webkit/WebChromeClient':f'public class WebChromeClient{{public interface CustomViewCallback{{void onCustomViewHidden();}}public void onShowCustomView({V} v,CustomViewCallback c){{}}public void onHideCustomView(){{}}}}',
'android/webkit/CookieManager':'public abstract class CookieManager{public static CookieManager getInstance(){return null;}public abstract void setAcceptCookie(boolean b);public abstract void setAcceptThirdPartyCookies(WebView v,boolean b);public abstract void flush();}',
'android/webkit/WebView':f'public class WebView extends android.widget.AbsoluteLayout{{public WebView({C} c){{super(c);}}public WebSettings getSettings(){{return null;}}public void setWebViewClient(WebViewClient c){{}}public void setWebChromeClient(WebChromeClient c){{}}public void loadUrl(String u){{}}public void loadDataWithBaseURL(String a,String b,String c,String d,String e){{}}public void evaluateJavascript(String s,ValueCallback<String> c){{}}public void onPause(){{}}public void onResume(){{}}public void destroy(){{}}}}'}
for k,v in F.items(): p=os.path.join(O,k+'.java'); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'w').write('package '+os.path.dirname(k).replace('/','.')+';\n'+v+'\n')
