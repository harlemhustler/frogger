import SwiftUI
import WebKit
import UniformTypeIdentifiers

@main
struct FroggerDeviceApp: App {
    var body: some Scene { WindowGroup { GorgonView().ignoresSafeArea(.container, edges: .bottom) } }
}

struct GorgonView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }
    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        if let url = Bundle.main.url(forResource: "native-bridge", withExtension: "js"), let script = try? String(contentsOf: url, encoding: .utf8) {
            config.userContentController.addUserScript(WKUserScript(source: script, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        }
        config.userContentController.addScriptMessageHandler(context.coordinator, contentWorld: .page, name: "froggerFiles")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = context.coordinator
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.06, green: 0.24, blue: 0.19, alpha: 1)
        context.coordinator.web = web
        web.load(URLRequest(url: URL(string: "https://0tfkgf-dc.myshopify.com/")!))
        return web
    }
    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate, WKScriptMessageHandlerWithReply, UIDocumentPickerDelegate {
        weak var web: WKWebView?
        let store = FolderStore()
        private var pickerReply: ((Any?, String?) -> Void)?
        private var pickerWritable = true
        private let io = DispatchQueue(label: "frogger.files", qos: .userInitiated)
        private func trusted(_ url: URL?) -> Bool {
            url?.scheme == "https" && url?.host == "0tfkgf-dc.myshopify.com" && (url?.port == nil || url?.port == 443)
        }
        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            if navigationAction.targetFrame?.isMainFrame == false { decisionHandler(.allow); return }
            guard trusted(navigationAction.request.url) else {
                if let url = navigationAction.request.url, url.scheme == "https" { UIApplication.shared.open(url) }
                decisionHandler(.cancel); return
            }
            decisionHandler(.allow)
        }
        func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage, replyHandler: @escaping (Any?, String?) -> Void) {
            guard message.frameInfo.isMainFrame,
                  message.frameInfo.securityOrigin.protocol == "https",
                  message.frameInfo.securityOrigin.host == "0tfkgf-dc.myshopify.com",
                  trusted(web?.url), let body = message.body as? [String: Any], let method = body["method"] as? String else {
                replyHandler(nil, "Untrusted device request."); return
            }
            let params = body["params"] as? [String: Any] ?? [:]
            if method == "chooseDirectory" {
                guard pickerReply == nil else { replyHandler(nil, "A folder picker is already open."); return }
                pickerReply = replyHandler
                pickerWritable = (params["mode"] as? String) != "source"
                let picker = UIDocumentPickerViewController(forOpeningContentTypes: [.folder], asCopy: false)
                picker.allowsMultipleSelection = false
                picker.delegate = self
                guard var presenter = web?.window?.rootViewController else { pickerReply = nil; replyHandler(nil, "Device window is unavailable."); return }
                while let shown = presenter.presentedViewController { presenter = shown }
                presenter.present(picker, animated: true)
                return
            }
            io.async {
                do {
                    guard let id = params["directoryId"] as? String else { throw FolderError.message("Choose a device folder first.") }
                    let result: [String: Any]
                    if method == "readFiles" { result = try self.store.readFiles(id: id) }
                    else if method == "writeFiles", let files = params["files"] as? [[String: Any]] { result = try self.store.writeFiles(id: id, files: files) }
                    else { throw FolderError.message("Unsupported device request.") }
                    DispatchQueue.main.async { replyHandler(result, nil) }
                } catch { DispatchQueue.main.async { replyHandler(nil, error.localizedDescription) } }
            }
        }
        func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
            let reply = pickerReply; pickerReply = nil
            do { guard let url = urls.first else { throw FolderError.message("CANCELLED") }; reply?(try store.remember(url: url, writable: pickerWritable), nil) }
            catch { reply?(nil, error.localizedDescription) }
        }
        func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) { let reply = pickerReply; pickerReply = nil; reply?(nil, "CANCELLED") }
    }
}
