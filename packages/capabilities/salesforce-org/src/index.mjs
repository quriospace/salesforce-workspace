function requireProvider(provider) {
  if (!provider || typeof provider.listOrgs !== "function" || typeof provider.inspectOrg !== "function") {
    throw new TypeError("Salesforce org provider must implement listOrgs() and inspectOrg().");
  }
}

export function createSalesforceOrgCapability({ provider }) {
  requireProvider(provider);
  return Object.freeze({
    async list() {
      const orgs = await provider.listOrgs();
      if (!Array.isArray(orgs)) throw new TypeError("Salesforce provider listOrgs() must return an array.");
      return orgs;
    },
    async inspect({ targetOrg } = {}) {
      if (typeof targetOrg !== "string" || !targetOrg.trim()) {
        throw new TypeError("targetOrg is required.");
      }
      return provider.inspectOrg({ targetOrg: targetOrg.trim() });
    },
  });
}
