package com.harlemhustler.frogger;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.TextView;
import androidx.webkit.*;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final String HOST="0tfkgf-dc.myshopify.com", ORIGIN="https://"+HOST;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private FolderStore folders;private WebView web;
    private JavaScriptReplyProxy pickerReply;private String pickerId;private boolean pickerWritable;
    private String script;
    private boolean trusted(Uri uri){return uri!=null&&"https".equals(uri.getScheme())&&HOST.equals(uri.getHost())&&(uri.getPort()==-1||uri.getPort()==443);}
    @Override public void onCreate(Bundle state){
        super.onCreate(state);folders=new FolderStore(this);
        try{try(java.io.InputStream input=getAssets().open("native-bridge.js");java.io.ByteArrayOutputStream output=new java.io.ByteArrayOutputStream()){byte[] bytes=new byte[8192];int count;while((count=input.read(bytes))!=-1)output.write(bytes,0,count);script=new String(output.toByteArray(),StandardCharsets.UTF_8);}}catch(Exception e){throw new IllegalStateException(e);}
        web=new WebView(this);web.setFitsSystemWindows(true);setContentView(web);
        WebSettings settings=web.getSettings();settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);settings.setAllowFileAccess(false);settings.setAllowContentAccess(false);settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if(!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)){TextView error=new TextView(this);error.setText("Update Android System WebView to use device folders.");setContentView(error);return;}
        WebViewCompat.addWebMessageListener(web,"froggerFiles",Collections.singleton(ORIGIN),(view,message,origin,mainFrame,reply)->{
            if(!mainFrame||!trusted(origin)){return;}
            String id="";
            try{
                JSONObject request=new JSONObject(message.getData());id=request.getString("id");String method=request.getString("method");JSONObject params=request.optJSONObject("params");if(params==null)params=new JSONObject();
                if(method.equals("chooseDirectory")){
                    if(pickerReply!=null)throw new Exception("A device folder picker is already open.");
                    pickerReply=reply;pickerId=id;pickerWritable=!"source".equals(params.optString("mode"));
                    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION|Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
                    if(folders.last()!=null)pick.putExtra("android.provider.extra.INITIAL_URI",folders.last());
                    startActivityForResult(pick,40);return;
                }
                final String requestId=id;final JSONObject args=params;
                io.execute(()->{try{JSONObject result;
                    if(method.equals("readFiles"))result=folders.readFiles(args.getString("directoryId"));
                    else if(method.equals("writeFiles"))result=folders.writeFiles(args.getString("directoryId"),args.getJSONArray("files"));
                    else throw new Exception("Unsupported device request.");
                    runOnUiThread(()->respond(reply,requestId,result,null,null));
                }catch(Exception e){runOnUiThread(()->respond(reply,requestId,null,"DEVICE_ERROR",e.getMessage()));}});
            }catch(Exception e){respond(reply,id,null,"DEVICE_ERROR",e.getMessage());}
        });
        if(WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT))WebViewCompat.addDocumentStartJavaScript(web,script,Collections.singleton(ORIGIN));
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url){if(trusted(Uri.parse(url)))view.evaluateJavascript(script,null);}
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                if(trusted(request.getUrl()))return false;
                if(request.isForMainFrame()&&"https".equals(request.getUrl().getScheme()))startActivity(new Intent(Intent.ACTION_VIEW,request.getUrl()));return true;
            }
        });
        web.loadUrl(ORIGIN+"/");
    }
    private void respond(JavaScriptReplyProxy reply,String id,JSONObject result,String code,String message){
        try{JSONObject response=new JSONObject().put("id",id);if(code==null)response.put("result",result);else response.put("error",new JSONObject().put("code",code).put("message",message==null?"Device request failed":message));reply.postMessage(response.toString());}catch(Exception ignored){}
    }
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);if(requestCode!=40||pickerReply==null)return;
        JavaScriptReplyProxy reply=pickerReply;String id=pickerId;pickerReply=null;pickerId=null;
        if(resultCode!=RESULT_OK||data==null||data.getData()==null){respond(reply,id,null,"CANCELLED","Folder selection cancelled.");return;}
        try{int flags=data.getFlags()&(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);getContentResolver().takePersistableUriPermission(data.getData(),flags);respond(reply,id,folders.remember(data.getData(),pickerWritable),null,null);}catch(Exception e){respond(reply,id,null,"DEVICE_ERROR",e.getMessage());}
    }
    @Override public void onBackPressed(){if(web!=null&&web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onDestroy(){io.shutdown();if(web!=null)web.destroy();super.onDestroy();}
}
