import SwiftUI

@main
struct BodyKingdomApp: App {
    var body: some Scene {
        WindowGroup {
            // Edge to edge: the pages keep clear of the notch, the home bar and the keyboard by themselves.
            SiteView().ignoresSafeArea().preferredColorScheme(.dark)
        }
    }
}

private struct SiteView: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> SiteViewController { SiteViewController() }
    func updateUIViewController(_ controller: SiteViewController, context: Context) {}
}
