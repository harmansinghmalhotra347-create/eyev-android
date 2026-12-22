# eyev Android app

This Android Studio project packages the supplied eyev HTML, CSS, JavaScript,
and logo in a native Android WebView host. The app needs an internet connection
to play remote video URLs; its library data is stored locally on the device.

Build a debug APK with Android SDK 35 and Gradle 8.9:

```sh
gradle assembleDebug
```

The APK is written to `app/build/outputs/apk/debug/app-debug.apk`.
