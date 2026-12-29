# Body Kingdom for iPhone and iPad

A small app that shows the website full screen. It has its own icon, keeps the site's offline copy, opens other websites in Safari, and has no friends or sign-in.

It opens bodykingdom.org, so changes to the site show up without a new version of the app. The address is at the top of `BodyKingdom/SiteViewController.swift`.

## Send it to TestFlight

You need a Mac with Xcode 26 or later and a paid Apple Developer Program membership.

1. Double-click `BodyKingdom.xcodeproj`. If Xcode asks, choose **Trust and Open**.
2. Open **Xcode > Settings**, then **Accounts** (or **Apple Accounts**), and sign in with your developer Apple account.
3. Click the blue **BodyKingdom** icon at the top left, then the **BodyKingdom** target, then **Signing & Capabilities**. Under **Team**, pick your name, the one without "(Personal Team)".
4. Try it first: choose an iPhone simulator, or your own iPhone on a cable, at the top of the window and press the **Play** button.
5. At the top of the window choose **Any iOS Device**. Then choose **Product > Archive**.
6. In the window that opens, click **Distribute App**, choose **TestFlight Internal Only**, and click **Distribute**. If Xcode offers to create the app record, accept it.
7. Open <https://appstoreconnect.apple.com>, then **Apps**, **Body Kingdom**, **TestFlight**. When the build is ready, click **+** next to **Internal Testing**, make a group, and add yourself and the build.
8. On the iPhone, install **TestFlight** from the App Store, sign in with the same Apple account, and install Body Kingdom.

If Xcode says the identifier `org.bodykingdom.app` is not available, another Apple account already uses it. Change **Bundle Identifier** in step 3.

For every new upload, raise **Build** (target > **General**) by one.
