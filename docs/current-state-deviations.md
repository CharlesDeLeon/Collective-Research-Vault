# Current state and deviations

**Last updated:** 2026-11-29

**Purpose:** living record of what Phase R has actually verified, what is still flagged off, and where the current code or observed behavior differs from the frozen requirement docs.

**Baseline rule:** the consumed requirement docs (`student-`, `adviser-`, `panelist-`, `admin-`, `public-reader-backend-requirements.md`, `backend-status-report.md`) are frozen and are not edited to match current code. `docs/handoff.md` is the source of truth and is never edited. This file records deviations instead.

---

## Phase R status

| Role | Phase R status | Notes |
|---|---|---|
| Student | Verified (2026-11-24) | Read-only contracts confirmed; manual QA checklist populated |
| Adviser | In progress | Partial user-run results; verification not complete |
| Admin | Not started | |
| External Panelist | Not started | |
| Public Reader | Not started | |

Formal Phase R checklist verification is superseded by a feature-readiness smoke-test pass. The results above remain historical; the manual QA checklist stays as-is unless explicitly requested.

## Adviser user-run results (deployed app)

| ID | Result | Notes |
|---|---|---|
| AD-01 | Pass | Groups list scoped to own groups |
| AD-02 | Pass | Group creation persists |
| AD-03 | Fail | Duplicate name still created; year field accepted letters |
| AD-04 | Pass | Edited group fields persisted after reload |
| AD-05 | Unconfirmed | User looked for "submissions"; correct location is Reviews (`/adviser/reviews`) |
| AD-06 to AD-18 | Not run | |

AD-05 and AD-06 through AD-18 remain historical notes only; they are no longer a gate for release.

## Capability flags

`client/src/services/backendSupport.js` now has 31 flags `true` and 7 `false`, after the strategy B pre-enable pass on 2026-11-24.

**False (real gaps, not gates):** `requestConsent`, `adviserAbstractEdit`, `finalAndDefendedFiles`, `adminEditRoles`, `adminDownloads`, `adminActiveUsers`, `adminReportStatuses`.

**True:** all other flags, including adviser status notes and unpublish reasons, the stale group flags, the shared moderation flags, and the Admin flags listed in `docs/backend-status-report.md:113-130`.

Strategy B replaces "verify then flip" with "enable from code inspection, then confirm by test." A failed area is reverted to `false` and recorded as a gap. `adminEditRoles` stays `false` by design: `docs/handoff.md:318-322` specifies a read-only permission matrix with "optional later: editable matrix." Caveat strings remain in `unsupportedNote` but are gated by their flags, so they are hidden while enabled and can be restored immediately on revert.

## Frontend changes made in this pass

- Deleted dead `client/src/components/paper/VersionHistory.jsx`.
- Removed dead `getDashboard()` from `client/src/services/adviserService.js`.
- `AdviserGroups.jsx` now restricts `school_year` typing to digits and hyphens (max 9 characters) and requires `YYYY-YYYY` form on save (matching the field's existing `2026-2027` placeholder). Letters can no longer be entered.
- `AdviserGroups.jsx` client duplicate check now matches the server rule: name + section + school year.
- Adviser `versions[0]` fallback in `AdviserReview.jsx:199` remains until AD-08 confirms a usable file path.

## Frontend cleanup pass (2026-11-29)

- Added `client/src/components/ui/WrappedSelect.jsx`, a reusable listbox that wraps long selected and option text and keeps its option list without an internal scrollbar. It supports clickable labels, clear prompts, type-ahead, Arrow/Home/End, Enter/Space, Escape, Tab, `variant="student"`, and `invalid`.
- `client/src/components/group/GroupSelect.jsx` is now a thin wrapper over `WrappedSelect`. Every current group dropdown call site keeps its existing props and behaviour.
- Replaced long-text native selects with `WrappedSelect` in `AddPostModal.jsx` (paper titles), `ReassignAdviserModal.jsx` (adviser names and email), `AdminPosts.jsx` (author filter), and `AuditTrail.jsx` (actor, action, and target filters). Each still emits the same string id.
- `PostMenu.jsx` now has keyboard controls and focus behaviour; disabled post-menu items are skipped.
- The Adviser Groups create/edit modal is portaled, closes on Escape or backdrop click, locks body scroll while open, and moves focus into the dialog then back to the opener.
- Gallery `FilterSheet.jsx` is portaled to `document.body` for consistency with the other overlays.
- The student New Paper group dropdown uses `variant="student"` to restore its original popup colours while keeping long-name wrapping and keyboard support.
- `AdminGroups.jsx` now uses `WrappedSelect` for the adviser filter, keeping `All advisers`, `No adviser`, and long adviser names in one wrapping control.
- Gallery moved out of the normal nav arrays into the sidebar/drawer footer for all roles, after the regular navigation links and before profile/logout.
- Gallery uses a labeled "Public site" footer zone with a centered "Open Gallery" pill button. The pill is structurally different from the normal left-aligned nav rows, and there is no gold at rest; hover/focus adds restrained gold styling plus a `motion-safe` arrow shift. The footer stays visible while the role nav list scrolls, with the Public site label sitting directly under the nav list. Logout is a compact red icon-only button at the right side of the profile row. Tab behaviour is unchanged. The Gallery styling is controlled by one local constant in `GalleryNavLink.jsx`, so it can be rolled back without changing the new placement.
- The public Gallery header keeps "Dashboard" visible as a standalone return pill before the grouped "Public pages" capsule. The account control is now a small disclosure containing Profile and Log out only; it closes on outside click, Escape, focus leaving the panel, or selection. This keeps logout protected from misclicks without hiding the return action. The theme toggle remains separate.
- No capability flags, routes, data shapes, or backend files were changed. Deployed retests for the affected screens are still pending.

## Known gaps and deviations

- **AD-03 duplicate behavior:** the client previously checked only name + section; the server checks name + section + school year. The client check is now aligned, but the deployed report that an identical group was still created has not been re-tested. Verify after the fix is deployed.
- **Adviser `versions[0]` fallback:** adviser detail returns `file_path` / `file_name` rather than a single `file` object, so the fallback is retained until AD-08 is checked live.
- **`deleteGroup` ownership check:** code review found no ownership check on the server. Reported only; backend is not edited in Phase R.
- **`setSubmissionConsent()`:** dead helper in `adviserService.js` targeting an unrouted endpoint. Deferred to the dedicated cleanup phase.
- **Panelist navigation:** Forum and Gallery appear in the sidebar and routes, which conflicts with the handoff/hard-rule notes. Gallery is now a bottom footer link for all roles by user decision; the conflict remains unresolved.
- **Local API:** `http://localhost:5000/api` is unreachable from the assistant environment; earlier checks returned HTTP 503 with `database: disconnected, storage: unavailable`. The deployed URL is not available to the assistant. User-run deployed tests are the current verification source.
- **Backend deferred work** (from `docs/backend-status-report.md:140-147`): signed URLs via Supabase Storage migration; analytics time-series and download/active-user counts; server report query for submission statuses; dedicated endpoint for large-catalog facets; `statusNote` UI collection; `unpublishReasonStored` read-path verification.

## Decisions recorded

- Adviser moderation follows the current backend scope (vault-wide).
- Shared moderation flags affect Admin UI when flipped; accepted.
- Consumed requirement docs stay frozen; this deviations doc is the living record.
- Strategy B: pre-enable code-backed flags so tests confirm rather than unlock; revert failed areas.
- A dedicated cleanup phase follows all role Phase R work.
- User runs all git commands; assistant does not.

## Outstanding work

1. Run feature-readiness smoke tests across Student, Adviser, Admin, External Panelist, and Public Reader flows.
2. Confirm the pre-enabled flags during smoke tests; revert any area only if a supported flow breaks.
3. Keep manual QA checklist expansion on hold unless explicitly requested.
4. Backend fixes and migrations for the gaps listed above (owner-side).
5. Finish the dedicated cleanup phase, then final manual QA.
