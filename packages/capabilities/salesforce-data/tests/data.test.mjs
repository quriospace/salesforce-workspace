import assert from "node:assert/strict";
import test from "node:test";
import { createSalesforceDataCapability } from "../src/index.mjs";

test("data capability exposes read-only query with explicit org and bounded input", async () => {
  let call;
  const capability = createSalesforceDataCapability({
    provider: { async query(input) { call = input; return { records: [] }; } },
    maxQueryLength: 30,
  });
  await assert.rejects(capability.query({ soql: "SELECT Id FROM Account" }), /targetOrg/);
  await assert.rejects(capability.query({ targetOrg: "dev", soql: "SELECT Id FROM Account WHERE Name != null" }), /length limit/);
  await capability.query({ targetOrg: " dev ", soql: " SELECT Id FROM Account " });
  assert.deepEqual(call, { targetOrg: "dev", soql: "SELECT Id FROM Account" });
});
