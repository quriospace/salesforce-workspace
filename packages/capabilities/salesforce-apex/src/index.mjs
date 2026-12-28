export function createSalesforceApexCapability({ provider }) {
  if (!provider || typeof provider.executeAnonymous !== "function" || typeof provider.runApexTests !== "function") {
    throw new TypeError("Salesforce Apex provider must implement executeAnonymous() and runApexTests().");
  }
  return Object.freeze({
    async execute({ targetOrg, apexFile } = {}) {
      if (typeof targetOrg !== "string" || !targetOrg.trim()) throw new TypeError("targetOrg is required.");
      if (typeof apexFile !== "string" || !apexFile.trim()) throw new TypeError("apexFile is required.");
      return provider.executeAnonymous({ targetOrg: targetOrg.trim(), apexFile });
    },
    async test({ targetOrg, tests, waitMinutes } = {}) {
      if (typeof targetOrg !== "string" || !targetOrg.trim()) throw new TypeError("targetOrg is required.");
      if (!Array.isArray(tests) || tests.length === 0) throw new TypeError("At least one Apex test selection is required.");
      return provider.runApexTests({ targetOrg: targetOrg.trim(), tests, waitMinutes });
    },
  });
}
