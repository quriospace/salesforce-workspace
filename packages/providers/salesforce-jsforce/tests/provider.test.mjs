import assert from "node:assert/strict";
import test from "node:test";
import { createSalesforceJsforceProvider } from "../src/index.mjs";

test("JSforce provider resolves connection explicitly and bounds returned records", async () => {
  let resolved;
  const provider = createSalesforceJsforceProvider({
    maxRecords: 1,
    async resolveConnection(input) {
      resolved = input;
      return { async query() { return { totalSize: 2, done: false, records: [{ Id: "1" }, { Id: "2" }] }; } };
    },
  });
  assert.deepEqual(await provider.query({ targetOrg: " dev ", soql: "SELECT Id FROM Account" }), {
    totalSize: 2, done: false, records: [{ Id: "1" }],
  });
  assert.deepEqual(resolved, { targetOrg: "dev" });
});

test("JSforce provider requires explicit target and connection resolver", async () => {
  assert.throws(() => createSalesforceJsforceProvider(), /resolveConnection/);
  const provider = createSalesforceJsforceProvider({ resolveConnection: async () => ({ query: async () => ({ records: [] }) }) });
  await assert.rejects(provider.query({ soql: "SELECT Id FROM Account" }), /targetOrg/);
});
