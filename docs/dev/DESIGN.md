# hubspot — design

Written by `npx @wirecat/cli-template new`. The agent reads it first, asks the further questions the reference CLI
does not answer, and starts building only after the owner has read it.

## Answers

- **Category:** CRM (sales: deals, contacts, companies)
- **Content languages:** en, es, ru
- **Sign-in:** an API token or key
- **The API:** official API documentation only
- **API description:** OpenAPI 3.0 or 3.1
- **How people filter:** by time, by person, by status or label, by words in the text
- **Never in the store, a log or the output:** tokens and passwords
- **Untrusted input:** deals, contacts and comments others entered, names and titles set by others, links

## Reference CLI

Learn from [bitrix24-cli](https://github.com/WireCatLabs/bitrix24-cli).

## Content languages

Languages: en, es, ru.

## Further answers

Decided 2026-11-17 with the plan in cli-private `plans/2026-11-16-cli-factory/hubspot-plan.md`.

- **Same shape as amo-cli and bitrix24-cli.** `session`, `account`, the shared CRM commands from cli-core's
  `addCrmCommands` only, `api` from the spec, `schedule`, `setup`. No command of hubspot's own repeats one of them.
- **Read only in the first release, `api` included (NEED-1 → A, 2026-11-17).** Replaced in 0.2.0, below.
- **Writes (0.2.0, 2026-11-17).** `addCrmCommands` gets `HUBSPOT_WRITES`: create, update, move, close and delete of
  deals, create and update of contacts and companies (`src/crm/writer.ts`). Leads are left to `api`: no account it was
  checked on has Sales Hub Professional. `api` offers every operation but the credential ones. A write checks
  `api.<command>`, `<group>.write` (`ask`) and the CRM command it does the same as (`deals.update`, `allow`); a body
  that sets `properties.dealstage` or `pipeline` checks `deals.move`, a stage `deals.close` too, and one that sets
  `hubspot_owner_id` checks `crm.assign-others` (`deny`: the body is not checked against the named owner). A delete
  checks `<group>.delete` (`ask`); `api contacts-gdpr-delete` also checks `people.erase` (`ask`; a `deny` default fails
  its `--dry-run`), and a pipeline replace counts as a delete. Search and `batch/read` POSTs are reads. cli-core has no
  CRM write for notes or tasks, so they go through `api notes-create` and `tasks-create`.
- **Sign-in:** a service key or a legacy private app token, hidden or on stdin, checked with
  `GET /account-info/2026-03/details` (never `/oauth/v1/access-tokens/{token}`, which puts the token in the address).
  The keyring entry keeps the token with `portalId` and `uiDomain`. OAuth is a later slice.
- **The account is the portal id.** The store's account key is `{ provider: "hubspot", account: "<portalId>" }`. A
  second profile signing in to the same portal is refused (`session.duplicate`), so one copy is never synced twice.
- **The person names their HubSpot owner (NEED-2966 → A, 2026-12-03).** A key belongs to the account and names no user,
  so `session start --owner <id>` names which active owner is the person, checked against `GET /crm/owners`; without it
  nothing is kept and the error lists the choices (`hubspot.owner-missing`, `details.choices`). Never a default, never
  the first. The id is kept in the sign-in beside the token (`WCHUBSPOT_OWNER` beside `WCHUBSPOT_TOKEN`); `session
  status --check` shows it, `users list` lists the owners, and `session update --owner <id>` changes it, which also
  unsets cli-core's `crm.hubspot:<portal>.self` and `unassigned` (chosen for the previous owner, it would replace the
  new one) and sets the scope to `mine`, so the next sync narrows the copy to the new owner. A sync checks the owner is
  still active (`hubspot.owner-unknown`), `WCHUBSPOT_OWNER` included. The source's `self()` is that owner, as b24's and
  amo's are their sign-in's user: a sync keeps its deals and leads and the ones nobody holds (cli-core's rule), and the
  source keeps only the contacts and companies the owner holds or those deals and leads name. A change round also reads
  by id (`batch/read`) the unchanged contacts and companies that the owner's deals and leads changed since the last
  round name, such as a deal reassigned to them. A contact or company cursor, and each page of a half-read list, names
  the owners it was read for: cli-core re-reads only deals and leads in full when the scope changes, so a round under
  other owners resets and reads the new owner's contacts and companies whole. A sync refuses `scope all`
  (`hubspot.scope-all-refused`), as b24 and amo do. `setup apply` cannot list the owners before it has the key: it keeps
  the key without one (or the one named before for the same account), and Desktop asks right after; a sync refuses until
  one is named. `isAdmin` is true: the key reads the whole account whoever named themselves, so the copy is read whole
  offline and no daily limit on other contacts applies. For the same reason `unassigned` may name any owner, as an
  admin's may in b24: the key already reads them all. Known gap: a contact that leaves the owner's deals in a change
  round stays in the copy until a narrowing or `sync --rescan` removes it.
- **`WCHUBSPOT_TOKEN`** needs `WCHUBSPOT_ACCOUNT`, the portal id, as amo's `AMO_TOKEN` needs `AMO_HOST`
  (`account.id-missing` without it). A CRM command that reaches HubSpot (its effects say `remote`) asks once whose
  token it is, on a transport of its own, refuses a mismatch (`account.mismatch`) before the store opens, and keeps
  the answer's time zone for the daily limit. A command that stays on this computer asks nothing and takes the
  account the store saved for the profile after a checked run (`account.unchecked` when none or another).
  `session status --check` works with the token alone, to find the id. `api` and the CRM commands share the
  account's pace file; `api` has no time zone with the token, so its spent daily limit names the earliest UTC time it
  can be back.
- **No `hs` alias** in the store's provider registry: `hs` is HubSpot's own CLI.
- **Leads** are mounted; an account without Sales Hub Professional answers 403 for them, which the source reports.
- **Tickets** only through `api` (owner's decision 4 in the research).

## Open questions for the owner
