### Fixed

- **The clients of your own deals are your contacts, not strangers.** `sync` links the HubSpot owner you named at
  sign-in to you in WireCat (cli-core 3.20.10). An owner already joined to someone under another name is only
  proposed. `config set crm.hubspot:<account>.owner-link off` turns it off
  (docs/usage.md, "The first sync").
- **cli-core 3.20.10** (from 3.20.4): contacts never list the owner as a contact of their own, and the shared store
  moves to version 92, so every other WireCat CLI that opens it needs a version that speaks it (`<cli> upgrade`).
