import assert from "node:assert/strict";
import test from "node:test";
import { createSalesforceApexCapability } from "../src/index.mjs";

test("Apex capability requires explicit target and test selection", async () => {
  const calls = [];
  const capability = createSalesforceApexCapability({
    provider: {
      async executeAnonymous(input) { calls.push(input); return { success: true }; },
      async runApexTests(input) { calls.push(input); return { passed: true }; },
    },
  });
  await assert.rejects(capability.execute({ apexFile: "scripts/run.apex" }), /targetOrg is required/);
  await assert.rejects(capability.test({ targetOrg: "dev", tests: [] }), /At least one/);
  await capability.execute({ targetOrg: " dev ", apexFile: "scripts/run.apex" });
  await capability.test({ targetOrg: "dev", tests: ["AccountServiceTest"] });
  assert.equal(calls[0].targetOrg, "dev");
  assert.deepEqual(calls[1].tests, ["AccountServiceTest"]);
});
