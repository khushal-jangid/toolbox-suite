package com.khushaljangid.toolbox;

import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.Settings;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.JavascriptInterface;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import android.view.View;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

public class MainActivity extends BridgeActivity {
    private long lastBackPressMs = 0L;
    private volatile boolean isDownloadingUpdate = false;
    private File pendingApkFile = null;

    private boolean isDownloadUrl(String url) {
        if (url == null) return false;
        String lower = url.toLowerCase();
        return lower.endsWith(".apk")
                || lower.contains("/releases/download/")
                || lower.contains("/releases/latest/download/");
    }

    private void emitUpdateEvent(String status, int percent, String message) {
        String safeMsg = (message == null ? "" : message.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " "));
        String js = String.format(
            "window.__onApkUpdateProgress && window.__onApkUpdateProgress({status:'%s',percent:%d,message:'%s'});",
            status, percent, safeMsg
        );
        runOnUiThread(() -> {
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().evaluateJavascript(js, null);
            }
        });
    }

    private void launchApkInstaller(File apkFile) {
        if (apkFile == null || !apkFile.exists()) {
            emitUpdateEvent("error", 0, "Downloaded APK file not found.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
            pendingApkFile = apkFile;
            emitUpdateEvent("permission_required", 100, "Allow 'Install unknown apps' for ToolBox Suite, then return.");
            try {
                Intent settingsIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + getPackageName()));
                settingsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(settingsIntent);
            } catch (Exception e) {
                emitUpdateEvent("error", 0, "Enable 'Install unknown apps' in Android Settings.");
            }
            return;
        }

        try {
            pendingApkFile = null;
            Uri apkUri = FileProvider.getUriForFile(this, getPackageName() + ".fileprovider", apkFile);
            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            emitUpdateEvent("installing", 100, "Opening Android installer...");
            startActivity(installIntent);
        } catch (Exception e) {
            emitUpdateEvent("error", 0, "Could not open installer: " + e.getMessage());
        }
    }

    private void startInAppApkUpdate(String apkUrl, String versionLabel) {
        if (isDownloadingUpdate) return;
        isDownloadingUpdate = true;
        emitUpdateEvent("downloading", 0, "Starting download...");

        new Thread(() -> {
            HttpURLConnection conn = null;
            InputStream in = null;
            FileOutputStream out = null;
            try {
                String currentUrl = apkUrl;
                for (int i = 0; i < 6; i++) {
                    conn = (HttpURLConnection) new URL(currentUrl).openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(30000);
                    conn.setInstanceFollowRedirects(false);
                    conn.setRequestProperty("User-Agent", "ToolBoxSuite-Android");
                    int code = conn.getResponseCode();
                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                        String loc = conn.getHeaderField("Location");
                        conn.disconnect();
                        if (loc == null || loc.isEmpty()) throw new Exception("Empty redirect");
                        currentUrl = loc;
                        continue;
                    }
                    if (code < 200 || code >= 300) {
                        throw new Exception("Server returned HTTP " + code);
                    }
                    break;
                }

                long total = conn.getContentLengthLong();
                File dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (dir == null) throw new Exception("Storage unavailable");
                if (!dir.exists()) dir.mkdirs();

                // Clean previous cached update APKs
                File[] oldFiles = dir.listFiles((d, name) -> name.startsWith("ToolBox-Suite-") && name.endsWith(".apk"));
                if (oldFiles != null) {
                    for (File f : oldFiles) f.delete();
                }

                String safeVer = (versionLabel == null ? "latest" : versionLabel).replaceAll("[^a-zA-Z0-9._-]", "");
                File outFile = new File(dir, "ToolBox-Suite-" + safeVer + ".apk");

                in = conn.getInputStream();
                out = new FileOutputStream(outFile);
                byte[] buf = new byte[16384];
                long received = 0;
                int lastPct = -1;
                int n;
                while ((n = in.read(buf)) != -1) {
                    out.write(buf, 0, n);
                    received += n;
                    if (total > 0) {
                        int pct = (int) Math.min(100, (received * 100L) / total);
                        if (pct != lastPct) {
                            lastPct = pct;
                            emitUpdateEvent("downloading", pct, "Downloading update... " + pct + "%");
                        }
                    }
                }
                out.flush();
                isDownloadingUpdate = false;
                runOnUiThread(() -> launchApkInstaller(outFile));
            } catch (Exception e) {
                isDownloadingUpdate = false;
                emitUpdateEvent("error", 0, "Download failed: " + e.getMessage());
            } finally {
                try { if (out != null) out.close(); } catch (Exception ignored) {}
                try { if (in != null) in.close(); } catch (Exception ignored) {}
                if (conn != null) conn.disconnect();
            }
        }).start();
    }

    private void startSystemDownload(String url, String userAgent, String contentDisposition, String mimeType) {
        try {
            Uri uri = Uri.parse(url);
            String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
            if (url.toLowerCase().contains(".apk") && !fileName.toLowerCase().endsWith(".apk")) {
                fileName = "ToolBox-Suite.apk";
            }
            DownloadManager.Request request = new DownloadManager.Request(uri);
            if (mimeType != null && !mimeType.isEmpty()) request.setMimeType(mimeType);
            String cookies = CookieManager.getInstance().getCookie(url);
            if (cookies != null) request.addRequestHeader("cookie", cookies);
            if (userAgent != null) request.addRequestHeader("User-Agent", userAgent);
            request.setDescription("Downloading file...");
            request.setTitle(fileName);
            request.allowScanningByMediaScanner();
            request.setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED);
            request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, fileName);
            DownloadManager dm = (DownloadManager) getSystemService(Context.DOWNLOAD_SERVICE);
            if (dm != null) {
                dm.enqueue(request);
                Toast.makeText(getApplicationContext(), "Downloading " + fileName + "...", Toast.LENGTH_SHORT).show();
            }
        } catch (Exception e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            } catch (Exception ignored) {}
        }
    }

    public class ToolBoxNativeBridge {
        @JavascriptInterface
        public int getVersionCode() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                    return (int) info.getLongVersionCode();
                }
                return info.versionCode;
            } catch (Exception e) {
                return 0;
            }
        }

        @JavascriptInterface
        public String getVersionName() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                return info.versionName != null ? info.versionName : "1.0.0";
            } catch (Exception e) {
                return "1.0.0";
            }
        }

        @JavascriptInterface
        public void downloadAndInstallApk(String apkUrl, String versionLabel) {
            startInAppApkUpdate(apkUrl, versionLabel);
        }

        @JavascriptInterface
        public void installPendingApk() {
            if (pendingApkFile != null && pendingApkFile.exists()) {
                runOnUiThread(() -> launchApkInstaller(pendingApkFile));
            }
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        if (pendingApkFile != null && pendingApkFile.exists()
                && Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && getPackageManager().canRequestPackageInstalls()) {
            launchApkInstaller(pendingApkFile);
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            // Respect Android status bar, cutout/notch, and bottom navigation bar insets
            View rootView = findViewById(android.R.id.content);
            if (rootView != null) {
                rootView.setBackgroundColor(0xFF09090B);
                ViewCompat.setOnApplyWindowInsetsListener(rootView, (v, insets) -> {
                    Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                    v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return insets;
                });
            }
        } catch (Exception ignored) {}

        try {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                WebView webView = this.bridge.getWebView();
                webView.getSettings().setDomStorageEnabled(true);
                webView.getSettings().setJavaScriptEnabled(true);
                webView.getSettings().setSupportMultipleWindows(false);
                webView.getSettings().setTextZoom(100);
                webView.getSettings().setUseWideViewPort(true);
                webView.getSettings().setLoadWithOverviewMode(true);
                webView.addJavascriptInterface(new ToolBoxNativeBridge(), "ToolBoxNative");

                this.bridge.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        Uri uri = request.getUrl();
                        String url = uri.toString();
                        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";

                        if (isDownloadUrl(url)) {
                            startInAppApkUpdate(url, "latest");
                            return true;
                        }
                        if ("http".equals(scheme) || "https".equals(scheme)) {
                            view.loadUrl(url);
                            return true;
                        }
                        return super.shouldOverrideUrlLoading(view, request);
                    }
                });

                webView.setDownloadListener(new DownloadListener() {
                    @Override
                    public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
                        if (url.startsWith("blob:") || url.startsWith("data:")) return;
                        startSystemDownload(url, userAgent, contentDisposition, mimeType);
                    }
                });
            }
        } catch (Exception ignored) {}

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = (bridge != null) ? bridge.getWebView() : null;
                if (webView == null) {
                    finish();
                    return;
                }
                if (webView.canGoBack()) {
                    webView.goBack();
                    return;
                }
                webView.evaluateJavascript(
                    "(function(){ try { return window.__toolboxHandleBack ? window.__toolboxHandleBack() : false; } catch(e) { return false; } })()",
                    value -> {
                        if ("true".equals(value)) return;
                        long now = System.currentTimeMillis();
                        if (now - lastBackPressMs < 2000L) {
                            finish();
                        } else {
                            lastBackPressMs = now;
                            Toast.makeText(getApplicationContext(), "Press back again to exit", Toast.LENGTH_SHORT).show();
                        }
                    }
                );
            }
        });
    }
}
