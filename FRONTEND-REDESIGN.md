# Original frontend release notes (v2.0)

These notes describe the previous frontend-only release. See README.md for the new AI chatbot backend.

# MediScanAI — frontend redesign

A vanilla HTML/CSS/JavaScript academic demo. No Java, Python AI, OCR, database, authentication server, or medical verification is implemented.

## Run locally

Open this project folder in IntelliJ or VS Code. From the project root, run:

```powershell
python -m http.server 8000 --bind 127.0.0.1 --directory web
```

Then open http://127.0.0.1:8000/index.html (login) or http://127.0.0.1:8000/dashboard.html (direct demo). VS Code Live Server or IntelliJ's built-in HTML server also works. Camera access requires localhost/HTTPS, browser permission and a camera. Direct file opening can restrict image storage; use a local server for the complete workflow. There is no build or npm installation step. Inter is loaded from Google Fonts when online, with a system-font fallback.

## What changed

The ZIP's actual structure is `MediScanAI/web/`, not `src/web/`. That structure and all seven existing page filenames are preserved. The supplied ZIP has not been changed. The redesigned project is an extracted copy.

Modified existing files:

- `web/index.html` — split-layout demo login, validation, visibility control, guest entry and reset explanation.
- `web/signup.html` — profile form, confirmation, password strength and demo terms.
- `web/dashboard.html` — shared sidebar/topbar, illustrated hero, data-derived sample statistics, upload, weekly activity, recent history and distributions.
- `web/scan.html` — front/back upload, preview, replacement/removal, drag/drop, camera, scenario selector and simulated progress.
- `web/result.html` — record-specific overview, packaging fields, expiry and consistency information, and disclaimer.
- `web/history.html` — combined text/date/status filters, detail navigation, confirmation-based deletion and empty state.
- `web/settings.html` — local profile, notification preferences, light/dark/system appearance, image clearing, history reset and leave-demo interface.
- `web/css/style.css` — shared responsive design system, typography, motion, focus states, print and theme rules.
- `web/js/script.js` — page controllers, charts, filters, forms, results, settings and CSV export.

New files:

- `web/library.html`, `web/reports.html` — sample medicine library and analytics/export.
- `web/js/demo-data.js` — explicitly fictional packaging fixtures and demo-result factory.
- `web/js/store.js` — namespaced local demo preferences/history and current image storage.
- `web/js/api-service.js` — disabled future REST transport boundary.
- `web/js/ui.js` — reusable application shell, original SVG icons, badges, dialogs and toasts.
- `web/js/uploads.js` — image validation, local previews, camera lifecycle and upload state.
- `web/assets/favicon.svg` — local brand mark.
- `tests/frontend.test.cjs` — dependency-free Node.js checks.
- `README.md`, `VERIFICATION.md` — run instructions, integration guidance and verification status.

The navigation, guest flow, image previews and history-search concepts from the original have been retained and expanded. Fixed “genuine”, “fake”, “suspicious” and confidence assertions were removed. No backend files were created or modified.

## Demo boundaries and data

- Every result and statistic is demo data, not a real medical assessment. Manufacturer names, batch numbers, prices and dates are fictional fixtures, even when familiar medicine names appear.
- The default scan returns “Unable to identify” because no AI is connected. Selecting the fictional sample scenario shows sample fields independent of the upload.
- Login and signup validate form structure only. No account is created, password checked, password stored, email sent or secure session established. Use sample personal details and placeholder passwords.
- Only sample history, profile and preferences use localStorage, under `mediscan.v2.*`. Remember-me saves a demo preference, not a credential.
- IndexedDB retains only the latest front/back images for preview, with no upload to a server. A newer upload invalidates the previous result's photo association. Older history records show an illustration. Settings can clear images. Browser data clearing removes all local demo state.
- Notifications are in-app demo messages, not real expiry alerts, push notifications or emails.
- Library entries are UI samples, not prescribing guidance. Charts reflect local sample records; weekly activity is anchored to the most recent record.
- SVG illustrations/icons and CSS charts are local, dependency-free assets. Weekly bars expose counts on hover, focus and selection.

## Future Java / AI integration

1. Agree on a result schema separating raw OCR observations, optional medicine candidates, uncertainty, date parsing and packaging-screening findings. Include an explicit provenance field so sample and real data can never be confused.
2. Implement Spring Boot multipart `POST /api/scans` and result/history endpoints such as `GET /api/scans/{id}`. Validate file signatures, size, access rights and retention server-side.
3. Connect Spring Boot to the Python OCR/identification service. Evaluate models and failure cases; keep medicine identification separate from authenticity. Return “unable to identify” or “requires verification” when evidence is insufficient.
4. Persist authorized user records and structured findings in MySQL. Add real authentication, server sessions, authorization and deletion/retention controls before handling real user data.
5. Replace `MediDemo.create()` in the scanner controller with `MediAPI.sendImages(front, back, signal)` and explicit pending/error/success handling. Enable transport only after endpoints and response validation are implemented. Replace local history with authorized API queries.
6. Add integration tests, accessibility and browser/device testing, privacy review and clinical content review before any real-world use. Image-only screening must never be presented as certified authenticity verification.

## Checks

With Node.js 18+ installed:

```powershell
node tests/frontend.test.cjs
```

See `VERIFICATION.md` for what was checked and what remains to test in a browser.
