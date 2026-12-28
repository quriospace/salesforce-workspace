export function createSalesforceJsforceProvider({ resolveConnection, maxRecords = 2000 } = {}) {
  if (typeof resolveConnection !== "function") throw new TypeError("resolveConnection must be a function.");
  if (!Number.isInteger(maxRecords) || maxRecords < 1 || maxRecords > 10000) throw new RangeError("maxRecords must be between 1 and 10000.");
  return Object.freeze({
    async query({ targetOrg, soql } = {}) {
      if (typeof targetOrg !== "string" || !targetOrg.trim()) throw new TypeError("targetOrg is required.");
      if (typeof soql !== "string" || !soql.trim()) throw new TypeError("soql is required.");
      const connection = await resolveConnection({ targetOrg: targetOrg.trim() });
      if (!connection || typeof connection.query !== "function") throw new TypeError("Resolved JSforce connection must implement query().");
      const result = await connection.query(soql);
      const records = Array.isArray(result.records) ? result.records.slice(0, maxRecords) : [];
      return {
        totalSize: Number.isInteger(result.totalSize) ? result.totalSize : records.length,
        done: result.done === true,
        records,
      };
    },
  });
}
