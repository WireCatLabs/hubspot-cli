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
