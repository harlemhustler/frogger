# Hosted background removal

The demo worker uses the same U2NetP mask model and preprocessing as rembg, through a small ONNX Runtime adapter. The direct adapter is tested pixel-for-pixel against rembg. The larger matting/JIT dependency stack is omitted from the hosted image; the desktop engine remains available separately.

Model artifact: https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx
SHA-256: `309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8`.
The fixed model is downloaded and verified while building, with no runtime download. See REMBG_LICENSE.txt for the preprocessing implementation's MIT attribution.

Input is PNG, JPEG or WebP. Public submissions process one image per job; the existing client iterates selected images and polls completion. Original image dimensions (after EXIF orientation) and source files are preserved. Outputs are RGBA PNGs at `No Background/<source-stem>_nobg.png`. Drive and writable browser-directory destinations reuse or create that folder. Existing folder/ZIP and Drive/Device choices remain. On iPad, individual-file output uses the existing Files/share sheet; ZIP output preserves the folder structure. Repeated basename collisions receive numeric suffixes.

The account-authenticated edge derives a scope from the verified Gorgon email and overwrites client-supplied scope values. Every submit and poll verifies the current Gorgon session. The private worker stores only bounded transient job state: one running job, at most four retained jobs, and a 30-minute completed-result TTL. Other accounts receive no output. In-flight client jobs can be polled again after a transient request failure without resubmitting the image. A worker restart loses transient jobs; the UI reports that the operation must be run again.

Images remain bounded to 8 MiB total per worker upload, 20 megapixels per image and 32 MiB encoded output. The inference adapter uses one CPU thread and no persistent large CPU memory arena; individual inference has a four-minute termination limit. HTTP submission and status polling stay short, independent of inference duration. No third-party AI credentials are required.

Focused checks: hosted-worker/test_background_jobs.py, hosted-worker/test_server.py, tests/verify_background_image.py, tests/verify_background_parity.py, integrations/gorgon-shopify/background-edge.test.mjs and background-browser.test.mjs. The image tests use the recovered Wolf artwork already retained in the repository's verification library.
