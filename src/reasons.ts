import { defineReasons } from "@wirecat/cli-base/standards"
import { CORE_REASONS } from "@wirecat/cli-core"

/** cli-core's registry refuses a reason listed twice, and core adds reasons of its own over time; its entry wins. */
const CORE = new Set(CORE_REASONS.map((one) => one.reason))

/** hubspot's own reasons; the shared ones (`offline.refused`, `session.missing`) are cli-core's. */
const OWN: [reason: string, code: string, message: string][] = [
  ["account.id-missing", "configuration_error", "WCHUBSPOT_TOKEN needs WCHUBSPOT_ACCOUNT, the HubSpot account's id"],
  ["account.id-malformed", "configuration_error", "WCHUBSPOT_ACCOUNT must be the HubSpot account's id, digits only"],
  [
    "account.unchecked",
    "configuration_error",
    "a WCHUBSPOT_TOKEN profile uses the local copy only after an online run checked it",
  ],
  ["account.mismatch", "configuration_error", "WCHUBSPOT_ACCOUNT names another account than the token's own"],
  ["session.expired", "authentication_error", "HubSpot refused the key: it was revoked, expired or mistyped"],
  ["hubspot.scope-missing", "permission_error", "the HubSpot key lacks a scope this command needs"],
  ["hubspot.access-denied", "permission_error", "the HubSpot key may not read this"],
  ["hubspot.batch-incomplete", "provider_unavailable", "HubSpot answered only a part of a batch of links"],
  ["hubspot.daily-limit", "rate_limited", "the HubSpot account spent its daily API allowance, shared by all its apps"],
  ["hubspot.rate-limit", "rate_limited", "HubSpot asked to slow down for a few seconds"],
  ["hubspot.too-many-filters", "validation_error", "a HubSpot search takes at most 6 conditions together"],
  ["hubspot.search-cap", "validation_error", "a HubSpot search reaches only its first 10,000 results"],
  ["hubspot.owner-missing", "validation_error", "name your own HubSpot owner: a key has no user of its own"],
  ["hubspot.owner-unknown", "validation_error", "the id named is not an active owner of the HubSpot account"],
  ["owner.id-malformed", "configuration_error", "WCHUBSPOT_OWNER must be a HubSpot owner's id, digits only"],
  [
    "owner.from-environment",
    "configuration_error",
    "a WCHUBSPOT_TOKEN run takes its HubSpot owner from WCHUBSPOT_OWNER, not session update",
  ],
  ["hubspot.scope-all-refused", "configuration_error", "hubspot never copies the whole CRM: set the scope to mine"],
]

export const REASONS = defineReasons(
  OWN.filter(([reason]) => !CORE.has(reason)).map(([reason, code, message]) => ({
    reason,
    code,
    message,
    details: [],
  })),
)

/** Detail keys hubspot's errors carry beyond cli-core's own. */
export const DETAILS = ["account", "profile", "profiles", "status", "scope", "choices"]
