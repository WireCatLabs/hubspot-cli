### Fixed

- **The skill sends every read of the synced CRM to `wcat` first.** An agent picks one skill by its description, and
  the old one claimed every HubSpot question for `hubspot`. The description now keeps `hubspot` for syncing, changing
  records and setup, and sends "how does a deal stand, what is open, who is this client, what was said" to
  `wcat search all`, `wcat deals list` and `wcat deals context`. `hubspot`'s own search and reads stay the fallback
  without wcat.
