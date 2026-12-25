package io.github.thector0art.playground;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.AlertDialog;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.util.Base64;
import android.util.Log;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.MimeTypeMap;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.webkit.WebViewAssetLoader;

import org.json.JSONArray;

import java.io.OutputStream;
import java.util.Locale;

/** 앱 안에 들어 있는 게임(assets/www)을 보여 주는 화면. 바깥 웹사이트는 열지 않아요. */
public class MainActivity extends ComponentActivity {
    private static final String HOST = WebViewAssetLoader.DEFAULT_DOMAIN;
    private static final String HOME = "https://" + HOST + "/index.html";
    private static final String GOOGLE_TTS = "com.google.android.tts";

    private WebView web;
    private TextToSpeech tts;
    private volatile boolean ttsReady;
    private PermissionRequest micRequest;
    private ValueCallback<Uri[]> fileCallback;

    private final ActivityResultLauncher<String> askMic =
            registerForActivityResult(new ActivityResultContracts.RequestPermission(), ok -> {
                if (micRequest == null) return;
                if (ok) micRequest.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else micRequest.deny();
                micRequest = null;
            });
    private final ActivityResultLauncher<String> pickFile =
            registerForActivityResult(new ActivityResultContracts.GetContent(), uri -> {
                if (fileCallback != null) fileCallback.onReceiveValue(uri == null ? null : new Uri[]{uri});
                fileCallback = null;
            });

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        web = new WebView(this);
        setContentView(web);
        WebSettings ws = web.getSettings();
        ws.setJavaScriptEnabled(true);
        ws.setDomStorageEnabled(true);
        ws.setMediaPlaybackRequiresUserGesture(false);
        ws.setAllowFileAccess(false);
        ws.setAllowContentAccess(true);              // 고른 기록 파일(content://) 읽기
        ws.setTextZoom(100);
        ws.setSupportZoom(false);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setLongClickable(false);
        WebView.setWebContentsDebuggingEnabled((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0);

        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", path -> asset(path)).build();
        web.setWebViewClient(new Client(loader));
        web.setWebChromeClient(new Chrome());
        web.addJavascriptInterface(new Bridge(), "AndroidApp");

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                boolean home = HOME.equals(web.getUrl());
                new AlertDialog.Builder(MainActivity.this)
                        .setTitle(home ? R.string.exit_title : R.string.go_home_title)
                        .setPositiveButton(R.string.yes, (d, w) -> {
                            if (home) finish();
                            else web.loadUrl(HOME);
                        })
                        .setNegativeButton(R.string.no, null)
                        .setOnDismissListener(d -> hideBars())
                        .show();
            }
        });

        startTts();
        web.loadUrl(HOME);
    }

    /** 앱 안의 파일을 돌려줘요. 없는 파일은 404로 답해요. */
    private WebResourceResponse asset(String path) {
        try {
            String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
            String mime;
            switch (ext) {
                case "js": case "mjs": mime = "text/javascript"; break;
                case "json": mime = "application/json"; break;
                case "svg": mime = "image/svg+xml"; break;
                case "woff2": mime = "font/woff2"; break;
                case "m4a": mime = "audio/mp4"; break;
                case "ogg": case "opus": mime = "audio/ogg"; break;
                default:
                    mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
                    if (mime == null) mime = "application/octet-stream";
            }
            boolean text = mime.startsWith("text/") || mime.endsWith("json") || mime.endsWith("svg+xml");
            return new WebResourceResponse(mime, text ? "utf-8" : null, getAssets().open("www/" + path));
        } catch (java.io.IOException e) {
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", null,
                    new java.io.ByteArrayInputStream(new byte[0]));
        }
    }

    private void hideBars() {
        getWindow().setDecorFitsSystemWindows(false);
        WindowInsetsController c = getWindow().getInsetsController();
        if (c == null) return;
        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        c.hide(WindowInsets.Type.systemBars());
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) hideBars();
    }

    @Override
    protected void onPause() {
        super.onPause();
        web.onPause();
        if (tts != null) tts.stop();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onDestroy() {
        if (tts != null) tts.shutdown();
        web.destroy();
        super.onDestroy();
    }

    private void js(String code) {
        runOnUiThread(() -> {
            if (!isDestroyed()) web.evaluateJavascript("window.__app&&__app." + code, null);
        });
    }

    /* ---------- 읽어 주기 ---------- */
    private void startTts() {
        boolean google;
        try {
            getPackageManager().getPackageInfo(GOOGLE_TTS, 0);
            google = true;
        } catch (PackageManager.NameNotFoundException e) {
            google = false;
        }
        TextToSpeech.OnInitListener ready = status -> {
            if (status != TextToSpeech.SUCCESS) return;
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { js("tts('" + id + "','start')"); }
                @Override public void onDone(String id) { js("tts('" + id + "','end')"); }
                @Override public void onError(String id) { onError(id, TextToSpeech.ERROR); }
                @Override public void onError(String id, int code) {
                    Log.w("AndroidApp", "읽어 주기 오류 " + code);
                    js("tts('" + id + "','error')");
                }
                @Override public void onRangeStart(String id, int start, int end, int frame) {
                    js("tts('" + id + "','boundary'," + start + ")");
                }
            });
            ttsReady = true;
            js("ttsReady()");
        };
        // 다른 게임과 같은 구글 목소리를 먼저 써요
        tts = google ? new TextToSpeech(this, ready, GOOGLE_TTS) : new TextToSpeech(this, ready);
    }

    /* ---------- 웹 화면 ---------- */
    private class Client extends WebViewClient {
        private final WebViewAssetLoader loader;

        Client(WebViewAssetLoader loader) { this.loader = loader; }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            return loader.shouldInterceptRequest(r.getUrl());
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !HOST.equals(r.getUrl().getHost());      // 앱 밖 주소는 열지 않아요
        }

        @Override
        public void onPageStarted(WebView v, String url, Bitmap icon) {
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
            if (tts != null) tts.stop();
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            startActivity(new Intent(MainActivity.this, MainActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK));
            finish();
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest r) {
            boolean mic = false;
            for (String s : r.getResources()) mic |= PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(s);
            if (!mic) {
                r.deny();
            } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                micRequest = r;
                askMic.launch(Manifest.permission.RECORD_AUDIO);
            }
        }

        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (fileCallback != null) fileCallback.onReceiveValue(null);
            fileCallback = cb;
            pickFile.launch("*/*");
            return true;
        }
    }

    /** app-bridge.js에서 부르는 기능들 */
    private class Bridge {
        @JavascriptInterface
        public String voices() {
            JSONArray a = new JSONArray();
            if (ttsReady) {
                if (tts.isLanguageAvailable(Locale.KOREA) >= TextToSpeech.LANG_AVAILABLE) a.put("ko");
                if (tts.isLanguageAvailable(Locale.US) >= TextToSpeech.LANG_AVAILABLE) a.put("en");
            }
            return a.toString();
        }

        @JavascriptInterface
        public boolean speak(String id, String text, String lang, float rate, float pitch, float volume) {
            if (!ttsReady) return false;
            tts.setLanguage(lang.toLowerCase(Locale.ROOT).startsWith("en") ? Locale.US : Locale.KOREA);
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);
            Bundle b = new Bundle();
            b.putFloat(TextToSpeech.Engine.KEY_PARAM_VOLUME, volume);
            return tts.speak(text, TextToSpeech.QUEUE_FLUSH, b, id) == TextToSpeech.SUCCESS;
        }

        @JavascriptInterface
        public void stopSpeak() {
            if (ttsReady) tts.stop();
        }

        @JavascriptInterface
        public void saveFile(String name, String mime, String base64) {
            boolean image = mime.startsWith("image/");
            ContentResolver cr = getContentResolver();
            ContentValues cv = new ContentValues();
            cv.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            cv.put(MediaStore.MediaColumns.MIME_TYPE, mime.split(";")[0]);
            cv.put(MediaStore.MediaColumns.RELATIVE_PATH,
                    (image ? Environment.DIRECTORY_PICTURES : Environment.DIRECTORY_DOWNLOADS) + "/슈연린팜");
            Uri uri = null;
            try {
                uri = cr.insert(image ? MediaStore.Images.Media.EXTERNAL_CONTENT_URI
                        : MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                try (OutputStream o = cr.openOutputStream(uri)) {
                    o.write(Base64.decode(base64, Base64.DEFAULT));
                }
                toast(image ? R.string.saved_picture : R.string.saved_file);
            } catch (Exception e) {
                if (uri != null) cr.delete(uri, null, null);
                saveFailed();
            }
        }

        @JavascriptInterface
        public void saveFailed() { toast(R.string.save_failed); }

        @JavascriptInterface
        public void print() {
            runOnUiThread(() -> getSystemService(PrintManager.class).print(getString(R.string.app_name),
                    web.createPrintDocumentAdapter("슈연린팜"), new PrintAttributes.Builder().build()));
        }

        @JavascriptInterface
        public void orientation(String o) {
            runOnUiThread(() -> setRequestedOrientation(
                    o.startsWith("landscape") ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                            : o.startsWith("portrait") ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                            : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }

        private void toast(int text) {
            runOnUiThread(() -> Toast.makeText(MainActivity.this, text, Toast.LENGTH_LONG).show());
        }
    }
}
