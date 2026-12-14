# Changelog

Notable changes to `@wirecat/hubspot-cli`. One section per version, newest first.

## 0.14.0 — 14.12.2026

### Changed — may break callers

- **A locked or unreachable keyring is its own error, never "not signed in"** (cli-core 3.22.0, cli-base 3.8.0). The
  command fails with `provider_unavailable` and reason `credentials.unreachable` (exit 12) and asks to unlock the
  keyring. It was `configuration_error` with `keyring.unreachable` (exit 3). Watch for: a script that matched the old
  reason or exit 3 must match the new ones.

### Fixed

- **A schedule keeps the credential storage it was made with.** `schedule command` saves
  `WIRECAT_CREDENTIAL_STORAGE` (from the variable or `--credential-storage`), so the timer's run uses the same store
  as the command that made it.

## 0.13.1 — 10.12.2026

### Fixed

- **The clients of your own deals are your contacts, not strangers.** `sync` links the HubSpot owner you named at
  sign-in to you in WireCat (cli-core 3.20.10). An owner already joined to someone under another name is only
  proposed. `config set crm.hubspot:<account>.owner-link off` turns it off
  (docs/usage.md, "The first sync").
- **cli-core 3.20.10** (from 3.20.4): contacts never list the owner as a contact of their own, and the shared store
  moves to version 92, so every other WireCat CLI that opens it needs a version that speaks it (`<cli> upgrade`).

## 0.13.0 — 09.12.2026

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
- **The sign-in asks for a key with read and write scopes.** `hubspot` reads and writes by default, but the README,
  the install page, the skill and the sign-in steps in WireCat Desktop said to give the key read scopes only, so an
  agent could not change a deal even where you allowed it. The scope list now has
  `crm.objects.contacts.write`, `crm.objects.companies.write` and `crm.objects.deals.write`. To keep `hubspot` read
  only, run `hubspot config set writes off`, or leave the three write scopes out of the key.

## 0.12.3 — 08.12.2026

### Added

- **Search by meaning embeds on the GPU, 3-5x faster where a GPU answers.** `embeddinggemma-gpu` is the default text
  model now. The first use downloads it (334 MB) and llama.cpp (46-89 MB). The store moves to it one part per sync,
  and search reads the earlier vectors until the move is done. A model chosen with `models set` never moves.
- **Write switches.** `hubspot config set writes off` stops hubspot's writes, `hubspot config set writes.all off` stops
  every WireCat tool's. A refused write names the line the owner runs to allow it.
- **`sync` makes what it saved findable by meaning**, within its time limit; `--embed` is no longer needed.
- **The MCP server runs calls side by side**: a search no longer waits behind a sync.
- **`mcp add hermes`** adds hubspot's MCP server to Hermes Agent.

### Fixed

- **hubspot and wcat no longer embed one shared store again and again.** wcat moves a shared store to the new default
  model and drops the old vectors. hubspot on the older core embedded them again, in a loop with wcat. hubspot also
  reads a store that newer WireCat tools have migrated.
- **`WCHUBSPOT_TOKEN` no longer writes as the wrong account.** With several profiles on the computer, a write refuses
  the variable and names the profiles; reads go on.
- Built on @wirecat/cli-core 3.17.5 and @wirecat/cli-base 3.3.1 (were 3.12.10 and 3.2.5).

## 0.12.2 — 04.12.2026

### Added

- `activities create --text-file <path>` reads a comment's text from a file or stdin (`-`), so WireCat recording rules
  hand it over without the command line (cli-core 3.12.10).

## 0.12.1 — 04.12.2026

### Fixed

- **A HubSpot company's website now joins it to the same company from mail and other tools.** `sync` gives the
  company's website as its website, not as its CRM page, and hubspot moves to cli-core 3.12.4, which merges
  companies that share a website domain at the end of a sync.

## 0.12.0 — 03.12.2026

### Added

- **Name your HubSpot owner, and the copy keeps your deals.** A HubSpot key belongs to the account, not to a person,
  so `session start --owner <id>` names which HubSpot owner is you. Without it nothing is kept, and the error lists
  the account's active owners with their ids, names and e-mails. `session status --check` shows yours, `users list`
  lists the owners, and `session update --owner <id>` changes yours. With `WCHUBSPOT_TOKEN`, name it in
  `WCHUBSPOT_OWNER`. `owner:me` now finds your deals.

### Changed — may break callers

- **`sync` copies your deals, not the whole account.** It keeps your deals and leads, the ones nobody owns, and the
  contacts and companies you own or those deals name, as b24 and amo do. A copy made before this version narrows to
  your deals at the first sync after you name your owner. A profile with no owner named refuses to sync and lists the
  owners (`hubspot.owner-missing`), and a scope of `all` is refused (`hubspot.scope-all-refused`). A colleague's
  client is still read live with `people list` and `organizations list`.
- **The first sync after this upgrade reads every contact and company of the account once,** to keep only yours. On a
  large account it may stop at the request budget and need `sync` again a few times. A change of owner in the middle
  of such a read starts it over, so none of the new owner's contacts is left out.

### Fixed

- **Times show in your own time zone, with the offset.** Text output printed stored times in UTC with no mark; it now
  shows the computer's zone, such as `2026-01-15 00:30 +01:00`, and a `--compact` row gives the full date with its
  year. A `--json` answer keeps every UTC field and adds `<field>_local` beside it, with the zone in `meta.timezone`.
- **A shorter first `--help` screen** that points agents to `hubspot skill show` first, and a `commands` list over
  8 KB prints an index of its groups.
- **The large `api` skill references come in parts** (`api-basic-1` to `api-basic-5`, `api-batch-1` to
  `api-batch-3`), so an agent reads only the part it needs. `skill show api` lists them.
- Built on @wirecat/cli-core 3.9.0 and @wirecat/cli-base 3.2.1 (were 3.6.0 and 3.1.4).
- **The skill sends "find a deal by what its notes say" to `wcat search all`.** It said wcat matches CRM records by
  title only; wcat finds a deal by the words of its activities too, and by their meaning once
  `hubspot <profile> sync --embed` has built their vectors. `hubspot`'s own `search all` stays the fallback without wcat, and
  the CRM's custom fields are searched only by `hubspot`.
- **The skill sends every read of the synced CRM to `wcat` first.** An agent picks one skill by its description, and
  the old one claimed every HubSpot question for `hubspot`. The description now keeps `hubspot` for syncing, changing
  records and setup, and sends "how does a deal stand, what is open, who is this client, what was said" to
  `wcat search all`, `wcat deals list` and `wcat deals context`. `hubspot`'s own search and reads stay the fallback
  without wcat.
- **The agent skill is a 6 KB core that sends searches to `wcat` first.** `SKILL.md` keeps what hubspot does, the
  profile rule, the usual read in six steps, the write boundaries and the mistakes agents made in tests; the detail
  moved to new `references/reading.md`, `writing.md`, `setup.md` and `output.md`. It says `wcat search all` searches
  the CRM together with mail, chats and notes, and that `hubspot`'s own `search all` is the one that finds deals by
  what their notes and calls mean. It names `close_date`, not `closed_date`, as a deal's close date.
  `references/reading.md` points to `skill show api` for the raw API, not to one group file, so it keeps working when
  a large group is split into parts.
- **hubspot moves to cli-core 3.12.0 and cli-base 3.2.5.** A sync run by WireCat Desktop prints its progress, and the
  local store moves to version 89, which adds notifications. Every WireCat tool moves to this version together: a
  tool on an older cli-core cannot read a store a newer one has moved.

## 0.11.2 — 30.11.2026

### Added

- **`search all --quick`** finds words and word starts only, for typing as you go: no meaning, no typo fixes, and it
  writes nothing. Built on @wirecat/cli-core 3.6.0 and @wirecat/cli-base 3.1.4 (were 3.4.1 and 2.1.0).

### Fixed

- **A search never writes to the local store**, so a store this CLI may not write is searched too. A command that
  writes indexes what it stored when it closes the store.
- **`session end` after `session start --credential-storage file` deletes `credentials.json`** when it held the last
  sign-in. It was left behind as `{}`. A file that still holds another profile's sign-in is kept.
- **The release checks keep passing after 2026-12-11.** cli-base 2.x's audit named shared differences due on
  2026-11-27, which cli-base 3.1.4 has reviewed.

## 0.11.1 — 30.11.2026

### Security

- **Search by meaning no longer lets ONNX Runtime report to Microsoft** (cli-core 3.4.1, was 3.2.0). Microsoft's ONNX
  Runtime runs the meaning models once a WireCat tool's `models download` placed them. Its usage telemetry is on by
  default: on Linux and macOS it kept a device id and an event queue in
  `~/.cache/Microsoft/DeveloperTools/.onnxruntime/` (macOS:
  `~/Library/Application Support/Microsoft/DeveloperTools/.onnxruntime/`) and sent usage events to Microsoft. hubspot
  now turns it off before the runtime loads. A folder written before this release stays until you delete it. Measured
  before and after in
  [cli-testing](https://github.com/WireCatLabs/cli-testing/blob/main/performance/search/onnx-telemetry/README.md).

## 0.11.0 — 29.11.2026

### Fixed

- **AI agents get shorter answers from hubspot over MCP.** `hubspot_tools_search` returns at most 5 matches, with
  full arguments for the first 2 only; an exact name with `schema: true` gives a command's whole schema. Records an
  agent reads leave out empty fields. The terminal, `--json` and `--full` answers stay the same. Built on
  @wirecat/cli-core 3.2.0.
- **An agent that asks to add a note to a deal or a contact finds `activities create`.** HubSpot keeps a comment as
  a note, and the command's help now says so in an example.

## 0.10.0 — 28.11.2026

### Added

- **WireCat Desktop reads hubspot's sign-in and MCP port from hubspot itself.** The manifest
  (`hubspot --wcat-describe`) now names the MCP server's port, 8758, and the sign-in Desktop runs: a service key or
  access token, typed on stdin.

### Fixed

- **hubspot's package is smaller: it no longer carries its own copy of cli-core.** Built on `@wirecat/cli-core` 3.0.0
  and `@wirecat/cli-base` 2.1.0. Needed for the WireCat store version 79 (`memo` became `wcat`).

## 0.9.0 — 27.11.2026

### Changed — may break callers

- **hubspot is built on cli-core 2.0.0.** After its first run the store is at version 78, and only tools on cli-core
  2.0 open it: upgrade every WireCat CLI and WireCat Desktop on this computer together, and stop `serve`, `mcp` and
  syncs while it migrates. The migration keeps a rollback copy first. In `--json`, an agent that wrote a record is
  `type: "agent"` where it was `"bot"`, and a sender bot ref is `bot:<id>` where it was `sender-bot:<id>`.
- **`session` is cli-core's shared token session** (`@wirecat/cli-core` 2.0.0). The saved sign-ins stay as they are,
  so nobody signs in again. What a caller of `--json` sees:
  - `session start` and `session status` no longer answer `kind` (it was always `token`).
  - `session list` rows have `state` (`saved`, `missing` or `unknown`). A profile whose entry cannot be read is
    `state: "unknown"` with `signed_in: null`, and the cause goes to stderr as a warning, in place of an `error`
    field in the row.
  - `session status` without `--check` shows `account: null` for a malformed `WCHUBSPOT_ACCOUNT`; `--check` and every
    other command still refuse it with `account.id-malformed`.

### Fixed

- **A store another process holds is `store.busy`, not a crash** (cli-core 1.3.0): `conflict` (exit 15) in place of
  SQLite's raw `database is locked`.
- The first help screen names `hubspot session list`.

## 0.8.0 — 25.11.2026

### Changed — may break callers

- **hubspot is built on cli-core 1.0.0 and cli-base 1.0.0.** After its first run the store is at version 73, and only
  tools on cli-core 1.0 open it: upgrade every WireCat CLI on this computer together. The migration keeps a rollback
  copy, and refuses to run when it cannot write one (`store migrate --no-backup` migrates anyway).
- **`sync --rescan` no longer lets a sync mark most of a kind deleted.** It only lists everything again. When the
  guard holds a pass, `sync --allow-deletions <count>` lets it mark at most that many records deleted. The flag is
  for the owner in a terminal; the MCP server does not offer it.
- **A sync no longer marks records deleted when HubSpot could not list a whole kind.** The id pass is held until a
  full list comes back.
- **An MCP call that names a refused folder answers `permission_error`**, not `validation_error`.

## 0.7.0 — 24.11.2026

### Added

- `sync --embed` indexes the copied notes, calls, meetings and tasks with a model already downloaded, and
  `search all` then finds deals and leads by what their activities mean, not only by their words (cli-core 0.743.0).
  The skill tells an agent to ask by meaning before it reads every note.

### Changed — may break callers

- **`activities create --subject person:<n>` and `organization:<n>` name the record by its ref, as `deals show` gives
  it.** A contact or company by HubSpot's id, as `people list` prints it, is now `person:crm:<id>`. Before, the same
  form meant HubSpot's id, so a ref copied from `deals show` put the note on someone else's contact.

### Fixed

- `search all` lists a name one letter off the one that matched after it (Ferrara, then Ferraro), and finds a Latin
  name typed in Cyrillic (`феррара`), each marked `match: corrected`.
- A won or lost deal's closed day is HubSpot's close date (`closedate`), not the day the copy last saw the deal
  change. A deal won months ago no longer counts as won in the month of the first sync, and `deals show` gives the
  same day as `close_date` and `closed_date`.

## 0.6.0 — 23.11.2026

### Added

- `activities create comment|task` adds a note or a task to a deal, a contact or a company, and `activities close`
  marks a task done, through cli-core's CRM activity writes. A note's and a task's text keeps its lines.

### Changed — may break callers

- **`account remove` and the check against a second sign-in are cli-core's shared CRM ones** (`@wirecat/cli-core`
  0.722.0). The reasons stay `account-remove.account-shared` and `session.duplicate`, with the same details, and a
  dry run still warns. The refusal now says `HubSpot account <id>`. `account remove` also forgets an
  `oauth:hubspot:<profile>` keyring entry, which hubspot never writes today.
- **`account remove --delete-data` refuses when hubspot cannot tell which account another profile holds**
  (`account-remove.account-unknown`, detail `profile`): a profile whose saved sign-in is unreadable and that
  `session start` never remembered. `--keep-data` still removes.
- **`session start` refuses a profile named `files` or `foreign-contacts`** (`profile.reserved`): every account
  shares those folders in the state folder.

### Fixed

- **`account remove` and `account rename` of a profile that does not exist fail the same way, with
  `profile.unknown`.** They answered with two different reasons for one failure (cli-core 0.721.0).
- `api notes-create`, `api tasks-create` and their batch creates also check `activities.create`, so denying it stops a
  note or a task on every path.
- The skill named a group `api-<object>` that does not exist; it names the four real groups and the ids a note on a
  deal takes.

## 0.5.0 — 21.11.2026

### Changed — may break callers

- **A GDPR erase of a contact is off until you allow it.** `api contacts-gdpr-delete` erases a contact and everything
  on it for good, and blocks its address from coming back. Its key `people.erase` was `ask`, and over MCP `ask` goes
  ahead without asking. Now it is `deny` by default: the call answers `permission_error` and sends nothing. Ordinary
  deletes still ask. Watch for: to erase contacts, run `hubspot <profile> config set permissions.people.erase allow`.
  See [permissions](docs/permissions.md).

### Fixed

- **A denied `api` call is refused before its body is read.** A call whose key is `deny` answered `validation_error`
  when it had no body or a wrong one, and now answers `permission_error`, on the command line and over MCP
  (cli-core 0.715.0).

## 0.4.0 — 19.11.2026

### Changed — may break callers

- **`deals.write`, `people.write` and `organizations.write` are gone.** They stopped only the `api` path, so
  `deals.write: deny` still let `deals update` through. An `api` write on deals, contacts or companies now checks the
  key of the command that does the same (`deals.update`, `people.create`), as amoCRM and b24 do, and a merge
  checks `<group>.update`. So a raw deal, contact or company write goes ahead as its command does, and deletes still
  ask. Watch for: a setting that names one of the three old keys no longer matches anything: set
  `deals.update`, `deals.create` or the group key `deals` instead.

### Fixed

- **A read denied on a CRM command is denied through `api` too.** `config set permissions.people deny` stopped
  `people list` but not `api contacts-list`, which read the same contacts. Each raw read now checks the key of the
  command that reads the same records: `people`, `organizations`, `deals`, `leads`, `activities`, `users`, `pipelines`,
  `stages` and `fields`. See [permissions](docs/permissions.md).

## 0.3.2 — 19.11.2026

## 0.3.1 — 19.11.2026

### Fixed

- **Notes, meetings and tasks read as clean text.** HTML codes such as `&#8217;` and `&mdash;` become the characters
  they stand for, and style blocks are left out, so search finds the words. Before, only six codes were decoded.
- **HubSpot's daily limit says "do not retry" on every path.** The CRM commands called it retryable while `api` did
  not, so an agent could retry for hours.
- **`session start --help` no longer says hubspot changes nothing.** Writes shipped in 0.2.0.

## 0.3.0 — 18.11.2026

### Changed — may break callers

- **The MCP Registry entry asks which profiles to serve.** It started `mcp serve --profiles all`, so a client that
  installed the server from the registry reached every account on the computer without the owner choosing. Now
  `--profiles` is a required argument with the example `personal`: the client asks for one profile, a
  comma-separated list or `all`. Why: a CLI never picks an account for the owner
  ([WC-MCP-9](https://github.com/WireCatLabs/cli-base/blob/main/docs/standards/mcp.md#wc-mcp-9--a-server-serves-the-profiles-it-is-told-with-one-connection-for-each)). Watch for: a client set up from the old entry keeps `--profiles all` until it is set up again; a
  server added by hand or with `mcp config` does not change.

### Fixed

- **`mcp serve` starts on a computer with no profile yet.** It lists its tools, and each call answers with the command
  that sets up a profile. Before, the server stopped at start, so a directory that checks servers could not list
  them. From cli-core 0.699.0.

## 0.2.0 — 17.11.2026

### Added

- **`deals create`, `update`, `move`, `close` and `delete` change deals in HubSpot, and the copy takes each answer.**
  `close` moves a deal to its pipeline's closed won or lost stage and keeps `--reason` as HubSpot's closed reason.
  `delete` archives the deal and asks first. See [usage](docs/usage.md).
- **`people create|update` and `organizations create|update` change contacts and companies.** A contact keeps one
  e-mail and two numbers, a company one number and no e-mail; a longer list is refused before anything is sent.
- **`api` offers HubSpot's writes and deletes too: 66 writes and 33 deletes of the CRM API, version 2026-03.** Each
  write checks `api.<command>` and its group's `<group>.write`, each delete its `<group>.delete`, and both ask by
  default. A write that does what a command does checks that command's key too (`deals.update`), a body that sets a
  deal's stage checks `deals.move` and `deals.close`, and one that sets an owner checks `crm.assign-others`, `deny` by
  default. `api contacts-gdpr-delete` also checks `people.erase`, to deny erasing alone. `--dry-run` names every key.
  See [settings](docs/configuration.md#permissions).
- **Write scopes are optional.** The setup and [installation](docs/installation.md#make-a-key) list
  `crm.objects.{deals,contacts,companies}.write`; without them the key only reads.

### Fixed

- **`api` sends the key with every operation.** HubSpot's object specs mark 115 operations as needing no sign-in, so
  in 0.1.0 `api deals-get`, `api contacts-list` and the other record operations went out without the key and HubSpot
  answered 401. The pipelines, properties, owners and account operations were not affected.

## 0.1.0 — 17.11.2026

### Added

- Started from `@wirecat/cli-template` 0.25.0.
- **`session start` signs a profile in with a HubSpot service key or a private app token.** The key is read hidden or
  from stdin, never as an argument, checked against the account, and kept in the keyring with the account's id. A
  second profile on the same account is refused. `WCHUBSPOT_TOKEN` works in CI beside `WCHUBSPOT_ACCOUNT`, the
  account's id. See [installation](docs/installation.md).
- **`sync` copies the account's CRM into WireCat's shared store.** Deals, contacts, companies, leads (Sales Hub
  Professional or Enterprise), owners, pipelines and properties, and the notes, calls, e-mails, meetings and tasks
  once the activities setting is on. `deals list`, `pipelines`, `changes list` and `search all` then answer offline. A
  key names no user, so every profile reads the whole copy: filter by `owner:<owner id>`, not `owner:me`.
- **`people`, `organizations` and `users` read contacts, companies and owners live from the account.**
- **`api` offers every read operation of HubSpot's CRM API, version 2026-03, from its 15 specs.** One command per
  operation, each with its own permission key. This release only reads: the API's writes are not offered, and
  `api show` on one says so.
- **A spent daily allowance ends the request at once and says when it comes back.** HubSpot shares one daily
  allowance among every app on the account. `hubspot` reports `hubspot.daily-limit` with the wait to the account's
  midnight, and stops every process on the account from asking again before then. The ten-second limit is waited
  out.
- **`WCHUBSPOT_ACCOUNT` is checked against `WCHUBSPOT_TOKEN` before anything is written.** A `sync` with an id of
  another account stops with `account.mismatch`, naming both ids, so one account's CRM is never filed under another's.
  `session status --check` with the token alone prints the id to set. See
  [troubleshooting](docs/troubleshooting.md).
