import UIKit
import WebKit

/// The address the app opens. It is also listed under WKAppBoundDomains in Info.plist, which the offline copy needs.
enum Site {
    static let host = "bodykingdom.org"
    static let start = URL(string: "https://\(host)/index.html")!
}

/// Shows Body Kingdom full screen. Links to other websites open in Safari.
final class SiteViewController: UIViewController, WKNavigationDelegate, WKUIDelegate {
    private var web: WKWebView!
    private let offline = UIStackView()

    /// Tells the pages they are inside an app: no "Add to Home Screen" offer (install.js), no friends or sign-in (game.js).
    private static let inApp = """
    Object.defineProperty(navigator, 'standalone', { get: () => true });
    try { sessionStorage.setItem('bkApp', '1'); } catch (e) {}
    """

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        let background = UIColor(named: "Background") ?? .black
        view.backgroundColor = background

        let settings = WKWebViewConfiguration()
        settings.limitsNavigationsToAppBoundDomains = true
        settings.allowsInlineMediaPlayback = true
        settings.userContentController.addUserScript(WKUserScript(source: Self.inApp, injectionTime: .atDocumentStart, forMainFrameOnly: true))

        web = WKWebView(frame: view.bounds, configuration: settings)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.isOpaque = false
        web.backgroundColor = background
        web.scrollView.backgroundColor = background
        web.scrollView.contentInsetAdjustmentBehavior = .never
        #if DEBUG
        if #available(iOS 16.4, *) { web.isInspectable = true }
        #endif
        view.addSubview(web)
        addOfflineMessage()
        openSite()
    }

    @objc private func openSite() {
        offline.isHidden = true
        web.load(URLRequest(url: web.url ?? Site.start))
    }

    /// Only seen when the very first visit has no connection. After that the site's own offline copy opens.
    private func addOfflineMessage() {
        let text = UILabel()
        text.text = "Body Kingdom needs the internet the first time you open it."
        text.font = .preferredFont(forTextStyle: .body)
        text.adjustsFontForContentSizeCategory = true
        text.textColor = .white
        text.textAlignment = .center
        text.numberOfLines = 0
        let button = UIButton(configuration: .filled())
        button.setTitle("Try again", for: .normal)
        button.addTarget(self, action: #selector(openSite), for: .touchUpInside)

        offline.axis = .vertical
        offline.alignment = .center
        offline.spacing = 20
        offline.isHidden = true
        offline.addArrangedSubview(text)
        offline.addArrangedSubview(button)
        offline.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(offline)
        NSLayoutConstraint.activate([
            offline.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            offline.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor, constant: 16),
            offline.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor, constant: -16)
        ])
    }

    // MARK: - Links

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url, navigationAction.targetFrame?.isMainFrame != false else { return decisionHandler(.allow) }
        if url.host == Site.host || url.scheme == "about" { return decisionHandler(.allow) }
        decisionHandler(.cancel)
        if ["https", "http", "mailto"].contains(url.scheme ?? "") { UIApplication.shared.open(url) }
    }

    /// Our own pages that ask for a new tab open in place. Other websites were already sent to Safari above.
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if navigationAction.request.url?.host == Site.host { webView.load(navigationAction.request) }
        return nil
    }

    // MARK: - Trouble

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        let code = (error as NSError).code
        // Cancelled loads and links sent to Safari are not failures.
        if code == NSURLErrorCancelled || code == 102 { return }
        offline.isHidden = webView.url != nil && webView.title?.isEmpty == false
    }

    /// iOS may stop the page to free memory while the app is in the background.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { openSite() }
}
