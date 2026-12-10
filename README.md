# VANIVIKAS ACADEMY — Student & Tuition Fee Management System
LEARN NOT JUST FOR MARKS BUT FOR LIFE.

Offline PWA (HTML5, CSS3, JavaScript, IndexedDB, Service Worker). No server, no subscription. All data stays on your device.

## Put it online free with GitHub Pages (needed once, to install on Android)
1. Create a GitHub account → New repository (e.g. `vanivikas`), Public.
2. Click "uploading an existing file", drag in ALL files and the `icons` folder from this ZIP (unzipped), then Commit.
3. Repository → Settings → Pages → Source: "Deploy from a branch" → Branch `main`, folder `/ (root)` → Save.
4. After ~1 minute your app is at `https://YOUR-USERNAME.github.io/vanivikas/`.

## Install on Android
Open that link in Chrome → ⋮ menu → "Install app" / "Add to Home screen". Open it once with internet; after that it works fully offline.

## Run on a computer (testing)
Service workers need http(s). In this folder run `python3 -m http.server 8000` and open http://localhost:8000.

## First use
Create the administrator password and **write down the recovery code** shown once. Then add students and record payments.

## Backup & restore (important)
Data lives only in your browser/phone. Go to **Backup & Restore → Download complete backup** at least weekly and save the file to Google Drive/WhatsApp. To restore or to change phones: install the app on the new device, open Backup & Restore, choose the file, tap Restore. Clearing the browser's site data deletes your records — always keep a backup.

## Notes
- PDF receipts/reports: tap "Print / Save PDF" and choose "Save as PDF".
- Payments are never overwritten; every payment adds a new receipt. Several part-payments in a month are summed.
- A student's fee applies to all months from the admission month onward.
- After updating files on GitHub, change `V='vanivikas-v1'` in `sw.js` to `v2` so phones refresh.
