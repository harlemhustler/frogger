# FROGGER device apps

These native hosts open the existing GORGON dashboard and provide a narrowly scoped folder bridge. Run the operation **inside the installed app** to use native folders; installing the app does not give Safari or Chrome filesystem permission.

## Folder workflow

1. In Source or Destination, choose Device.
2. The operating system opens its folder picker. Select a folder before sorting.
3. Android retains the Storage Access Framework tree grant. Apple retains a security-scoped folder bookmark. JavaScript receives an opaque ID and a display name, never a raw writable path.
4. Each operation retains its own destination. The next operation reads the preceding destination through that stored grant.
5. Saving prioritizes existing normalized folders, creates missing folders afterward, preserves originals, skips identical existing outputs, and gives differing collisions unique names. Output bytes are verified. A failed file is reported without suppressing other file results. Native saves copy bytes; input files are not deleted.

Supported images: PNG/JPEG/WebP; 20 images / 8 MiB per operation. No BG folders and generated No BG files are excluded from source reads.

## Build and install

GitHub workflow **Mobile device folders** builds both platforms.

- Android: download the Frogger-Android-APK artifact, extract `app-debug.apk`, and open it on the device. Android may require allowing installation from the browser/file manager. This is a test-signed build, not a Play Store release. Retain the same signing key for future upgrades.
- Apple: the unsigned archive and simulator build prove compilation but **cannot be installed on an iPhone/iPad as-is**. Open `mobile/apple/project.yml` with XcodeGen on a Mac, select the owner's Apple development team in Xcode, and install on the connected device; or use a signed TestFlight export. Signing credentials/provisioning are not included or invented. App Store review/distribution is not configured.

On a Mac with Xcode and XcodeGen:

```sh
cd mobile/apple
xcodegen generate
open FroggerDevice.xcodeproj
```

Android Studio can open `mobile/android`; Gradle 8.13 / JDK 17 / Android SDK 35 are used by CI.

## Trust and limitations

The folder bridge accepts main-frame messages only from `https://0tfkgf-dc.myshopify.com`. Other top-level HTTPS destinations open externally and do not receive the bridge. A revoked/moved folder fails with a reselection message. No all-files storage permission is requested. Navigation never accepts a JavaScript-provided arbitrary filesystem path.

Physical picker/provider behavior and the signed-in GORGON view must be tested on real devices. Google OAuth inside an embedded browser is not claimed as supported; external/native Google authorization is a separate integration. Existing browser-based Drive operation remains unchanged. Apple code signing, Android production signing, store distribution, and physical-device acceptance remain distinct from compilation.
