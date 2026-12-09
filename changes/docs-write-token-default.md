### Fixed

- **The sign-in asks for a key with read and write scopes.** `hubspot` reads and writes by default, but the README,
  the install page, the skill and the sign-in steps in WireCat Desktop said to give the key read scopes only, so an
  agent could not change a deal even where you allowed it. The scope list now has
  `crm.objects.contacts.write`, `crm.objects.companies.write` and `crm.objects.deals.write`. To keep `hubspot` read
  only, run `hubspot config set writes off`, or leave the three write scopes out of the key.
