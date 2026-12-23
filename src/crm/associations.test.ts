import { CliError } from "@wirecat/cli-base"
import { expect, it } from "vitest"
import { hubspotTransport } from "../hubspot/transport.js"
import { FAKE_TOKEN, fakeHubspot } from "../testing/fake-hubspot.js"
import { associationsOf } from "./associations.js"
import { hubspotCrmSource } from "./source.js"

const answering = (errors: Record<string, unknown>[]) => async () => ({
  status: "COMPLETE",
  numErrors: errors.length,
  errors,
  results: [{ from: { id: "1" }, to: [{ toObjectId: 7, associationTypes: [] }] }],
})

it("reads every page of one object's associations", async () => {
  const hub = fakeHubspot({ associationsPage: 2 })
  const deal = hub.put("deals", { dealname: "Example" })
  const people = ["A", "B", "C", "D", "E"].map((firstname) => hub.put("contacts", { firstname }))
  for (const one of people) hub.link("deals", deal, "contacts", one)
  const transport = hubspotTransport({ token: FAKE_TOKEN, fetch: hub.fetch, sleep: async () => {} })
  const found = await associationsOf(transport.post, "deals", "contacts", [deal])
  expect(found.get(deal)?.map((one) => one.id)).toEqual(people)
})

it("fails the read when the batch could not answer for one object, but not for one with no associations", async () => {
  const failed = { status: "error", category: "INTERNAL_ERROR", message: "x", context: { fromObjectId: ["2"] } }
  await expect(associationsOf(answering([failed]), "deals", "contacts", ["1", "2"])).rejects.toMatchObject({
    code: "provider_unavailable",
    details: { reason: "hubspot.batch-incomplete", retryable: true },
  })
  const none = { ...failed, category: "OBJECT_NOT_FOUND", subCategory: "crm.associations.NO_ASSOCIATIONS_FOUND" }
  expect([...(await associationsOf(answering([none]), "deals", "contacts", ["1", "2"])).keys()]).toEqual(["1"])
})

it("leads refused on a later page fail the id pass, which would else end with half the ids", async () => {
  const hub = {
    get: async (_path: string, query: { after?: string }) => {
      if (query.after) throw new CliError("permission_error", "refused")
      return { results: [{ id: "1" }], paging: { next: { after: "1" } } }
    },
  }
  const source = hubspotCrmSource(() => hub as never)
  expect(await source.ids?.("lead")).toMatchObject({ items: ["1"], hasMore: true, nextCursor: "1" })
  await expect(source.ids?.("lead", "1")).rejects.toMatchObject({ code: "permission_error" })
})
