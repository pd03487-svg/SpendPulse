# Implementation Plan: Prepare for Google Play Store Upload

This plan outlines the steps to prepare the Android app for publication on the Google Play Store, including versioning, code optimization, and signing configuration.

## Proposed Changes

### Android Build Configuration

#### [MODIFY] [build.gradle](file:///Users/pallabruidas/Documents/mejor project/frontend/android/app/build.gradle)
- Enable code minification (R8) and resource shrinking for the release build to reduce app size and protect source code.
- Implement a signing configuration that securely loads credentials from a local properties file.

#### [NEW] [keystore.properties](file:///Users/pallabruidas/Documents/mejor project/frontend/android/keystore.properties)
- Create a template file for signing credentials. This file **MUST NOT** be committed to version control.

#### [MODIFY] [.gitignore](file:///Users/pallabruidas/Documents/mejor project/frontend/android/.gitignore)
- Add `keystore.properties` and `*.jks` to the ignore list to prevent accidental leakage of signing keys.

### Task Orchestration
1.  **Update Versioning**: Increment `versionCode` and `versionName` in `app/build.gradle` to ensure the Play Store accepts the upload.
2.  **Generate Keystore**: Provide the command to generate a new Java Keystore (JKS) file.
3.  **Build Bundle**: Generate the signed Android App Bundle (AAB).

## User Review Required

> [!IMPORTANT]
> You will need to manually run the `keytool` command in your terminal to generate the keystore file. This ensures you can securely set your own passwords without sharing them in the chat.

> [!WARNING]
> Once the keystore is generated, **BACK IT UP** in a safe place (e.g., a password manager or secure vault). If you lose this key, you will not be able to update your app on the Play Store.

## Open Questions
- What `versionCode` (integer) and `versionName` (string) would you like to use for this release? (e.g., Code: 1, Name: "1.0.0")

## Verification Plan
- Build the release app bundle using `./gradlew :app:bundleRelease`.
- Verify that the resulting `.aab` file is generated in `app/build/outputs/bundle/release/`.
