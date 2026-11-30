# AI chatbot update ? verified

- Spring Boot 3.5.16 / Java 21 build and packaging completed successfully.
- 10 backend tests passed (7 controller/filter integration tests; 3 provider-contract/parser/conversation tests).
- Both frontend Node checks passed, including all 10 pages and chat transport/error handling.
- The packaged JAR was started locally: help HTML, configuration status and same-origin missing-key response passed smoke checks. The owned smoke-test server was stopped afterward.
- Provider contract tests use a local HTTP fixture, not a real API key. Live OpenAI responses remain untested until the user configures their own key.
- New chat UI was checked in source and transport tests; visual/browser interaction has not been verified.

---

# Verification

## Completed

- Inspected all supplied HTML, CSS and JavaScript before implementation. No backend implementation was present in the ZIP.
- All six final JavaScript files parse successfully.
- All nine HTML pages have valid local file references; page filenames and the `web/css` / `web/js` layout are preserved.
- Unit checks cover initial sample records, unknown/default and explicit sample scenarios, history add/delete/empty persistence, corrupted storage fallback, accepted image types, 10 MB boundary, oversized/empty/disallowed files, HTML escaping and disabled API calls.
- Static review confirms passwords are not saved; uploaded images are not sent to an API; result records are selected by ID; search/date/status predicates are combined; camera tracks stop on dialog close/navigation; new uploads invalidate old photo associations.

## Browser verification limitation

Automated visual and end-to-end browser checks were not completed. The in-app browser could not reach the local preview, and native Chrome access timed out waiting for app approval. Therefore no claim is made that rendered desktop/mobile layouts, actual file picking, drag/drop, camera permissions, IndexedDB behavior or browser console output have been verified end to end. The camera additionally depends on available hardware, a secure context and user permission.

## Local browser checklist

1. Run the local server from README and visit every navigation link.
2. At desktop and 390px mobile widths, inspect dashboard, scanner, history, result, library, reports, login/signup and settings. Confirm no page-level horizontal overflow; wide tables should scroll inside their cards.
3. Test a valid JPG and PNG, a corrupt image, unsupported file and file over 10 MB. Try drag/drop, replace and remove. Confirm analysis is disabled without a front image.
4. Run the default unknown scenario and the explicitly fictional sample scenario; verify the exact uploaded preview and disclaimer, history entry and different statuses. Upload another image and ensure the earlier result no longer displays it.
5. Test camera allowed, denied, unavailable and dialog closed during permission request; verify the camera stops afterward.
6. Combine history search, date and status. Check empty state, reset, detail links and deletion confirmation/cancel. Restore demo history in Settings if needed.
7. Check invalid email, short password, password mismatch, show/hide, strength, terms notice, guest entry and forgot-password explanation. Never use a real password.
8. Save a sample profile, reload preferences, change appearance, clear images, and test the leave-demo confirmation. Confirm a new browser origin has separate state.
9. Test chart focus/hover/day selection, range switch, library search and CSV export. Check the developer console for errors.
10. Use keyboard navigation and a screen reader to review focus order, dialogs, sidebar, upload controls and notifications. Test reduced-motion and dark/system appearance.
