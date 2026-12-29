# The Android app

A small app that shows the website full screen in the phone's own browser (a Trusted Web Activity). Site updates reach it without a new app.

- `preview` opens the address given with `-PpreviewHost=...` and installs as "Body Kingdom test". `live` opens bodykingdom.org.
- Build: install the Android SDK, set `ANDROID_HOME`, then `gradle assemblePreviewRelease` or `gradle assembleLiveRelease` (`bundleLiveRelease` makes the file for Google Play).
- Signing: `android/key.properties` with `storeFile`, `storePassword`, `keyAlias` and `keyPassword`. Never commit it or the key. Without it the app is built unsigned.
- The site must serve `/.well-known/assetlinks.json` naming the package and the key's SHA-256 fingerprint. Without it an address bar shows at the top. Google Play signs with its own key, so that fingerprint has to be listed too.
- Every new version needs a higher `versionCode` in `app/build.gradle`.
- Icons come from `pipeline/icon/icon.py`.
