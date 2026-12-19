import fs from 'node:fs';
import path from 'node:path';
import { androidBridgeKotlin, iosBridgeSwift } from './NativeBridgeTemplates.js';

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

export function addPlatform(projectRoot, platform, config) {
  const appId = config.appId || 'com.avnora.mobile';
  const appName = config.appName || 'AvnoraMobile';

  if (platform === 'android') {
    const androidDir = path.join(projectRoot, 'android');
    const pkgPath = appId.replace(/\./g, '/');
    const javaDir = path.join(androidDir, 'app', 'src', 'main', 'java', pkgPath);
    const assetsDir = path.join(androidDir, 'app', 'src', 'main', 'assets', 'public');
    fs.mkdirSync(javaDir, { recursive: true });
    fs.mkdirSync(assetsDir, { recursive: true });

    fs.writeFileSync(path.join(androidDir, 'settings.gradle'), `rootProject.name = "${appName}"\ninclude(":app")\n`);
    fs.writeFileSync(
      path.join(androidDir, 'app', 'build.gradle'),
      `plugins {\n    id 'com.android.application'\n    id 'org.jetbrains.kotlin.android'\n}\nandroid {\n    namespace "${appId}"\n    compileSdk 35\n    defaultConfig {\n        applicationId "${appId}"\n        minSdk 24\n        targetSdk 35\n        versionCode 1\n        versionName "1.0.0"\n    }\n}\ndependencies {\n    implementation 'androidx.appcompat:appcompat:1.7.0'\n}\n`
    );

    fs.writeFileSync(
      path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml'),
      `<manifest xmlns:android="http://schemas.android.com/apk/res/android">\n  <uses-permission android:name="android.permission.INTERNET" />\n  <uses-permission android:name="android.permission.VIBRATE" />\n  <application android:label="${appName}">\n    <activity android:name=".MainActivity" android:exported="true">\n      <intent-filter>\n        <action android:name="android.intent.action.MAIN" />\n        <category android:name="android.intent.category.LAUNCHER" />\n      </intent-filter>\n    </activity>\n  </application>\n</manifest>\n`
    );

    fs.writeFileSync(path.join(javaDir, 'AvnoraBridge.kt'), androidBridgeKotlin(appId));

    fs.writeFileSync(
      path.join(javaDir, 'MainActivity.kt'),
      `package ${appId}\n\nimport android.annotation.SuppressLint\nimport android.os.Bundle\nimport android.webkit.WebView\nimport androidx.appcompat.app.AppCompatActivity\n\nclass MainActivity : AppCompatActivity() {\n    @SuppressLint("SetJavaScriptEnabled")\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        val webView = WebView(this)\n        webView.settings.javaScriptEnabled = true\n        webView.settings.domStorageEnabled = true\n        webView.addJavascriptInterface(AvnoraBridge(this), "AvnoraAndroid")\n        webView.loadUrl("file:///android_asset/public/index.html")\n        setContentView(webView)\n    }\n}\n`
    );
    return { platform: 'android', dir: androidDir };
  }

  if (platform === 'ios') {
    const iosDir = path.join(projectRoot, 'ios');
    const appDir = path.join(iosDir, 'App');
    fs.mkdirSync(path.join(appDir, 'public'), { recursive: true });

    fs.writeFileSync(
      path.join(appDir, 'Info.plist'),
      `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>\n  <key>CFBundleDisplayName</key><string>${appName}</string>\n  <key>CFBundleIdentifier</key><string>${appId}</string>\n</dict></plist>\n`
    );

    fs.writeFileSync(path.join(appDir, 'AvnoraBridge.swift'), iosBridgeSwift());

    fs.writeFileSync(
      path.join(appDir, 'ViewController.swift'),
      `import UIKit\nimport WebKit\n\nclass ViewController: UIViewController {\n    private var bridge: AvnoraBridge?\n    override func loadView() {\n        let config = WKWebViewConfiguration()\n        let webView = WKWebView(frame: .zero, configuration: config)\n        let avnoraBridge = AvnoraBridge(webView: webView)\n        self.bridge = avnoraBridge\n        config.userContentController.add(avnoraBridge, name: "avnora")\n        view = webView\n        if let url = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "public") {\n            webView.loadFileURL(url, allowingReadAccessTo: url.deletingLastPathComponent())\n        }\n    }\n}\n`
    );
    return { platform: 'ios', dir: iosDir };
  }

  throw new Error(`Unsupported platform '${platform}'. Use 'android' or 'ios'.`);
}

export function syncWebAssets(projectRoot, config) {
  const webDir = path.resolve(projectRoot, config.webDir || 'dist');
  if (!fs.existsSync(webDir)) {
    throw new Error(`Web build directory not found: ${config.webDir || 'dist'}`);
  }

  const synced = [];
  if (fs.existsSync(path.join(projectRoot, 'android'))) {
    const dest = path.join(projectRoot, 'android', 'app', 'src', 'main', 'assets', 'public');
    copyDir(webDir, dest);
    fs.writeFileSync(path.join(dest, 'avnora.config.json'), JSON.stringify(config, null, 2));
    synced.push('android');
  }
  if (fs.existsSync(path.join(projectRoot, 'ios'))) {
    const dest = path.join(projectRoot, 'ios', 'App', 'public');
    copyDir(webDir, dest);
    fs.writeFileSync(path.join(dest, 'avnora.config.json'), JSON.stringify(config, null, 2));
    synced.push('ios');
  }
  return synced;
}
