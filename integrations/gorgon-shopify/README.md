# Frogger’s Gorgon Shopify integration

This directory owns the Frogger operation planner, folder picker, and folder carousel source for the Gorgon Shopify demo. Copy the JavaScript to Gorgon’s `Shared Gorgon/shopify-gorgon/assets/` and the Liquid snippet to `Shared Gorgon/shopify-gorgon/snippets/` when releasing. Gorgon owns the dashboard shell, shared responsive styles, and deployed copies. The standalone Frogger service remains in this repo. The browser runs bounded Sort operations and chains directly; Drive intermediates use Drive file identities, while device output uses a native/desktop writable directory or an explicit Files export.


## Folder browsing, previews and iPad output — 2026-12-30

Drive folder browsing follows every page, includes folder shortcuts, shows the active Google account and offers Switch account. Folder counts and a gold scrolling list make all results reachable. Selected Drive folders show their ancestor path next to the explorer title, including folders opened from shortcuts or global search. Source and sorted output images render from local Blob URLs, released when replaced.

For iPad/browser Device destinations, choose Device, run Sort, then tap Location. The fresh tap opens the system share sheet when file sharing is supported; use Save to Files and choose the folder there. The sorted ZIP preserves all folder/file paths; extract it in Files. Cancellation leaves the prepared results available. Unsupported share sheets use an explicit ZIP download instead. The app never claims an upfront writable iPad folder or disk-save confirmation that Safari cannot provide. Browsers also do not expose absolute device parent paths; the Files dialog displays the actual save location. Desktop Chrome/Edge and installed native hosts keep direct writable folder pickers.

Drive-to-Device reads and copies source bytes without moving or changing Drive files. Sort limits remain20 images/8MiB per operation. Background removal stays inactive; ZIP input and saved cross-device chain execution are separate follow-up work. Tests: npm test in this directory (existing Playwright installation required); the folder-previews suite checks full paging/shortcuts/paths, visible real-PNG previews, iPad landscape containment and gesture-safe ZIP sharing with cancellation using fixtures. Physical iPad Files-sheet acceptance is still a device check, not proven by browser mocks.


### Browser-only destination correction — 2026-12-30
Keep Choose Destination. On iPad, choose Device as the pending output mode, run Sort, then Choose Destination -> Device opens the prepared ZIP save/share flow directly; choose Save to Files to browse and select the actual destination. The separate Location shortcut remains available. Re-selecting Device no longer replaces the prepared result with an empty placeholder; cancellation preserves all results. The pending mode is labeled Files with explicit after-Sort guidance, not a selected writable folder. Safari still cannot select a writable output folder upfront or return the absolute saved path. The user explicitly chose browser-only: no native app installation/signing is required or being pursued.
