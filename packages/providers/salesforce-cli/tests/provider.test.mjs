import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { PassThrough } from "node:stream";
import test from "node:test";
import { createSalesforceCliProvider } from "../src/index.mjs";

function fakeSpawn(stdout) {
  return (_command, args, options) => {
    assert.equal(options.shell, false);
    assert.ok(args.includes("--json"));
    const child = new EventEmitter();
    child.stdout = new PassThrough();
    child.stderr = new PassThrough();
    child.kill = () => {};
    queueMicrotask(() => {
      child.stdout.write(JSON.stringify(stdout));
      child.stdout.end();
      child.emit("close", 0);
    });
    return child;
  };
}

test("org list returns only allowlisted fields", async () => {
  const provider = createSalesforceCliProvider({
    spawnImpl: fakeSpawn({ status: 0, result: { nonScratchOrgs: [{ alias: "dev", username: "user@example.com", id: "00D", instanceUrl: "https://example.my.salesforce.com", accessToken: "DO_NOT_EXPOSE" }] } }),
  });
  const result = await provider.listOrgs();
  assert.deepEqual(result, [{ alias: "dev", username: "user@example.com", orgId: "00D", instanceUrl: "https://example.my.salesforce.com", connectedStatus: null, isDefaultOrg: false, isDefaultDevHub: false }]);
  assert.equal(JSON.stringify(result).includes("DO_NOT_EXPOSE"), false);
});

test("org inspect never returns access token fields", async () => {
  const provider = createSalesforceCliProvider({
    spawnImpl: fakeSpawn({ status: 0, result: { alias: "dev", username: "user@example.com", id: "00D", instanceUrl: "https://example.my.salesforce.com", accessToken: "SECRET", refreshToken: "SECRET2" } }),
  });
  const result = await provider.inspectOrg({ targetOrg: "dev" });
  assert.equal(result.alias, "dev");
  assert.equal(JSON.stringify(result).includes("SECRET"), false);
});

test("org inspection requires explicit target alias", async () => {
  const provider = createSalesforceCliProvider({ spawnImpl: fakeSpawn({ status: 0, result: {} }) });
  await assert.rejects(provider.inspectOrg({}), /targetOrg is required/);
});

test("metadata and Apex file arguments cannot escape the project directory", async () => {
  const provider = createSalesforceCliProvider({ spawnImpl: fakeSpawn({ status: 0, result: {} }) });
  await assert.rejects(provider.retrieveMetadata({ targetOrg: "dev", manifest: "../secrets/package.xml" }), /inside the Salesforce project directory/);
  await assert.rejects(provider.executeAnonymous({ targetOrg: "dev", apexFile: "../outside.apex" }), /inside the Salesforce project directory/);
});
