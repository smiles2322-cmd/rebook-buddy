# Rebook Buddy: App Store metadata (prepared, not submitted)

- App name: Rebook Buddy
- Bundle ID: com.rebookbuddy.app
- SKU: rebook-buddy-ios
- Primary category suggestion: Travel (secondary: Utilities)
- Price: Free, with optional in-app purchase
- Live site: https://rebook-buddy.vercel.app
- Privacy Policy URL: https://rebook-buddy.vercel.app/privacy
- Support URL: https://rebook-buddy.vercel.app/support
- Marketing URL: https://rebook-buddy.vercel.app/marketing
- Terms of Use: https://rebook-buddy.vercel.app/terms

## Subtitle (30 characters max)
Calm help for cancelled flights

## Promotional text
Flight cancelled? Track the rebooking line, work a rescue checklist, call the airline with ready scripts, and tell your people, all calmly and offline.

## Description
When a flight gets cancelled, everyone rushes the desk. Rebook Buddy helps you work every angle at once, calmly.

TRACK THE REBOOKING LINE
Enter your spot in line and tap each time someone is helped. Rebook Buddy learns the pace and estimates your wait.

RESCUE CHECKLIST
See example next-flight options, find a hotel for tonight, ask about meal and hotel vouchers, know your refund rights, write a message for your people, and add the new flight to your calendar with an alarm.

CALL HELPER
Tap to call the airline, time your hold, and use ready scripts. Rebook Buddy can read them out loud.

ASK BUDDY
A built-in guide answers common rebooking questions. It does not send your words anywhere.

PRIVATE AND OFFLINE
No account, no tracking. Everything stays on your phone and works without signal.

ACCESSIBLE
Built for VoiceOver and screen readers, with Large text and Reduce motion in Settings.

This version uses example flight data. Always confirm flights, times and phone numbers with your airline.

OPTIONAL REBOOK BUDDY PRO ($3.99 ONE-TIME PURCHASE)
Every Rebook Buddy tool is free. Pro adds four extra call scripts, a trip summary you can share, and a private confirmation-code note. One-time purchase, not a subscription, no renewal.

Terms of Use (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
Privacy Policy: https://rebook-buddy.vercel.app/privacy

## Keywords
rebooking,cancelled flight,flight,airline,travel,delay,checklist,airport,trip,offline

## In-App Purchase
- Reference name: Rebook Buddy Pro
- Product ID: com.rebookbuddy.app.pro
- Type: Non-Consumable
- Proposed price: $3.99 USD (one-time purchase). The original repo had no prices.
- Review screenshot: app-store-kit/screenshots/paywall-review-1290x2796.png
- Review notes: Every core feature is free. Open Settings (gear icon), then tap "See Rebook Buddy Pro" to view the paywall with Restore Purchases, Privacy Policy, Terms of Use and Apple Standard EULA links.

## Screenshots (RGB, no alpha)
- iphone-6.9: 6 screenshots, 1320x2868
- iphone-6.5: 6 screenshots, 1242x2688
- ipad-13: 6 screenshots, 2064x2752
- paywall review: 1290x2796

## Signing
- Distribution certificate: CP54F3TNKH
- Provisioning profile: RebookBuddy_AppStore (IOS_APP_STORE), saved at /workspace/apple-keys/rebook-buddy.mobileprovision
- Workflow: .github/workflows/ios-release.yml (manual dispatch, macos-26, Xcode 27 when installed; upload defaults to off)
