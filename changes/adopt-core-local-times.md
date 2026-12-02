### Fixed

- **Times show in your own time zone, with the offset.** Text output printed stored times in UTC with no mark; it now
  shows the computer's zone, such as `2026-01-15 00:30 +01:00`, and a `--compact` row gives the full date with its
  year. A `--json` answer keeps every UTC field and adds `<field>_local` beside it, with the zone in `meta.timezone`.
- **A shorter first `--help` screen** that points agents to `hubspot skill show` first, and a `commands` list over
  8 KB prints an index of its groups.
- **The large `api` skill references come in parts** (`api-basic-1` to `api-basic-5`, `api-batch-1` to
  `api-batch-3`), so an agent reads only the part it needs. `skill show api` lists them.
- Built on @wirecat/cli-core 3.9.0 and @wirecat/cli-base 3.2.1 (were 3.6.0 and 3.1.4).
