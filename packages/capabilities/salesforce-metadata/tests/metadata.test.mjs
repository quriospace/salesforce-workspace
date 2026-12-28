import assert from "node:assert/strict";
import test from "node:test";
import { createSalesforceMetadataCapability } from "../src/index.mjs";

test("metadata capability requires explicit org and selection", async () => {
  const calls = [];
  const capability = createSalesforceMetadataCapability({
    provider: {
      async retrieveMetadata(input) { calls.push(["retrieve", input]); return { success: true }; },
      async deployMetadata(input) { calls.push(["deploy", input]); return { validated: input.checkOnly }; },
    },
  });
  await assert.rejects(capability.retrieve({ manifest: "manifest/package.xml" }), /targetOrg is required/);
  await assert.rejects(capability.retrieve({ targetOrg: "dev" }), /manifest or metadata/);
  assert.deepEqual(await capability.retrieve({ targetOrg: " dev ", manifest: "manifest/package.xml" }), { success: true });
  assert.deepEqual(await capability.deploy({ targetOrg: "prod", manifest: "manifest/package.xml", checkOnly: true }), { validated: true });
  assert.equal(calls[0][1].targetOrg, "dev");
  assert.equal(calls[1][1].checkOnly, true);
});
