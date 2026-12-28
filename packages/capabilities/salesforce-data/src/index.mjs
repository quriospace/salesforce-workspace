export function createSalesforceDataCapability({ provider, maxQueryLength = 20000 }) {
  if (!provider || typeof provider.query !== "function") throw new TypeError("Salesforce data provider must implement query().");
  return Object.freeze({
    async query({ targetOrg, soql } = {}) {
      if (typeof targetOrg !== "string" || !targetOrg.trim()) throw new TypeError("targetOrg is required.");
      if (typeof soql !== "string" || !soql.trim()) throw new TypeError("soql is required.");
      if (soql.length > maxQueryLength) throw new RangeError("SOQL query exceeds the configured length limit.");
      return provider.query({ targetOrg: targetOrg.trim(), soql: soql.trim() });
    },
  });
}
