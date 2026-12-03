import { CliError } from "@wirecat/cli-base"
import { type CrmUser, crmValues } from "@wirecat/cli-core"
import type { HubSpotTransport } from "../hubspot/transport.js"
import { IDENTITY } from "../identity.js"
import { nextOf, resultsOf, scoped, toUser } from "./records.js"

const { id } = crmValues

const PAGE = 100
export const OWNERS_SCOPE = "crm.objects.owners.read"

/** One owner the person signing in may name as themselves: HubSpot's owner `id`, what `hubspot_owner_id` holds. */
export interface OwnerChoice {
  id: string
  name: string | null
  email: string | null
}

/** One kind of owner, active or deactivated: `archived=true` lists only the deactivated ones (owners guide). */
export const listOwners = async (hub: HubSpotTransport, archived: boolean): Promise<CrmUser[]> => {
  const users: CrmUser[] = []
  let after: string | null = null
  do {
    const body: unknown = await hub.get("/crm/owners/2026-03", { limit: PAGE, archived, ...(after ? { after } : {}) })
    for (const raw of resultsOf(body)) {
      const user = toUser(raw)
      if (user) users.push(user)
    }
    after = nextOf(body)
  } while (after)
  return users
}

/** The active owners, the only ones a person signing in can be. */
export const ownerChoices = async (hub: HubSpotTransport): Promise<OwnerChoice[]> => {
  try {
    const owners = await listOwners(hub, false)
    return owners.map(({ externalId, name, email }) => ({ id: externalId, name, email: email ?? null }))
  } catch (error) {
    throw scoped(error, OWNERS_SCOPE)
  }
}

const described = (one: OwnerChoice) => {
  const about = [one.name, one.email].filter((part, at, all) => part && all.indexOf(part) === at).join(", ")
  return about ? `${one.id} (${about})` : one.id
}

/**
 * The owner the person named, checked against the account's active owners. A key belongs to the account, so nothing
 * tells whose deals are the person's own: they must say it, and no owner is ever taken for them (NEED-2966).
 */
export const chosenOwner = (choices: readonly OwnerChoice[], named: string | undefined, profile: string) => {
  const wanted = named?.trim()
  const found = wanted ? choices.find((one) => one.id === wanted) : undefined
  if (found) return found
  const listed = choices.length
    ? `: ${choices.map(described).join("; ")}`
    : "; the account has no active owner, so add yourself as a user in HubSpot first"
  const how = `${IDENTITY.command} ${profile} session update --owner <id>`
  throw new CliError(
    "validation_error",
    wanted
      ? `${wanted} is not an active owner of this HubSpot account; name yours with --owner or \`${how}\`${listed}`
      : `name your HubSpot owner, whose deals are yours, with --owner or \`${how}\`${listed}`,
    {
      reason: wanted ? "hubspot.owner-unknown" : "hubspot.owner-missing",
      param: "owner",
      choices: choices.map((one) => ({ ...one })),
    },
  )
}

/** The owner id a profile keeps, as cli-core stores CRM user ids: digits only. */
export const ownerIdOf = (value: unknown): string | undefined => {
  const found = id(value)
  return found && /^\d{1,20}$/.test(found) ? found : undefined
}
