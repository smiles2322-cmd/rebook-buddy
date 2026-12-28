# Rebook Buddy

Your calm sidekick when a flight gets cancelled. Track the rebooking line, work a rescue checklist, call the airline with ready scripts, and tell your people. Works offline, no account, no tracking. Uses example flight data.

- Web app: `www/` (Tammy's original Rebook Buddy, with VoiceOver/ARIA improvements and an optional Rebook Buddy Pro StoreKit 2 layer). `npm run build` copies it into `dist/`.
- Live site: https://rebook-buddy.vercel.app (`/privacy`, `/terms`, `/support`, `/marketing`).
- Capacitor iOS project: `ios/` (bundle ID `com.rebookbuddy.app`, assets bundled locally for offline use, `PrivacyInfo.xcprivacy`, native StoreKit 2 plugin for `com.rebookbuddy.app.pro`).
- iOS release workflow: `.github/workflows/ios-release.yml` (manual dispatch, macos-26, Xcode 27 when installed).
- App Store kit: `app-store-kit/`.
- `site.tgz.b64` is kept in sync with `www/` for the GitHub Pages publish workflow.
