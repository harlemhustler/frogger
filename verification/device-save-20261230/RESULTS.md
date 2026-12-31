# Device-only chain save confirmation — 2026-12-30

User accepted execution-time device destination selection with a warning. Every browser-export Device output pauses after processing and before continuing; Drive outputs remain automatic. Duplicate/Move outputs prompt independently.

Passed full npm test, including Drive/native/Sort/Variants/duplicate regressions and all existing folder/paging/preview checks. New device-chain test passes390/820 with host CSS, modal bounds/no horizontal overflow, exact ZIPs, fresh gesture sharing, split outputs, explicit manual save confirmation, cancellation and resume without reprocessing or repeating confirmed outputs. Prior folder-preview fixture at320/390/820/1180 updated for the warning and runtime pause. System share sheet mocked; physical Chrome/iPad acceptance not automated.

No arbitrary device folder path is exposed or fabricated. UI confirms execution-time mode, then waits for the user to save and confirm each file. Download/share return alone does not confirm actual disk saving. Existing desktop/native writable folder grants remain supported. No backend, credential or customer-file changes.

Follow-up: removed extra Device confirmation; selecting Device sets mode in one tap and warns inline. Full suite passed with explicit one-tap Device -> enabled Run Sort assertion across320/390/820/1180. Final390/820 focused chain rerun additionally verifies source-load failure stays visible after choosing Device. Disabled Run now reports exact blocker and preserves source error. Physical cause of the user's grey button remains unconfirmed pending updated iPad feedback. No additional native/share API claims.
