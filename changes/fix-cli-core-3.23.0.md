### Changed — may break callers

- **`session end` fails when the keyring is locked and may still hold the sign-in** (`credentials.unreachable`). It printed `ended: []` and exited 0, and the sign-in was there again after the unlock.
  Watch for: a script that runs on after `session end` now gets exit 12 here, not 0.

### Added

- **`store compact` gives the store's free pages back to the disk and puts its pages in order.** `--dry-run` says what it would free.

### Fixed

- **Activities are no longer missed**: those of a deal that enters the copy later, and those left out when one of the sync's lists failed. The next sync reads the last 90 days again; `sync --rescan` does it at once.
- **A change the CRM made is no longer reported as one to try again** when a step after it fails, such as saving it here. The error says `sent: true`, so a repeat does not make a second record.
- **A schedule's timer keeps working after a Node or package upgrade**, and finds Node when it starts an installer's link.
- **A schedule's run ends when its command ends**, also when the command left a background process behind. A schedule whose timer the system refuses is no longer kept, and one that cannot start shows as failing.
- **`store reset`, `store restore` and `store recover` stopped halfway no longer lose the store.**
- cli-core 3.23.0 (from 3.22.0) and cli-base 3.9.0.
