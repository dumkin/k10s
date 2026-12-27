## What's new

<!-- Written for each release by the prepare-release skill (.claude/skills/prepare-release): New, Improved, Fixed, Notes. -->

### Improved

- **Live tables** skip redundant work when you scroll or when just a few rows change.
- **Logs** show the first batch while the rest of the history loads. Single-line messages take less work to display.

### Fixed

- Closing a table releases the last set of rows that the filter and navigation history kept in memory.

### Notes

- The interface now runs on Solid 2. Your settings and keyboard shortcuts carry over.
- The apps still aren't notarized by Apple or signed for Windows. The first time, macOS asks you to allow k10s in **System Settings → Privacy & Security**, and Windows SmartScreen needs **More info → Run anyway**.

### Install

| | |
| --- | --- |
| macOS | `k10s-<version>-macos-arm64.dmg` (Apple silicon) |
| Windows | `k10s-<version>-windows-x64-setup.exe`, or the `.msi` |
| Linux | `.AppImage`, `.deb` or `.rpm`: `linux-x64` for Intel and AMD, `linux-arm64` for Arm |

Already using k10s? It updates itself: restart it when the status bar says the update is ready.
