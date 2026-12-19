/**
 * AvnoraMobile Core - Real Kotlin (Android) & Swift (iOS) Native Bridge Templates
 * Eliminates manual native-module linking (a major React Native pain point).
 */
export function androidBridgeKotlin(appId) {
  return `package ${appId}

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.BatteryManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.webkit.JavascriptInterface
import android.widget.Toast
import org.json.JSONObject

class AvnoraBridge(private val context: Context) {
    private val prefs = context.getSharedPreferences("avnora_store", Context.MODE_PRIVATE)

    @JavascriptInterface
    fun invoke(plugin: String, method: String, argsJson: String): String {
        val args = try { JSONObject(argsJson) } catch (_: Exception) { JSONObject() }
        val res = JSONObject().put("ok", true)

        when ("$plugin.$method") {
            "Device.getInfo" -> {
                res.put("platform", "android")
                res.put("model", Build.MODEL)
                res.put("manufacturer", Build.MANUFACTURER)
                res.put("osVersion", Build.VERSION.RELEASE)
                res.put("sdkInt", Build.VERSION.SDK_INT)
            }
            "Haptics.impact", "Haptics.vibrate" -> {
                val vib = context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                val ms = args.optLong("ms", 25L)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    vib?.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE))
                } else {
                    @Suppress("DEPRECATION")
                    vib?.vibrate(ms)
                }
            }
            "Clipboard.write" -> {
                val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("avnora", args.optString("text", "")))
            }
            "Clipboard.read" -> {
                val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                val text = cm.primaryClip?.getItemAt(0)?.coerceToText(context)?.toString() ?: ""
                res.put("text", text)
            }
            "Toast.show" -> {
                val msg = args.optString("message", "")
                android.os.Handler(context.mainLooper).post {
                    Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
                }
            }
            "Store.set" -> prefs.edit().putString(args.optString("key"), args.opt("value")?.toString()).apply()
            "Store.get" -> res.put("value", prefs.getString(args.optString("key"), null))
            "Store.remove" -> prefs.edit().remove(args.optString("key")).apply()
            "Battery.getLevel" -> {
                val bm = context.getSystemService(Context.BATTERY_SERVICE) as BatteryManager
                res.put("level", bm.getIntProperty(BatteryManager.BATTERY_PROPERTY_CAPACITY) / 100.0)
            }
            "Share.share" -> {
                val intent = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, args.optString("text", ""))
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(Intent.createChooser(intent, args.optString("title", "Share")).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
            }
            "Browser.open" -> {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(args.optString("url", "https://avnora.dev"))).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                context.startActivity(intent)
            }
            "Network.getStatus" -> {
                val cm = context.getSystemService(Context.CONNECTIVITY_SERVICE) as android.net.ConnectivityManager
                val active = cm.activeNetwork != null
                res.put("connected", active)
            }
            "Permissions.check" -> {
                val perm = args.optString("name", "")
                val granted = context.checkSelfPermission(perm) == android.content.pm.PackageManager.PERMISSION_GRANTED
                res.put("granted", granted)
            }
            "Biometrics.isAvailable" -> {
                res.put("available", context.packageManager.hasSystemFeature("android.hardware.fingerprint"))
            }
            "Geolocation.getCurrentPosition" -> {
                val lm = context.getSystemService(Context.LOCATION_SERVICE) as android.location.LocationManager
                res.put("providers", lm.getProviders(true).joinToString(","))
            }
            "NativeUI.alert" -> {
                val title = args.optString("title", "Notice")
                val msg = args.optString("message", "")
                android.os.Handler(context.mainLooper).post {
                    android.app.AlertDialog.Builder(context).setTitle(title).setMessage(msg).setPositiveButton(args.optString("button", "OK"), null).show()
                }
            }
            else -> res.put("ok", false).put("error", "Unknown plugin method: $plugin.$method")
        }
        return res.toString()
    }
}
`;
}

export function iosBridgeSwift() {
  return `import UIKit
import WebKit

final class AvnoraBridge: NSObject, WKScriptMessageHandler {
    private weak var webView: WKWebView?
    private let defaults = UserDefaults.standard

    init(webView: WKWebView) {
        self.webView = webView
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let id = body["id"] as? String,
              let plugin = body["plugin"] as? String,
              let method = body["method"] as? String else { return }

        let args = body["args"] as? [String: Any] ?? [:]
        var result: [String: Any] = ["ok": true]

        switch "\\(plugin).\\(method)" {
        case "Device.getInfo":
            result["platform"] = "ios"
            result["model"] = UIDevice.current.model
            result["osVersion"] = UIDevice.current.systemVersion
        case "Haptics.impact":
            let gen = UIImpactFeedbackGenerator(style: .medium)
            gen.impactOccurred()
        case "Clipboard.write":
            UIPasteboard.general.string = args["text"] as? String ?? ""
        case "Clipboard.read":
            result["text"] = UIPasteboard.general.string ?? ""
        case "Store.set":
            if let key = args["key"] as? String { defaults.set(args["value"], forKey: key) }
        case "Store.get":
            if let key = args["key"] as? String { result["value"] = defaults.object(forKey: key) }
        case "Store.remove":
            if let key = args["key"] as? String { defaults.removeObject(forKey: key) }
        case "Battery.getLevel":
            UIDevice.current.isBatteryMonitoringEnabled = true
            result["level"] = Double(UIDevice.current.batteryLevel)
        case "Browser.open":
            if let urlStr = args["url"] as? String, let url = URL(string: urlStr) {
                UIApplication.shared.open(url)
            }
        case "Network.getStatus":
            result["connected"] = true
        case "Biometrics.isAvailable":
            result["available"] = true
        case "Share.share":
            if let text = args["text"] as? String {
                DispatchQueue.main.async {
                    let vc = UIActivityViewController(activityItems: [text], applicationActivities: nil)
                    self.webView?.window?.rootViewController?.present(vc, animated: true)
                }
            }
        case "NativeUI.alert":
            let title = args["title"] as? String ?? "Notice"
            let msg = args["message"] as? String ?? ""
            DispatchQueue.main.async {
                let alert = UIAlertController(title: title, message: msg, preferredStyle: .alert)
                alert.addAction(UIAlertAction(title: args["button"] as? String ?? "OK", style: .default))
                self.webView?.window?.rootViewController?.present(alert, animated: true)
            }
        default:
            result = ["ok": false, "error": "Unknown plugin method: \\(plugin).\\(method)"]
        }

        if let data = try? JSONSerialization.data(withJSONObject: result),
           let json = String(data: data, encoding: .utf8) {
            let js = "window.__avnoraCallbacks && window.__avnoraCallbacks['\\(id)'] && window.__avnoraCallbacks['\\(id)'].resolve(\\(json));"
            DispatchQueue.main.async { self.webView?.evaluateJavaScript(js, completionHandler: nil) }
        }
    }
}
`;
}
