# Frogger folder and iPad export verification — 2026-12-30

- Complete integration suite passed: provider/Drive uploads and retry deduplication, source selection, direct native writes, existing-folder-first order and chained Sort.
- Existing Sort UI regression passed1440/768/390/320px; no backend or background-removal changes.
- New folder/previews suite passed320/390/820/1180px: fifteen root folders across four API pages, folder shortcuts, active-account label, full ancestor path, visible real-PNG source and result previews, iPad landscape picker containment, cancellation recovery and ZIP share invoked during a fresh user gesture.
- ZIP signature and the sorted folder/file entry were checked using actual bytes. Drive-to-Device made no Drive mutation requests.
- This directory contains synthetic fixture screenshots only. Physical iPad Save to Files interaction is not exercised by the mocked share sheet and remains owner acceptance.
- iPad flow: Device destination → Run Sort → Choose Save Location → Save to Files → choose folder → save/extract ZIP. Safari does not expose a writable destination directory upfront or the chosen absolute filesystem path afterward.
- User confirmed existing live Drive-to-Drive Sort worked. Background removal, ZIP input and saved cross-device chains are follow-up scope, not enabled by this release.

Browser-only follow-up: Choose Destination -> Device after Sort now opens the prepared ZIP save flow while preserving the result, including cancellation/retry and fresh user activation. Physical Save to Files is still an owner-device acceptance step. Native-app exploration stopped on explicit browser-only instruction.
