### Fixed

- **The agent skill is a 6 KB core that sends searches to `wcat` first.** `SKILL.md` keeps what hubspot does, the
  profile rule, the usual read in six steps, the write boundaries and the mistakes agents made in tests; the detail
  moved to new `references/reading.md`, `writing.md`, `setup.md` and `output.md`. It says `wcat search all` searches
  the CRM together with mail, chats and notes, and that `hubspot`'s own `search all` is the one that finds deals by
  what their notes and calls mean. It names `close_date`, not `closed_date`, as a deal's close date.
  `references/reading.md` points to `skill show api` for the raw API, not to one group file, so it keeps working when
  a large group is split into parts.
