E-Vedhika HTAX Assistant v1.15.8 — Persistent No-Refresh Home Capture + Full Automation Suite
- Home Capture automatically captures & locks GP Name, Office ID, Active Book No, Receipt Range, and Bill Collector for 12 hours without requiring any page refresh (preventing portal logout).
- Added '✓ Save & Lock Captured Data' button on the Home Capture card to immediately lock detected GP & Book details into the workspace.
- Preserves all v1.15.7 features: Continuous Auto-Save, Auto-Approval (Search + Pending -> Approved + Submit), Auto-Remittance (Search + Submit), and Smart Notifications.

E-Vedhika HTAX Assistant v1.15.0 — Continuous Auto-Save, Auto GP/Book Detection & Smart Notifications
- Continuous Auto-Save toggle (ON by default) in Tax Entry automatically submits prepared forms and advances through the queue without repeated Save & Next clicks.
- Enhanced Auto GP Detection displays GP Name, Office ID, Active Book No, and Bill Collector on Home and pre-fills missing Entry Settings.
- Smart Notifications trigger desktop notifications, audio chime, and on-screen summary banners when Tax Entry, Approval, or Remittance completes.

E-Vedhika HTAX Assistant v1.14.0 — HTAX Management

UPDATE / INSTALL
Extract the ZIP. For an existing unpacked extension, replace files inside its current folder, open chrome://extensions/, click Reload, and refresh the HTAX portal tab (Ctrl+R). Do not remove the extension or create a new unpacked extension ID if you want to retain the saved queue. For new installation, enable Developer mode and Load unpacked, choosing HTAX_Assistant. Native Recheck Monitor requires Chrome 116+; Back opens Home inside the side panel and preserves progress; Back on its Home returns to the Recheck Monitor. Home shortcuts open the assistant on an active HTAX Receipt Book Entry page. Use the Chrome X to close the panel.

HTAX MANAGEMENT
Home > HTAX Management or the Chrome side panel > HTAX Management opens a separate local management page with the active GP. No new permissions, server, or portal transaction calls.
- Receipt Book: enter the correct book and first/last issued receipt numbers (up to 10,000). Upload the latest official Collection Register through the normal Home Excel button before using this tool. View register recorded, local recorded, held, plan assigned, sequence gaps, after-latest receipts, conflicts, unverified counts and filtered lists. CSV export includes the full report; a register gap or after-latest receipt is NOT proof that it is unused. Verify the physical receipt and actual payment. Book-less rows remain unverified; no receipt numbers are generated or automatically assigned.
- Smart Excel Validation: upload or paste a plan or raw Collection Register independently from the live uploader. View file-row errors, duplicate assessments/receipts (including leading-zero variants), missing receipts, book warnings and conflicts with the current saved register or locally recorded/held plan. Filter findings and export all findings as CSV. The live plan uploader blocks format errors, and live preparation/Save & Next checks receipts already present in its uploaded register for the same or unknown book. Review all payment details; a register snapshot can be incomplete or stale. The validation tool never imports payment data.
- Backup & Restore: download a JSON backup of active and archived GP workspaces, local plan progress, register, entry settings, saved recheck results, and reconstructed exact-match audit. Backups are private local files; store them securely. Pending collection Saves block backup export/restore. Restore requires a preview and confirmation, rejects malformed/duplicate records, refuses to overwrite local data that changed after preview, and invalidates stale portal tabs. It replaces ALL assistant-local records; it does not submit, remove or modify official collections. Interrupted recheck history in a restored backup is stopped, not automatically restarted. Open the correct GP, refresh the portal tab and verify local status against a current official register. Restore limit 9 MB, 5,000 plan/register rows per workspace.
- Resume: queue, progress and selection persist in local extension storage. On reopening the HTAX portal, Home shows Resume saved Tax Entry when an unrecorded/unheld assessment remains. Confirm the actual GP, and the next eligible record opens. No payment is automatically submitted. If a read-only recheck lost its original tab after a restart, Recheck & Verify > Recover saved recheck safely reclaims the saved run and reopens paused; Resume continues the saved check. If any collection Save is awaiting confirmation, verify the official portal outcome before resuming. 

MANUAL ENTRY / PANEL VISIBILITY
Ordinary HTAX pages start with the assistant completely hidden, including the former EV launcher. To open it, directly click the E-Vedhika E extension icon in the Chrome toolbar (pin the extension if needed) while on the HTAX Receipt Book Entry page. Click the same E icon again, the header minus, or Home > Manual Mode · Hide Assistant to hide it completely. The toolbar click no longer opens the Chrome Side Panel. If a previous Recheck Monitor panel is already open, clicking E closes this extension's panel when supported by Chrome; otherwise use its X. On unrelated pages the E icon does not launch another panel or tab. Chrome's own native side-panel control is separate from the extension. This mode persists on refresh and ordinary portal navigation. An explicitly initiated assistant entry/recheck workflow keeps the panel open across its page changes. No automatic form preparation or navigation runs in Manual Mode. An ongoing preparation, unverified Save, or running/repairing recheck must finish or pause/stop before switching to Manual Mode. Existing GP, progress, settings and receipts are preserved. If a form was already prepared, review its existing portal field values before manual entry.

TAX ENTRY DEMO (NO LOGIN REQUIRED)
Click the extension toolbar E icon on the HTAX portal and select Home > Tax Entry Demo. A separate training page opens. You can also open demo.html from the extracted HTAX_Assistant folder without installing the extension. Keep its companion files in the same folder.
Download Demo_Tax_Entry.xlsx (a native Excel workbook), select it using the green Excel button, review the preview and click Load Plan. Alternatively click Use built-in sample. Click Start / Open assessment, review the prepared sample year, collector, book, receipt, date and amount, tick the sample review checkbox, and click Simulate Save & Next. Repeat until the five sample rows are complete. Restart demo clears only the practice page.
The demo uses clearly fictional DEMO-A and DEMO-R identifiers. It does not access ePanchayat, use extension storage, submit actual payments or change your existing GP/entry plan. Demo files are rejected by the live entry uploader. All amounts and dates in the demo are simulated. No new extension permissions.
 
RESET ALL DATA
Use Home > Reset All Data or the red Reset button in the Recheck Monitor header, even if the side panel is open on chrome://extensions or another page. Confirm once; all extension-local entry plans, uploaded registers, receipt matching results, recheck history, saved GP workspaces, names and entry settings are erased permanently. This does NOT cancel/debit/remove any official portal collection or change your portal account, and does not delete Excel files on disk. A confirmed reset stops read-only monitoring and returns all counters to empty. Old tabs with running work are disabled; refresh the HTAX page before starting fresh and discard any previously prepared portal form. An unverified Save blocks reset until the official result is verified. Export reports before resetting. No new permissions.

NEW GP / SWITCH GP
Open Home > New GP / Switch GP. For the first switch from an older version, name the unnamed current GP so its entry plan, imported register, results and settings can be saved. Enter the new GP name/code and confirm Start fresh GP. The new workspace has no prior plan/register/recheck/receipt audit, and blank Collector, Book No and Actual Collection Date. This only changes the assistant's local workspace, not the ePanchayat login or selected GP. Always select the intended GP in the official portal before opening or restoring a workspace. To return later, select a saved GP workspace and click Open selected GP; your current work is saved locally first. Stop any running/paused recheck (including review) and verify any pending submission before switching. Old tabs are invalidated when the active GP changes; refresh them, use only one HTAX tab at a time, and do not submit stale forms. Saved workspaces use Chrome extension storage; clearing/removing the extension can delete them. If storage quota prevents a save, the switch is cancelled. Export important reports independently.

HOME
The assistant opens a Home menu with Tax Entry, Recheck & Verify, direct Excel upload, Resume saved Tax Entry, HTAX Management and Tax Entry Demo. Back is visible on every assistant screen, including Home. From an inner screen it returns to Home. On Home it returns to the last assistant screen (Tax Entry on a fresh session). It does not close the panel, navigate browser history, submit payments, or clear the queue. Entry settings stay in Tax Entry. For a running monitor, Back requests a read-only pause and returns to Home without resetting results.

ONE UPLOADER
Choose a file or preview pasted rows. Check column letters, row count and the first three records. Use Load Plan or Load Register to apply, or Cancel to keep existing records.
Upload a .xls, .xlsx, CSV, TSV, TXT file or paste the table. Automatic detection recognizes ordinary two-column entry plans and original HTAX Collection Registers (Asmt No C, Book No G, Receipt H; format identified from headings). You can explicitly choose the file type; a recognized raw register cannot be loaded as a payment-entry plan. The raw register is an independent read-only source, not a queue for transactions. The first worksheet is supported. Unsupported binary formats can be saved as XLSX. Importing a raw register preserves an existing entry plan. Replacing a plan requires a confirmation; confirm that the register and plan belong to the correct GP and book before comparing. Do not invent receipt assignments; valid physical receipts and actual payments are required.

TAX ENTRY
In the authorized HTAX portal, choose Tax Entry. Set the actual collection date (use Today only if the payment was actually received that day), issued Book No, and Bill Collector. Click Start / Open assessment. Current-year due is selected twice, collector/book/receipt/date prepared, then 18 Tab focus steps reach Save. Review all portal details and amount. Click Save & Next only for a real received payment with a valid, unused receipt. This one explicit click submits the matching portal form once. A matching success page advances and prepares the next form; it never automatically saves the next record. If approval/remittance is pending, Hold & Next avoids duplicate entries. If a save result is uncertain, stop and verify manually before retrying. Use manual entry controls only after checking the actual portal fields.

RECHECK & VERIFY
Select either Entry plan or Imported register in the single Recheck source dropdown; start the read-only check. The Recheck starts inside the portal assistant. Click Open Recheck Monitor only if you explicitly want the separate persistent Chrome Side Panel. It displays one progress bar and separate portal status counters, with Pause / Resume, Stop, Back, and report export. The side panel document remains mounted when the portal reloads. The old in-page panel is hidden when a matching monitor lease is active, even during pause/completion; if the side panel closes, the original panel returns after the lease expires (about 8 seconds). Back pauses an active run at a safe point and returns to Home. Resume continues from the next unchecked item without resetting results, or reopens an unchecked current item. Stop ends the current run and preserves its report. A pending/paid/remitted status advances under the existing rules. A visible entry form or unknown status pauses for review. Use Open portal review to inspect the result or explicitly Continue to next. No fill or Save occurs in read-only Recheck. If a login/session error prevents the portal content script from loading, a monitor command may wait for an eligible portal page; inspect the session.

EXACT MATCHING
The single uploader accepts the independent Collection Register. With an entry plan loaded, the comparison matches Assessment No + Receipt No + expected Book No from Tax Entry settings, reports missing/mismatched/duplicate/unassigned/book-unverified rows and range gaps, and retains the result across reloads. Enter optional first/last issued receipt numbers in the Exact receipt matching section and click Compare uploaded register to recompute. Check the expected GP and Book No first. The persistent monitor shows exact-match and review counts and current-pair status separately from portal status. Export the matching CSV and portal status CSV independently. A matched receipt in an uploaded register does not prove that it has been approved or remitted, and checking the register against itself cannot establish an independent exact match. Use a current, complete register. No separate plan means exact matching is unavailable until a plan is imported.

MISSING ENTRY REVIEW
If Recheck pauses on a visible entry form, upload a fresh correct-book Collection Register during the run. Prepare Missing Entry is available only for an unrecorded/non-held plan row with no matching receipt or assessment in that register, and no pending save. Verify payment and valid unused receipt; this prepares the form but does not submit. An explicit Save & Next click and matching portal success resume the read-only check. Return to Recheck without Save cancels preparation. It is not available for imported-register-only runs.

DATA AND TESTS
Local Chrome storage only; no new website, network, or account permissions. Keep one active HTAX assistant session. Original preparation, per-record Save authorization, and portal classification rules remain unchanged. Tests cover simulated navigation, pause/resume/stop, Home/Back, exact comparison and an actual 90-row HTAX XLS import from the preceding build. The GP workspace switch, restore, full reset from both surfaces, cancellation, stale writes, pending-save protection and fresh upload after reset are tested with simulated Chrome storage and service-worker messages. Real Chrome/portal visual behavior and live transaction entry have not been tested in this build.

v1.13.0 TEST RESULTS
JavaScript syntax and ZIP integrity checked. Simulated tests passed for quoted CSV/TSV parsing, duplicate/missing receipt validation, register classification and totals, review findings, saved-entry resume (skips recorded and held entries), recheck recovery with a new activation/token, stale-write rejection, backup sanitization, preview signature checks, atomic restore and blocking pending Saves/active checks. Management UI DOM tests and standalone demo workflow tests passed. Real Chrome visual rendering and live portal transaction flows have not been tested in this build.

v1.13.0 OPTIONAL ADDITIONS
- Home displays detected portal GP from an explicit Office ID / Gram banner, when accessible. A detected mismatch blocks assistant preparation, save, and recheck. No locality guess or verification claim when the header is unavailable. Optional GP/GP Name/GP Code column in a plan helps identify the spreadsheet GP.
- An optional Amount / Actual Payment / Expected Amount column in the entry plan checks the actual paid amount against the prepared portal amount before enabling Save & Next. Existing two-column plans continue unchanged.
- Stop/finish a recheck, then Retry Needs Review only to revisit failed results without repeating successful rows. Read-only; a remaining issue still pauses the run. 
- Mini mode collapses secondary entry controls; Full controls restores them. Alt+Shift+E invokes the same toolbar Open/Hide action; Chrome keyboard shortcuts can be customized if already assigned. The EV toolbar icon uses the existing logo.
- Collection History records new matching assistant success events after this update. Daily filter and CSV export include active and archived GP workspaces. The separately selected uploaded Collection Register can be used for previous/manual collections; never adds both sources. Old queues remain valid and no historical success amounts are invented. Backup includes new local history and optional plan metadata.

Toolbar double-click: two clicks on the EV icon within 400 ms open or keep the Assistant visible. A single click still toggles Open/Hide after a short delay, including the configured action keyboard shortcut. Double-clicking never submits a collection or changes an already-open screen.

 v1.14.0 ADVANCED UPDATE
- Workspace revisions prevent stale assistant tabs from overwriting newer progress or reserving a second Save. Refresh stale tabs. Local success history is checked before a receipt is used again. This protects assistant actions, not manual changes or other computers.
- Recover interrupted Save from Home or Tax Entry. Upload an independent fresh official register for the correct GP. Only a unique exact assessment, receipt, book, amount and collection date permits an operator-confirmed local recovery. No portal Save is sent. Missing or conflicting evidence stays pending.
- Smart column mapping accepts common alternate assessment, receipt and book headings, including some Telugu labels, and shows detected columns in preview. Ambiguous columns still require correction.
- Financial year uses India calendar (April–March); the exact period must exist uniquely in the portal before preparing a payment. Demo stays fixed at its sample FY. Recheck uses the year at which the run began.
- Recheck & Verify > Advanced Audit Dashboard: filters plan/register/amount comparisons and separate portal status, exports CSV. Upload current register and confirm GP before relying on comparisons. No portal operations.

Collector / Book lookup beta (version 1.14.0 unchanged)
- In Tax Entry > Entry settings, open the current official assessment receipt-entry form with the matching GP workspace, and click Load present portal collectors.
- The enabled collector numbers/names come directly from the official form. Select a collector to read the issued book field/list. A uniquely visible book is prefilled; if the assignment does not change or cannot be confirmed, no book is guessed. Reload after the portal updates the field.
- No portal collection is submitted during collector lookup. The actual payment Save & Next safeguards are unchanged.
- Official Book range/last-used is not yet imported from a separate receipt-book register; existing management/register tools remain available.
- JavaScript syntax and fixture tests passed; actual portal session and Chrome installation not verified.

VERIFIED ACTUAL PAYMENT BATCH (separate beta feature; public version unchanged)
- First download and import a fresh official Collection Register for the exact logged-in GP, with Book No.
- Use the blank ledger template under Excel Upload / File type. Excel .xlsx is also accepted.
- All seven columns are mandatory: Assessment No, Receipt No, Actual Amount Received,
  Actual Collection Date, Issued Book No, GP Code, Bill Collector Number.
- Use original receipts and actual amounts, not high tax demand, blanks, suggested
  assessments, target percentages or missing-number guesses. One book, GP, collector
  and actual date per batch. Maximum 200. Preview includes all rows.
- Load the ledger, enter the physical issued book first/last receipt, then Review & start batch.
  One explicit batch authorization is required. Each row must match the portal's
  official GP code, displayed assessment, current due, collector, issued book and exact paid amount.
- Requires a register with Book No imported within 30 minutes. The register must be for the
  correct GP and include all available collections; presence of an existing assessment/receipt
  in register/history stops the batch. Absence alone never proves a receipt unused.
- Pause stops any subsequent automatic submission; an already sent Save is not reversible.
  Unknown outcome, portal pending, mismatch, expiry, missing current due, navigation
  or workspace changes pause the run. Do not retry an uncertain result.
- Two-column Excel plans retain the existing manual Save & Next. A verified ledger is
  not proof of actual payment by itself; the operator must compare original receipts.
- Local logic tests only; live portal and end-to-end Chrome behavior are not verified.
  If official GP or book values cannot be read, use manual flow.

ENTRY SETTINGS FIX (same public version 1.14.0)
- The old combined missing/invalid settings warning is now field-specific.
- Full settings open automatically even in mini mode; missing fields are outlined.
- The assistant attempts to read official current collector/book options when they
  are missing and the current GP is verified. It never replaces stored selections
  during this automatic assistance, and never guesses the actual collection date.
- Use Apply selected collector & book, enter the real date (Today only if actually
  received today), then Save settings & retry. This prepares the form; it does not
  submit a manual receipt. Future dates use Asia/Kolkata calendar day.
- Local logic tests only. Live portal behavior remains unverified.

FIXED ACTION DOCK (same public version 1.14.0)
- Tax Entry has a non-scrolling footer. Assessment/receipt, current status,
  prepared amount/date/book/collector and primary action remain visible.
- Save & Next is disabled until the existing verification/preparation succeeds.
- When the portal reports pending approval/remittance, the footer switches to
  Hold pending & open next rather than showing duplicate actions.
- Home, import and recheck retain their existing navigation; the entry footer
  is hidden outside Tax Entry. No change to actual payment or GP checks.
- Local HTML/JavaScript action-state tests passed. Local rendered browser
  testing could not run because the browser executable is unavailable.
  Live portal testing still required.

PORTAL GP DETECTION (1.14.0 internal beta)
- Current office banner recognition now accepts explicit current/active GP
  code/name labels and scans accessible portal frames and official headers.
  Conflicting office identities block submission.
- The portal home may show Office ID/GP, while standalone receipt forms may
  not. A read-only observer stores only the last visible office ID/name
  in the same tab session, for up to 30 minutes. It never reads or stores
  credentials, and makes no network requests.
- Home and Tax Entry display current live identity when available; otherwise
  clearly label the last seen GP. Open the department home in the same tab
  before navigating to receipt entry.
- Use detected GP lets the operator name the existing workspace once after
  confirming plan/register belong to that office. A last-seen GP is a hint,
  never treated as live proof; automatic batch remains blocked when no live
  office code is verifiable. A GP mismatch does not silently switch workspaces.
- No change to payment evidence, submission or receipt eligibility rules.
  Local identity tests passed; actual portal layouts and standalone form
  identity availability require live verification.

OFFICIAL HOME GP DISCOVERY (same public version 1.14.0)
- Confirmed the user-supplied portal home URL: /deptLoginVerified.
  The displayed Office ID 20250 and Chinna Thimmapur banner are covered by tests;
  detection is generic and not hardcoded to this GP.
- If a standalone form has no current GP or recent tab hint, attempt one read-only,
  same-origin GET of the observed official home URL, without query parameters.
  The user can retry with Detect GP from portal home. Redirects, non-HTML,
  ambiguous identity and unsupported responses are rejected; no login is attempted.
- The returned markup is parsed inertly without script execution or credential extraction.
  The displayed office code/name are stored as a short-lived tab hint only.
- If a recent home result conflicts with the form or workspace, pause entry. If the
  standalone form does not independently show its current office ID, the home result
  is clearly distinguished and cannot authorize automatic payment submission.
- All actual-payment evidence and existing Save checks remain unchanged.
- Local tests use a mocked response and the supplied header format. Actual GET support,
  authenticated session behavior and portal UI still need live validation.

TAX APPROVAL — SEARCH PREPARATION (same public version 1.14.0)
- Home now has Tax Approval, which navigates to the user-specified official
  /htax/HTAX/aprovcolljsp.do route in the current tab.
- The assistant reads the official BC Code field/options. If no current code is
  selected, the saved entry collector code is suggested only if available.
  Otherwise the operator chooses or enters the actual collector. No default
  collector is guessed.
- Approval Date uses today's Asia/Kolkata calendar date, not the payment date.
  It recognizes native date inputs and common portal text date formats.
- The assistant fills only the search form fields, without dispatching events
  that could trigger a portal action, clicking Search/Approve or submitting
  a form. It refuses ambiguous or read-only fields.
- Active entry, pending Save, GP mismatch or recheck operations must be resolved
  before navigation. Existing entry/recheck features and public version remain.
- The approval list, original-payment reconciliation and approval submission
  are not implemented by this search-preparation stage.
- Local mocks passed. Actual portal field identities, editable date control,
  and the search-result workflow still require live confirmation.

GP CAPTURE + BILL COLLECTOR REMITTANCE — BETA (1.14.0 unchanged)
- Supersedes the earlier background Home GET: no attempt to fetch the
  authenticated Home URL from standalone receipt forms.
- Open official department Home using the portal's menu. The observer reads
  the visible Office ID / GP banner automatically. The small GP detection box
  on that official Home offers Capture GP & Open Tax Entry, or Hide (×).
- Explicit capture keeps a 30-minute name/code-only hint even if the tax
  module opens in a different tab. Reset clears it. Identity conflicts are
  blocked; Home hints never count as live verification on a standalone form.
- Existing saved plans/settings are not discarded or silently assigned to
  another GP.
- Home > Bill Collector Remittance opens the official bcremittjsp.do page.
  Back returns to Assistant Home. The assistant does not fill, submit or
  approve remittance records. No portal form fields have been assumed.
- Local syntax and GP/route tests passed. Actual authenticated portal
  navigation and the remittance page layout still need a live test.

BILL COLLECTOR REMITTANCE SEARCH PREPARATION — BETA 1.14.0
- Based on the portal screenshot: Cashier Code, Bill Collector dropdown and
  Date of Remittance are read from the official search form.
- If the actual Cashier Code is blank, it must be entered by the operator.
  It is never inferred from Office ID, GP, or Bill Collector.
- Collector choices are read from the live dropdown. Existing official
  selection takes priority; otherwise a unique matching saved collector is
  suggested. No collector list is fabricated.
- Date defaults to the current India date if blank, and can be edited to the
  actual date. Future/invalid dates are rejected.
- Fill search details drafts the three official values only. Search remains a
  portal action; no event, Search, Save or remittance is submitted.
- The screenshot has no GP banner or pending remittance amount. The GP cannot
  be confirmed from this form alone; use the official Home capture. The
  pending amount/result screen is not implemented yet.
- Local form mocks and JavaScript syntax checks passed; live portal field
  controls and formats still require verification.

AUTOMATIC GP DETECTION — BETA 1.14.0
- Supersedes the manual Capture GP & Open Tax Entry popup. On the visible
  official authenticated portal Home, read and save the real Office ID and
  GP name automatically, without a popup, click, new tab, or request.
- Same-tab and cross-tab display hints retain the existing 30-minute expiry.
  No names or office identifiers are fabricated. Login/logout, conflicting
  identity and reset clear captured hints.
- Assistant Home shows the detected GP and Office ID when available.
  If no official header has been observed, visit the existing portal Home
  once after logging in. On an unidentified form the hint is not live GP
  evidence; verified batch safeguards and workspace mismatch checks remain.
- Search preparation for Tax Approval and Bill Collector Remittance is
  unchanged. No tax or remittance action is added by this GP update.
- Local mock tests passed. The authenticated portal has not been tested live.

PERFORMANCE BETA — PUBLIC VERSION 1.14.0 UNCHANGED
- Manual preparation focus pacing: 70ms to 40ms per step (18 tabs are
  retained). Verified batch preparation retains its original 70ms pacing.
  Double Current Due selection and collector/book/date settle times remain.
- Read-only recheck intentional inter-assessment pause: 850ms to 250ms.
  Skip duplicate checkpoint writes after the next index has already been
  saved, but recheck the stored workspace revision and pause/stop requests.
- Avoid repainting identical GP text and panel visibility; skip cosmetic GP
  re-renders when page is hidden. Reuse guard results within one UI render.
- No change to actual payment verification, Save submission, batch
  authorization, or approval/remittance workflows.
- Theoretical fixed-wait reduction: 540ms per 18 manual tab steps and
  600ms per successful read-only recheck transition. Portal and network
  timing may vary. Mocked navigation/guard tests pass; no live benchmark.

AUTHORIZED BATCH PREPARATION PERFORMANCE — BETA 1.14.0
- The 40ms focus pacing now also applies to already-authorized verified
  actual-payment batch preparation. The 18 focus transitions and double due
  selection remain; an additional 70ms final settle and pause check precede
  existing final amount/receipt/book/assessment validation.
- Verified ledger requirements, GP checks, explicit batch authorization,
  duplicate-receipt detection, pending-save verification and submission
  functions are unchanged. No unverified batch submission is enabled.
- Fixed-wait reduction relative to previous batch pacing is approximately
  470ms across the 18 focus steps after the additional 70ms final settle.
  Actual speed depends on portal response. Local mock tests pass; live
  portal timing has not been tested.

TAX APPROVAL STEP 2 — BETA 1.14.0
- Step 1: official aprovcolljsp.do. Fill BC Code and current India date,
  selecting the uniquely associated radio control when identifiable. The
  user presses the official Search button. The result URL is not guessed or
  requested directly; the existing official navigation reaches htaxapprovcoll.do.
- Step 2: shows pending count and total from screenshot-matching table
  headers. Search GP/collector context is temporary, scoped to the workspace.
  The user uploads an independent original actual-payment ledger matching
  the search, not a demand list, demo, or collection register.
- Set matched Pending → Approved changes only dropdown draft values after
  confirmation. Exact assessment, book/receipt, actual collection date,
  amount, GP, and collector matches are required. Duplicate/mismatched
  receipts and ambiguous dropdowns remain pending.
- No approval is submitted; no portal click/change handlers are fired for
  approval status. The authorized portal operator reviews the final form.
- Local mocks pass against the supplied layout. Actual radio DOM, option
  labels, authenticated result navigation and fields need live testing.
- Tax Entry, Recheck, performance and remittance operations are unchanged.

REMITTANCE RESULTS BETA (1.14.0)
Home > Bill Collector Remittance > Fill search details. Click Search on the
official portal. Same-tab Search followed by bcremitcoll.do within two minutes
opens Step 2 when the assistant is active. For a manually opened results page,
open the assistant and choose Bill Collector Remittance.
Step 2 reads the eight-column layout in the supplied example. Tick or untick
in the portal. Refresh totals after a delayed portal update. Counts cover the
loaded table only. Check the GP, deposit, receipts and official amount yourself.
The extension does not change checkbox states, write Amount, or click Submit.
Tested with mock rows. Live portal and browser navigation still need verification.

ENTRY TO REMITTANCE WORKFLOW - BETA 1.14.0
When the final successful entry or recovered Save completes a nonempty plan
with no held or unresolved rows, the assistant starts a read-only plan recheck.
For an already completed plan, start Recheck manually once using Entry plan.
A full plan recheck with matching assessment/receipt queue identifiers and
no flagged rows opens the Approval search. A portal pending-approval message
can advance this status check. This is not independent receipt verification.
A register-only run does not redirect. Use Pause/Stop to interrupt recheck.
The operator searches and completes the approvals in the official portal.
After checking success, choose Approval completed → Remittance. This control
opens the search only. A separate HTAX result page may show a shortcut after
a recognized approval action. If unavailable, use Home > Bill Collector Remittance.
Select and check the receipts and use the portal Submit button yourself.
No automatic approval or remittance submission. Local mock tests only.

GP AND RECEIPT BOOK CARD - BETA 1.14.0
On department Home the GP card returns alongside automatic GP detection.
Open View Receipt Book Details in the same portal session once. The card
and assistant Home use the last observed book table for up to 30 minutes.
A blank close date and a remaining range indicate a possible open book.
Multiple eligible books are displayed. If only a name is shown, open the
collector dropdown page so a unique matching name can supply the code.
Last selected indicates a receipt form selection only. No GP, collector,
book or receipt is inferred from the example screenshot or assigned to
entry settings. Refresh the official book list after issuing/closing books.
The display is informational and cannot serve as payment authorization.

MASTERS BETA 1.14.0
Open PRI Masters via /htax/viewPriMasterJsp.do and view both reports, one
at a time. The observer reads visible column headings on portal pages,
including /htax/ViewPrisMastersAction.do. It does not replay a form POST.
A reordered name is a possible match only. Confirm the official collector.
Home > Masters > Receipt range is a count preview. It never allocates
numbers, changes the payment queue, or proves receipt availability.

HOME CAPTURE REPAIR - 1.14.0
Replace the previous unpacked files, reload the extension, and refresh the
already open department Home tab. The Home Capture card appears before book
lookup. Use Refresh GP if the banner arrives late. Double-click the toolbar
EV icon to reopen a hidden card. Capture opens Tax Entry only after the
office ID can be read. Mock tests only, no live portal test.
