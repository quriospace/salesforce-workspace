function requireProvider(provider) {
  if (!provider || typeof provider.retrieveMetadata !== "function" || typeof provider.deployMetadata !== "function") {
    throw new TypeError("Salesforce metadata provider must implement retrieveMetadata() and deployMetadata().");
  }
}

function requireTarget(input) {
  if (typeof input?.targetOrg !== "string" || !input.targetOrg.trim()) throw new TypeError("targetOrg is required.");
}

export function createSalesforceMetadataCapability({ provider }) {
  requireProvider(provider);
  return Object.freeze({
    async retrieve(input = {}) {
      requireTarget(input);
      if (!input.manifest && !input.metadata) throw new TypeError("manifest or metadata selection is required.");
      return provider.retrieveMetadata({ ...input, targetOrg: input.targetOrg.trim() });
    },
    async deploy(input = {}) {
      requireTarget(input);
      if (!input.manifest && !input.sourceDir) throw new TypeError("manifest or sourceDir is required.");
      return provider.deployMetadata({
        ...input,
        targetOrg: input.targetOrg.trim(),
        checkOnly: input.checkOnly === true,
      });
    },
  });
}
