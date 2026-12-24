import AppKit
import UniformTypeIdentifiers
import WebKit

@MainActor
final class Monitor: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply, WKUIDelegate {
    private var window: NSWindow!
    private var view: WKWebView!
    private var files = [URL]()
    private let start = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "web")!
    private var python = URL(fileURLWithPath: UserDefaults.standard.string(forKey: "ReaderPython") ?? "/dev/null")
    private var worker: Process?

    func applicationDidFinishLaunching(_ notification: Notification) {
        configureMenus()
        Language.shared.onChange = { [weak self] in self?.configureMenus() }
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "atlas")
        Language.shared.connect(config)
        view = WKWebView(frame: .zero, configuration: config)
        view.navigationDelegate = self
        view.uiDelegate = self
        view.underPageBackgroundColor = .black
        let screen = NSScreen.main!.visibleFrame
        window = NSWindow(contentRect: NSRect(x: 0,y: 0,width: min(1550,screen.width),height: min(980,screen.height-36)),
                          styleMask: [.titled,.closable,.miniaturizable,.resizable], backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.contentMinSize = NSSize(width: 920,height: 560)
        window.title = "ATLAS Monitor"
        window.appearance = NSAppearance(named: .darkAqua)
        window.contentView = view
        window.center()
        window.makeKeyAndOrderFront(nil)
        view.loadFileURL(start, allowingReadAccessTo: start.deletingLastPathComponent())
        NSApp.activate(ignoringOtherApps: true)
    }

    private func configureMenus() {
        let menu = NSMenu()
        let main = NSMenu()
        menu.addItem(withTitle: "", action: nil, keyEquivalent: "").submenu = main
        main.addItem(withTitle: tr("quit"), action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let edit = NSMenu(title: tr("edit"))
        menu.addItem(withTitle: tr("edit"), action: nil, keyEquivalent: "").submenu = edit
        for (label, key, action) in [("cut","x","cut:"),("copy","c","copy:"),("paste","v","paste:"),("selectAll","a","selectAll:")] {
            edit.addItem(withTitle: tr(label), action: Selector(action), keyEquivalent: key)
        }
        NSApp.mainMenu = menu
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func applicationWillTerminate(_ notification: Notification) {
        if let worker, worker.isRunning { worker.terminate() }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
        let url = action.request.url
        if action.navigationType == .linkActivated, let url, url.scheme == "https" {
            NSWorkspace.shared.open(url)
        }
        decisionHandler(url == start ? .allow : .cancel)
    }

    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters,
                 initiatedByFrame frame: WKFrameInfo,
                 completionHandler: @escaping @MainActor @Sendable ([URL]?) -> Void) {
        guard frame.isMainFrame, webView.url == start else { return completionHandler(nil) }
        let panel = NSOpenPanel()
        panel.allowedContentTypes = [.xml]
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.beginSheetModal(for: window) { result in
            completionHandler(result == .OK ? panel.urls : nil)
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping @MainActor @Sendable () -> Void) {
        let alert = NSAlert()
        alert.messageText = message
        alert.runModal()
        completionHandler()
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage,
        replyHandler reply: @escaping @MainActor @Sendable (Any?,String?) -> Void) {
        guard message.frameInfo.isMainFrame, message.webView?.url == start, worker == nil,
              let body = message.body as? [String:Any] else { return reply(nil,tr("busy")) }
        do {
            switch body["action"] as? String {
            case "status":
                reply(FileManager.default.isExecutableFile(atPath: python.path) ? python.path : "", nil)
            case "python":
                let panel = NSOpenPanel()
                panel.title = tr("pickPython")
                panel.showsHiddenFiles = true
                panel.resolvesAliases = false
                guard panel.runModal() == .OK, let url = panel.url else { return reply("",nil) }
                guard url.lastPathComponent.hasPrefix("python"), FileManager.default.isExecutableFile(atPath: url.path)
                else { return reply(nil,tr("notPython")) }
                python = url
                reply(url.path,nil)
            case "choose":
                let panel = NSOpenPanel()
                panel.title = tr("pickRoot")
                panel.canChooseDirectories = true
                panel.allowsMultipleSelection = true
                guard panel.runModal() == .OK else { return reply([],nil) }
                var selected = Set<URL>()
                for url in panel.urls {
                    let items = url.hasDirectoryPath ? try FileManager.default.contentsOfDirectory(
                        at: url, includingPropertiesForKeys: [.isRegularFileKey], options: .skipsHiddenFiles) : [url]
                    for file in items where file.lastPathComponent.range(of: #"(?i)\.root(?:\.\d+)?$"#, options:.regularExpression) != nil {
                        if try file.resourceValues(forKeys:[.isRegularFileKey]).isRegularFile == true { selected.insert(file) }
                    }
                }
                guard !selected.isEmpty else { return reply(nil,tr("noRoot")) }
                files = selected.sorted { $0.path.localizedStandardCompare($1.path) == .orderedAscending }
                reply(files.map { $0.deletingLastPathComponent().lastPathComponent + "/" + $0.lastPathComponent },nil)
            case "read":
                guard let id = body["file"] as? Int, files.indices.contains(id),
                      let index = body["index"] as? Int, index >= 0 else { return reply(nil,tr("badEntry")) }
                let process = Process()
                process.executableURL = python
                var args = ["-I","-B",Bundle.main.url(forResource:"adapter",withExtension:"py")!.path,files[id].path,String(index)]
                if let query = body["query"] as? [String], query.count == 2,
                   query.allSatisfy({ UInt64($0) != nil }) { args += query }
                process.arguments = args
                let pipe = Pipe()
                process.standardOutput = pipe
                process.standardError = FileHandle.nullDevice
                try process.run()
                worker = process
                Task {
                    let data = await Task.detached {
                        pipe.fileHandleForReading.readDataToEndOfFile()
                    }.value
                    process.waitUntilExit()
                    worker = nil
                    if let result = try? JSONSerialization.jsonObject(with:data) {
                        reply(result,nil)
                    } else {
                        reply(nil,tr("readFailed"))
                    }
                }
            default: reply(nil,tr("unknown"))
            }
        } catch { reply(nil,error.localizedDescription) }
    }
}
let app = NSApplication.shared
let monitor = Monitor()
app.setActivationPolicy(.regular)
app.delegate = monitor
app.run()
