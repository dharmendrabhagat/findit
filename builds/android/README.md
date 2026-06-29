# Android APK Builds

GitHub Actions writes APKs into this folder automatically every time you
push to `main` (or trigger the workflow manually from the Actions tab).

## Files

| File                                  | What it is                                |
|---------------------------------------|-------------------------------------------|
| `FindIt-latest.apk`                   | The most recent successful build          |
| `FindIt-<timestamp>-<short-sha>.apk`  | Historical build, one per workflow run    |

## Installing on a phone

1. Download `FindIt-latest.apk` to your Android device.
2. Open the file from your downloads — Android will prompt you to allow
   installs from this source.
3. Tap **Install**.

> These are **debug-signed** builds. They install on any device but are
> not suitable for the Play Store. Configure a release keystore and
> switch the workflow to `assembleRelease` when you're ready to ship.

## Re-running the build

Go to **GitHub → Actions → Build Android APK → Run workflow**.
