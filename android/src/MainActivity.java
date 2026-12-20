package app.familymedlog.preview;
import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.content.Intent;
import android.speech.RecognizerIntent;
import org.json.JSONObject;
import java.util.ArrayList;
import java.io.ByteArrayInputStream;
import java.io.IOException;

public class MainActivity extends Activity {
    private static final String ROOT="https://appassets.androidplatform.net/";
    private WebView page;
    private ValueCallback<Uri[]> fileCallback;
    private static int action(Intent intent){
        int n=intent.getIntExtra("screen",0);
        return n==1||n==2?n:0;
    }
    @Override protected void onCreate(Bundle saved){
        super.onCreate(saved);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        page=new WebView(this);
        setContentView(page);
        if(android.os.Build.VERSION.SDK_INT>=30){
            page.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                return WindowInsets.CONSUMED;
            });
            page.requestApplyInsets();
        }
        WebSettings settings=page.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        page.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest req){
                Uri u=req.getUrl();
                String path=u.getPath();
                if(u.toString().startsWith(ROOT)&&path!=null&&path.matches("/[A-Za-z0-9_.-]*")){
                    String file=path.length()==1?"index.html":path.substring(1);
                    String mime=file.endsWith(".js")?"application/javascript":file.endsWith(".css")?"text/css":file.endsWith(".png")?"image/png":file.endsWith(".svg")?"image/svg+xml":file.endsWith(".webmanifest")?"application/manifest+json":"text/html";
                    try{return new WebResourceResponse(mime,"UTF-8",getAssets().open(file));}catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest req){
                if(req.isForMainFrame()&&req.hasGesture()&&"https".equals(req.getUrl().getScheme()))openBrowser(req.getUrl());
                return true;
            }
        });
        page.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(fileCallback!=null)fileCallback.onReceiveValue(null);
                fileCallback=callback;
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*"),42);}
                catch(Exception e){fileCallback.onReceiveValue(null);fileCallback=null;}
                return true;
            }
        });
        page.addJavascriptInterface(new Bridge(),"FamilyAndroid");
        int screen=action(getIntent());
        page.loadUrl(ROOT+(screen==1?"#voice":screen==2?"#history":""));
    }
    private void openBrowser(Uri u){
        if(!"https".equals(u.getScheme())||u.getHost()==null)return;
        try{startActivity(new Intent(Intent.ACTION_VIEW,u).addCategory(Intent.CATEGORY_BROWSABLE));}catch(Exception ignored){}
    }
    private final class Bridge{
        @JavascriptInterface public void web(String url){runOnUiThread(()->openBrowser(Uri.parse(url)));}
        @JavascriptInterface public void listen(String locale){
            runOnUiThread(()->{
                Intent i=new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL,RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(RecognizerIntent.EXTRA_LANGUAGE,locale);
                i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS,1);
                try{startActivityForResult(i,41);}catch(Exception e){deliver("");}
            });
        }
    }
    private void deliver(String text){
        page.evaluateJavascript("window.familySpeech && window.familySpeech("+JSONObject.quote(text)+")",null);
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);
        if(intent.hasExtra("screen"))page.evaluateJavascript("window.familyOpen && window.familyOpen("+action(intent)+")",null);
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==41){
            ArrayList<String> list=result==RESULT_OK&&data!=null?data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS):null;
            deliver(list!=null&&!list.isEmpty()?list.get(0):"");
        }else if(request==42&&fileCallback!=null){
            Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
            fileCallback.onReceiveValue(uri!=null&&"content".equals(uri.getScheme())?new Uri[]{uri}:null);
            fileCallback=null;
        }
    }
    @Override protected void onDestroy(){
        page.removeJavascriptInterface("FamilyAndroid");
        page.destroy();super.onDestroy();
    }
}
