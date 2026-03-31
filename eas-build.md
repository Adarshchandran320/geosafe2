Edited StudentHome.tsx
Edited StudentHome.tsx

Great — you already updated the coordinates! Now let me check all the files that commonly cause APK crashes before giving you the build guide.

Viewed app.config.ts:1-68
Viewed eas.json:1-26
Viewed package.json:1-52
Viewed .env
Viewed firebaseConfig.ts:1-31
Viewed App.tsx:1-15

I now have everything I need to diagnose the crash and write you a complete guide. Let me also fix the one critical code issue I found.

**The #1 crash cause:** Firebase credentials come from `.env` file — but EAS Build **does not automatically include `.env` files**. When the APK runs on your phone without these values, Firebase gets `undefined` for all config keys and the app crashes instantly on startup.

Let me fix the `app.config.ts` to embed the environment variables properly for EAS builds:

Viewed configService.ts:1-57

Good — I can see **two more hardcoded old coordinates** in `configService.ts` that also need updating. Now let me fix both issues at once and write the complete guide.

Edited configService.ts

Good. Now let me write you the complete crash diagnosis + step-by-step APK guide:

Here is the full crash diagnosis and build guide directly in the response:

---

## 🔴 Why It Was Crashing — Diagnosed

I found **2 causes** from the code:

| # | Problem | File | Status |
|---|---------|------|--------|
| 1 | **Firebase credentials = `undefined` in the APK** | `firebaseConfig.ts` reads from `.env`, but EAS Build ignores `.env` files by default | ⚠️ **Fix required (Step 3 below)** |
| 2 | **Old hardcoded backup coordinates in fallback** | `configService.ts` still had your old home coords as fallback | ✅ **Fixed now** |

The app crashes at launch because Firebase starts with blank API keys → throws an error → Android kills the app before anything loads.

---

## ✅ Code Fixes Applied

- `configService.ts` → Backup geofence coordinates updated: `9.282522, 76.818682, r=200m` ✅

---

## 📋 Complete Step-by-Step APK Guide

### STEP 0 — What you need
- **Node.js** installed → [nodejs.org](https://nodejs.org) (click "LTS")
- A free **Expo account** → [expo.dev](https://expo.dev)
- Your `.env` file open in Notepad (it has your Firebase keys)

---

### STEP 1 — Install EAS Tool
Open **PowerShell** (Windows Start menu → search "PowerShell") and run:
```
npm install -g eas-cli
```

---

### STEP 2 — Log in to Expo
```
eas login
```
Enter your Expo email + password.

---

### STEP 3 — 🚨 Upload Firebase Secrets (THE FIX)
Navigate to the project folder first:
```powershell
cd "e:\vivek\GeoSafe_Build_V-main\GeoSafe_Build_V-main"
```
Then upload ALL your `.env` secrets to EAS in one command:
```
eas secret:push --scope project --env-file .env
```
> This bakes your Firebase credentials into the APK so the app doesn't crash.

---

### STEP 4 — Build the APK
```
eas build --platform android --profile preview
```
- When asked **"Generate a new Android Keystore?"** → type `y` and Enter
- The build runs **in Expo's cloud** — takes 10–20 minutes
- You'll get an **email** when it's done

---

### STEP 5 — Download APK
Go to **[expo.dev](https://expo.dev) → Projects → GeoSafe → Builds** → Download the latest build (`.apk` file)

---

### STEP 6 — Install on Phone
1. Send the `.apk` to your phone (USB, Google Drive, or WhatsApp)
2. Open it on the phone → Android says "Install blocked"
3. Go to **Settings → Apps → Special App Access → Install Unknown Apps** → Allow
4. Go back and install

---

### STEP 7 — First Launch
- When the app asks for Location — tap **"Allow all the time"** (not just "while using" — very important for geofencing to work in background)

---

### If It Still Crashes After All This

Run `npx expo start` on your PC, scan the QR code with **Expo Go** app (from Play Store), and you'll see the actual error message instead of just a black screen crash. Share the error with me and I'll fix it.