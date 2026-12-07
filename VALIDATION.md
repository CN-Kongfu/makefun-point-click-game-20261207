# Validation

## Actual browser playthrough

Desktop Google Chrome was launched locally, opened game/index.html by file:// and used with the network explicitly offline. A test driver sent real Chrome pointer and keyboard input, never injected progress or called game actions directly. It removed the game's own saved journey before beginning.

31 assertions passed: opening scene and two objects; locked door feedback; contextual H hint; numeric object selection; oil and crank interaction; ferry dialogue and key; locked stair and sleeping stove; cloth/prism combination; incorrect and correct memory-wheel sequences; ember collection; save/reload; premature burner use without object loss; restored lamp; incorrect lens position feedback; completed ending; staying for sunrise; sound on/off; restart cancellation and restart; Enter activation; Escape close; Tab focus; 800-pixel compact desktop without horizontal overflow; no external network requests; no runtime exceptions.

The initial Enter test omitted the text component Chrome requires for a real Enter key event. The driver was corrected, and the entire playthrough was rerun successfully. No game success was inferred from the failed test.

Four real unedited JPEG screenshots were captured at 1280×800 using Chrome Page.captureScreenshot, quality 82, at the states named in README. All are below 262,144 bytes; their short side is 800 pixels and long side 1280 pixels. They were opened and visually checked. No screenshot was painted, composited or borrowed.

## Program and output

main.ts was first written with a working static-file copy and actually run. It was meaningfully revised to validate regular files, screenshot names/count/sizes, reject dangerous output paths and replace stale output subtrees, then actually run again. Final default output is /output; local runs use MAKEFUN_OUTPUT_DIR=out. The final code is erasable TypeScript, suitable for Node 22.18+.

The program was also actually run under Node 22.23.5, not only the workstation's Node 26.13.1. The copied vendor helper SHA-256 is dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129 and matches the kit's file. Two final output runs are compared byte for byte in the local audit; dossier.json is produced by buildDossier with the official 160 KiB source-text cap and screenshot/game caps.

## Transcript integrity

Development used only session ses_db051223dffeA7fSKJ0e2Tl0yq, without a fork, parent, subagents or delegated code. Its original record remains in the OpenCode database. The official bundle is restricted to this session and genuine family; all recorded instructions remain present. The previously verified truthful system-prompt gap is retained because OpenCode does not store its native per-request prompt. No hidden prompt is reconstructed.

The final official bundle/check report and exact transcript archive stay under the ignored local audit directory, outside the public source commit. Submission results are reported separately and are not claimed here before the server confirms them.
