import { CliError, type StoredCredential } from "@wirecat/cli-base"
import { annotate } from "@wirecat/cli-base/commands"
import {
  changeStoreSetting,
  crmAccountClaim,
  crmSettingKey,
  itemOf,
  outputFor,
  overrideSharedContract,
  refuseOffline,
  renderAnswer,
  type TokenEntry,
  type TokenSessionOptions,
  tokenSessionCommand,
} from "@wirecat/cli-core"
import { Command } from "commander"
import { configuration } from "../config.js"
import {
  contextOf,
  decodeSignIn,
  encodeSignIn,
  environmentAccount,
  hubFor,
  OWNER_VARIABLE,
  refuseAccountMismatch,
  type SignIn,
  signInOf,
  storedSignIn,
} from "../context.js"
import { chosenOwner, type OwnerChoice, ownerChoices } from "../crm/owners.js"
import { SERVICE } from "../hubspot/transport.js"
import { IDENTITY } from "../identity.js"
import { PROVIDER } from "../store.js"
import { type AccountAnswer, accountAnswer } from "../whoami.js"
import { HUBSPOT_ACCOUNT } from "./account.js"

/**
 * What a profile keeps for a checked token: the token with the account beside it, and the owner the person named as
 * themselves. `setup apply` keeps the same.
 */
export const signInFor = (token: string, who: AccountAnswer, ownerId?: string): string => {
  const { ui_domain: uiDomain, time_zone: timeZone } = who.account_info
  return encodeSignIn({ token, portalId: who.account, uiDomain, timeZone, ...(ownerId ? { ownerId } : {}) })
}

/**
 * A new owner makes the account's copy theirs: cli-core's `self` is unset, so the next sync records the new owner
 * instead of refusing them, and the scope is set to `mine` by the owner's hand, so the narrowing of a copy that held
 * the whole account is not held back as a likely mistake. `unassigned` was chosen for the previous owner and would
 * replace the new one in the scope, so it is unset too.
 */
export const adoptOwner = async (command: Command, portalId: string) => {
  const { env } = contextOf(command)
  const key = { provider: PROVIDER.name, account: portalId }
  await changeStoreSetting(IDENTITY, env, crmSettingKey(key, "self"), undefined)
  await changeStoreSetting(IDENTITY, env, crmSettingKey(key, "unassigned"), undefined)
  await changeStoreSetting(IDENTITY, env, crmSettingKey(key, "scope"), "mine")
}

/**
 * The account a profile's entry names, read with no network. `WCHUBSPOT_TOKEN` names its account in
 * `WCHUBSPOT_ACCOUNT`; a malformed one is refused by the command that needs it, not by `session list`.
 */
const accountFromEnvironment = (env: NodeJS.ProcessEnv): string | undefined => {
  try {
    return environmentAccount(env)
  } catch {
    return undefined
  }
}

const ENTRY: TokenEntry = {
  write: (token, { account }) => {
    const who = account as unknown as AccountAnswer & { owner?: OwnerChoice }
    return signInFor(token, who, who.owner?.id)
  },
  read: (saved: StoredCredential, env) => {
    if (saved.source === "environment") {
      const account = accountFromEnvironment(env)
      return { token: saved.secret, ...(account ? { account } : {}) }
    }
    const { token, portalId } = decodeSignIn(saved.secret)
    return { token, account: portalId }
  },
}

/**
 * HubSpot counts its limits per account, so `status --check` waits in the queue of the account the entry names. A
 * first sign-in has no entry yet, and on a computer whose keyring does not answer it must still land in the file.
 */
const keptAccount = (command: Command, token: string): string | undefined => {
  const kept = keptSignIn(command)
  return kept?.token === token ? kept.portalId : undefined
}

const keptSignIn = (command: Command): SignIn | undefined => {
  const { profile, tokens } = contextOf(command)
  try {
    const saved = tokens.read(profile)
    return saved && saved.source !== "environment" ? decodeSignIn(saved.secret) : undefined
  } catch {
    return undefined
  }
}

/**
 * Whose key it is. `WCHUBSPOT_TOKEN` alone is enough: `status --check` is how its owner finds the id to name. A sign-in
 * also names the person's own HubSpot owner, checked against the account's active ones before anything is kept.
 */
const verify: TokenSessionOptions["verify"] = async (command: Command, token, events) => {
  const { env, tokens, profile } = contextOf(command)
  const named = env[tokens.variable] === token ? environmentAccount(env) : undefined
  const portalId = named ?? keptAccount(command, token)
  const hub = hubFor(command, { token, ...(portalId ? { portalId } : {}) }, events)
  const who = await accountAnswer(hub)
  if (named) refuseAccountMismatch(named, who.account)
  if (command.name() === "start") {
    const owner = chosenOwner(await ownerChoices(hub), command.opts<{ owner?: string }>().owner, profile)
    return { id: who.account, account: { ...who, owner } }
  }
  const ownerId = signedInOwner(command, token)
  if (!ownerId) return { id: who.account, account: { ...who, owner: null } }
  const found = (await ownerChoices(hub)).find((one) => one.id === ownerId)
  return { id: who.account, account: { ...who, owner: found ?? { id: ownerId, name: null, email: null } } }
}

/** The owner this token's sign-in names: `WCHUBSPOT_OWNER` beside `WCHUBSPOT_TOKEN`, or the saved entry's. */
const signedInOwner = (command: Command, token: string): string | undefined => {
  try {
    const kept = storedSignIn(command)
    return kept?.token === token ? kept.ownerId : undefined
  } catch {
    return undefined
  }
}

/** The saved sign-in an owner change rewrites; `WCHUBSPOT_TOKEN` keeps its owner in `WCHUBSPOT_OWNER` instead. */
const savedSignIn = (command: Command): { signIn: SignIn; storage: "keyring" | "file" } => {
  const { profile, tokens } = contextOf(command)
  const saved = tokens.read(profile)
  if (saved?.source === "environment")
    throw new CliError(
      "configuration_error",
      `${tokens.variable} is not a saved sign-in: name its HubSpot owner in ${OWNER_VARIABLE}`,
      { reason: "owner.from-environment" },
    )
  if (!saved) tokens.need(profile)
  return { signIn: signInOf(command), storage: saved?.source === "file" ? "file" : "keyring" }
}

const updateCommand = () =>
  annotate(new Command("update"), {
    effects: { local: "write", remote: "read" },
    mcp: false,
    examples: [`${IDENTITY.command} work session update --owner 501`],
  })
    .summary("change your HubSpot owner: whose deals the copy keeps")
    .description(
      "change which HubSpot owner is you, one of the active ones users list shows: the next sync keeps that owner's " +
        "deals and leads and their contacts and companies, and marks the rest deleted here. HubSpot is not changed",
    )
    .requiredOption("--owner <user>", "the owner's id, from users list or the error that lists them")
    .action(async function (this: Command, args: { owner: string }) {
      refuseOffline(this, SERVICE)
      const { profile, tokens } = contextOf(this)
      const { signIn, storage } = savedSignIn(this)
      const choices = await contextOf(this).run((events) => ownerChoices(hubFor(this, signIn, events)))
      const owner = chosenOwner(choices, args.owner, profile)
      await adoptOwner(this, signIn.portalId)
      tokens.write(profile, encodeSignIn({ ...signIn, ownerId: owner.id }), storage)
      renderAnswer(this, outputFor(this), itemOf({ profile, account: signIn.portalId, owner, state: "saved" }))
    })

export const sessionCommand = (): Command => {
  const session = tokenSessionCommand({
    app: IDENTITY,
    service: SERVICE,
    resolveSettings: configuration.resolveSettings,
    token: "service key or private app token",
    about:
      "It is a service key (Development → Keys → Service keys) or a legacy private app's access token, and reads and " +
      "writes what its scopes allow. The profile keeps the account's id beside it",
    endNote: "Delete or rotate the key where it was made",
    verify,
    claim: crmAccountClaim(IDENTITY, HUBSPOT_ACCOUNT),
    entry: ENTRY,
  })
  let before: SignIn | undefined
  const start = session.commands.find((one) => one.name() === "start")
  if (start)
    overrideSharedContract(
      start,
      "A HubSpot key has no user: the person names their own HubSpot owner, whose deals are theirs (NEED-2966).",
      (one) =>
        annotate(one, {
          examples: [
            `${IDENTITY.command} work session start --owner 501`,
            `${IDENTITY.command} work session start --owner 501 --credential-storage file`,
          ],
        })
          .option("--owner <user>", "your HubSpot owner, whose deals are yours: the error without it lists them")
          .hook("preAction", (command) => {
            before = keptSignIn(command)
          })
          .hook("postAction", async (command) => {
            const kept = storedSignIn(command)
            const same = before?.portalId === kept?.portalId && before?.ownerId === kept?.ownerId
            if (kept?.ownerId && !same) await adoptOwner(command, kept.portalId)
          }),
    )
  session.addCommand(updateCommand())
  return session
}
