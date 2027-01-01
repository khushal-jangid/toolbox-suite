package com.khushaljangid.toolbox;

import android.app.DownloadManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.webkit.CookieManager;
import android.webkit.DownloadListener;
import android.webkit.URLUtil;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    private long lastBackPressMs = 0L;

    private boolean isDownloadUrl(String url) {
        if (url == null) return false;
        String lower = url.toLowerCase();
        return lower.endsWith(".apk")
                || lower.contains("/releases/download/")
                || lower.contains("/releases/latest/download/");
    }

    private void startSystemDownload(String url, String userAgent, String contentDisposition, String mimeType) {
        try {
            Uri uri = Uri.parse(url);
            String fileName = URLUtil.guessFileName(url, contentDisposition, mimeType);
            if (url.toLowerCase().contains(".apk") && !fileName.toLowerCase().endsWith(".apk")) {
                fileName = "ToolBox-Suite.apk";
            }
            DownloadManager.Request request = new DownloadManager.Request(uri);
            if (mimeType != null && !mimeType.isEmpty()) {
                request.setMimeType(mimeType);
            } else if (url.toLowerCase().contains(".apk")) {
                request.setMimeType("application/vnd.android.package-archive");
            }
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

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            if (this.bridge != null && this.bridge.getWebView() != null) {
                WebView webView = this.bridge.getWebView();
                webView.getSettings().setDomStorageEnabled(true);
                webView.getSettings().setJavaScriptEnabled(true);
                webView.getSettings().setSupportMultipleWindows(false);

                // Keep all tool links INSIDE the app WebView; send only APK downloads to DownloadManager.
                this.bridge.setWebViewClient(new BridgeWebViewClient(this.bridge) {
                    @Override
                    public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                        Uri uri = request.getUrl();
                        String url = uri.toString();
                        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";

                        if (isDownloadUrl(url)) {
                            startSystemDownload(url, view.getSettings().getUserAgentString(), null, null);
                            return true;
                        }
                        if ("http".equals(scheme) || "https".equals(scheme)) {
                            // Load directly inside the app WebView
                            view.loadUrl(url);
                            return true;
                        }
                        return super.shouldOverrideUrlLoading(view, request);
                    }
                });

                webView.setDownloadListener(new DownloadListener() {
                    @Override
                    public void onDownloadStart(String url, String userAgent, String contentDisposition, String mimeType, long contentLength) {
                        if (url.startsWith("blob:") || url.startsWith("data:")) {
                            return;
                        }
                        startSystemDownload(url, userAgent, contentDisposition, mimeType);
                    }
                });
            }
        } catch (Exception ignored) {}

        // Proper Android Back button handling (never dumps user straight to home screen)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = (bridge != null) ? bridge.getWebView() : null;
                if (webView == null) {
                    finish();
                    return;
                }

                // 1. If viewing an external tool page or WebView has history, step back in WebView first
                if (webView.canGoBack()) {
                    webView.goBack();
                    return;
                }

                // 2. Otherwise let React SPA close modals/drawer or pop previous category/view
                webView.evaluateJavascript(
                    "(function(){ try { return window.__toolboxHandleBack ? window.__toolboxHandleBack() : false; } catch(e) { return false; } })()",
                    value -> {
                        if ("true".equals(value)) {
                            return;
                        }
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
