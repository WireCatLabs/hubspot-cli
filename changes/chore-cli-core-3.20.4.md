### Changed — may break callers

- **`readonly` stops only a change of HubSpot, in the terminal and over MCP alike** (cli-core 3.18 and 3.19). A
  change that stays on this computer, such as tags, notes or an export, now counts as a read and runs through the MCP
  read tool. The terminal checks the profile's levels before every command, as MCP does, so `deny` on a key now stops
  the command in a terminal too.
- **`mcp add` installs a profile that may write without `--allow-writes`** (cli-core 3.20). It says on stderr how many
  tools may write and how to turn writes off. `--allow-writes` is still accepted and does nothing.

### Fixed

- **Fewer "database is locked" waits in a store shared with other WireCat tools** (cli-core 3.20.3 and 3.20.4). Store
  writes hold the write lock for less time, and on a slow disk the write-ahead log is synced outside the lock.
- **`activities create --subject` takes every form by the CRM's id**: `deal:crm:<id>`, `lead:crm:<id>`,
  `person:crm:<id>` and `organization:crm:<id>` (cli-core 3.19.1).
- **`serve` no longer keeps one CPU core busy** (cli-core 3.19.2).
- Built on @wirecat/cli-core 3.20.4 and @wirecat/cli-base 3.5.0 (were 3.17.5 and 3.3.1).
