# RideMap MVIT (React Native + Expo)

Campus bus tracking mobile application strictly matching the RideMap UI design system, color palette, typography, route boards, and attached logo.

## Screens Included
1. **Map** — Pinned live bus view, search & filter pills (`Pinned`, `Moving`, `Parked`, `All Buses`), interactive map with route polyline & bus callout chips, live bottom sheet with ETA, speed badge, 4-stop horizontal timeline, `Track Live on Map`, `Alert Me`, and stop alert banner.
2. **Routes** — Full fleet list of 39 MVIT campus buses with vehicle search, status tabs (`All`, `Moving`, `Idle`, `Parked`, `NoData`), bus thumbnails, plate numbers, route sequences, and PINNED/status badges.
3. **Bus List (Official Route Boards)** — Accessible via the **Official Boards** pill on the Routes tab. Includes the `Last Updated` mint banner with `Contact` button and official route boards (`1yr BUS ROUTES`, `BUS ROUTES`, `BUS ROUTES • 12.01.2026`) with RideMap yellow bus graphics and departure time pills.
4. **Alerts (Notifications)** — Filter pills (`All`, `My Bus`, `Delays`, `Campus Alerts`), `Mark all as read`, `TODAY` / `EARLIER` grouped cards, unread indicators, and ETA pills.
5. **Profile** — Student profile card, `MY COMMUTE` vertical route timeline with `Edit`, `COMMUTE PREFERENCES` toggles & modals (Preferred Stopping Point, Bus Incharge Contacts, Support & Feedback), and `Log Out of RideMap`.

## Quick Start (Windows PowerShell)
Note: If `npm` is blocked by PowerShell execution policy, use `npm.cmd` and `npx.cmd`.

```powershell
cd ridemap
npm.cmd install --legacy-peer-deps
npm.cmd start
```

- Press **`w`** to open in browser (Expo Web)
- Scan the QR code with **Expo Go** on Android or iOS

## Adding Your Google Maps API Key
1. Copy `.env.example` to `.env`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Add your Google Maps API key(s):
   ```env
   EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
   EXPO_PUBLIC_GOOGLE_MAPS_ANDROID_KEY=your_android_key_here
   EXPO_PUBLIC_GOOGLE_MAPS_IOS_KEY=your_ios_key_here
   ```
   - Without a key, the app automatically renders the styled RideMap Pondicherry vector map so all UI screens work identically out-of-the-box.
   - With a key, native builds use `react-native-maps` (`PROVIDER_GOOGLE`) and web uses the **Google Maps JavaScript API** with live lime route polylines and markers.
