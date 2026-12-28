import assert from "node:assert/strict";
import test from "node:test";
import { createSalesforceOrgCapability } from "../src/index.mjs";

test("org capability delegates list and inspect through the provider contract", async () => {
  const calls = [];
  const capability = createSalesforceOrgCapability({
    provider: {
      async listOrgs() { calls.push("list"); return [{ alias: "dev" }]; },
      async inspectOrg(input) { calls.push(input); return { alias: input.targetOrg }; },
    },
  });
  assert.deepEqual(await capability.list(), [{ alias: "dev" }]);
  assert.deepEqual(await capability.inspect({ targetOrg: " dev " }), { alias: "dev" });
  assert.deepEqual(calls, ["list", { targetOrg: "dev" }]);
});

test("org capability rejects missing provider methods and missing target org", async () => {
  assert.throws(() => createSalesforceOrgCapability({ provider: {} }), /must implement/);
  const capability = createSalesforceOrgCapability({
    provider: { listOrgs: async () => [], inspectOrg: async () => ({}) },
  });
  await assert.rejects(capability.inspect({}), /targetOrg is required/);
});
