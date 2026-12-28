import { spawn } from "node:child_process";
import { isAbsolute, relative, resolve, sep } from "node:path";

const SENSITIVE_KEY = /access.?token|refresh.?token|password|client.?secret|private.?key|authorization|sfdxAuthUrl|authUrl/i;

function redactText(value) {
  return String(value)
    .replace(/(Bearer\s+)[A-Za-z0-9._~+\/-]+=*/gi, "$1[REDACTED]")
    .replace(/((?:access[_-]?token|refresh[_-]?token|client[_-]?secret|private[_-]?key|password)\s*[:=]\s*["']?)[^\s,"'}]+/gi, "$1[REDACTED]");
}

function sanitize(value, key = "") {
  if (SENSITIVE_KEY.test(key)) return "[REDACTED]";
  if (typeof value === "string") return redactText(value);
  if (Array.isArray(value)) return value.map((item) => sanitize(item));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([childKey, childValue]) => [childKey, sanitize(childValue, childKey)]));
  }
  return value;
}

function assertString(value, name) {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${name} is required.`);
  return value.trim();
}

function projectPath(value, name, root) {
  const input = assertString(value, name);
  const resolved = resolve(root, input);
  const rel = relative(root, resolved);
  if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw new RangeError(`${name} must stay inside the Salesforce project directory.`);
  }
  return resolved;
}

function safeOrg(result) {
  return {
    alias: result.alias ?? null,
    username: result.username ?? null,
    orgId: result.id ?? result.orgId ?? null,
    instanceUrl: result.instanceUrl ?? null,
    connectedStatus: result.connectedStatus ?? null,
    isDefaultOrg: result.isDefaultOrg === true,
    isDefaultDevHub: result.isDefaultDevHub === true,
  };
}

function parseJson(stdout, operation) {
  let parsed;
  try {
    parsed = JSON.parse(stdout);
  } catch {
    throw new Error(`Salesforce CLI returned invalid JSON for ${operation}.`);
  }
  if (parsed.status && parsed.status !== 0) {
    throw new Error(redactText(parsed.message || `${operation} failed.`));
  }
  return sanitize(parsed.result ?? parsed);
}

function run(command, args, { cwd, env, timeoutMs, maxOutputBytes, spawnImpl }) {
  return new Promise((resolvePromise, reject) => {
    const child = spawnImpl(command, args, {
      cwd,
      env,
      shell: false,
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (error, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (error) reject(error);
      else resolvePromise(value);
    };
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      finish(new Error(`Salesforce CLI operation timed out after ${timeoutMs}ms.`));
    }, timeoutMs);
    const append = (current, chunk) => {
      const next = current + chunk;
      if (Buffer.byteLength(next, "utf8") > maxOutputBytes) {
        child.kill("SIGTERM");
        finish(new RangeError(`Salesforce CLI output exceeded the ${maxOutputBytes}-byte limit.`));
        return current;
      }
      return next;
    };
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => { stdout = append(stdout, chunk); });
    child.stderr.on("data", (chunk) => { stderr = append(stderr, chunk); });
    child.on("error", (error) => finish(new Error(`Unable to start Salesforce CLI: ${redactText(error.message)}`)));
    child.on("close", (code) => {
      if (code !== 0) {
        const detail = redactText(stderr.trim().slice(-4000));
        finish(new Error(detail || `Salesforce CLI exited with code ${code}.`));
      } else finish(null, stdout);
    });
  });
}

export function createSalesforceCliProvider({
  executable = "sf",
  cwd = process.cwd(),
  env = process.env,
  timeoutMs = 120000,
  maxOutputBytes = 5_000_000,
  spawnImpl = spawn,
} = {}) {
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 1800000) {
    throw new RangeError("timeoutMs must be between 1000 and 1800000.");
  }
  if (!Number.isInteger(maxOutputBytes) || maxOutputBytes < 1024) {
    throw new RangeError("maxOutputBytes must be an integer of at least 1024.");
  }
  const projectRoot = resolve(cwd);
  const execute = async (args, operation) => {
    const stdout = await run(executable, [...args, "--json"], { cwd: projectRoot, env, timeoutMs, maxOutputBytes, spawnImpl });
    return parseJson(stdout, operation);
  };
  return Object.freeze({
    async listOrgs() {
      const result = await execute(["org", "list", "--all"], "org list");
      const entries = [
        ...(result.nonScratchOrgs ?? []),
        ...(result.scratchOrgs ?? []),
        ...(result.devHubs ?? []),
      ];
      return entries.map(safeOrg);
    },
    async inspectOrg({ targetOrg }) {
      const alias = assertString(targetOrg, "targetOrg");
      const result = await execute(["org", "display", "--target-org", alias], "org display");
      return safeOrg(result);
    },
    async retrieveMetadata(input) {
      const targetOrg = assertString(input.targetOrg, "targetOrg");
      const manifest = projectPath(input.manifest, "manifest", projectRoot);
      const result = await execute(["project", "retrieve", "start", "--target-org", targetOrg, "--manifest", manifest], "metadata retrieve");
      return { success: result.status === "Succeeded" || result.success === true, result };
    },
    async deployMetadata(input) {
      const targetOrg = assertString(input.targetOrg, "targetOrg");
      const selection = input.manifest
        ? ["--manifest", projectPath(input.manifest, "manifest", projectRoot)]
        : ["--source-dir", projectPath(input.sourceDir, "sourceDir", projectRoot)];
      const args = ["project", "deploy", "start", "--target-org", targetOrg, ...selection];
      if (input.checkOnly === true) args.push("--dry-run");
      const result = await execute(args, "metadata deploy");
      return { success: result.status === "Succeeded" || result.success === true, checkOnly: input.checkOnly === true, result };
    },
    async executeAnonymous({ targetOrg, apexFile }) {
      const result = await execute(["apex", "run", "--target-org", assertString(targetOrg, "targetOrg"), "--file", projectPath(apexFile, "apexFile", projectRoot)], "Apex execute");
      return { success: result.success !== false, result };
    },
    async runApexTests({ targetOrg, tests, waitMinutes }) {
      if (!Array.isArray(tests) || tests.length === 0 || tests.some((item) => typeof item !== "string" || !item.trim())) {
        throw new TypeError("tests must be a non-empty array of test class names.");
      }
      const args = ["apex", "run", "test", "--target-org", assertString(targetOrg, "targetOrg"), "--class-names", tests.join(","), "--result-format", "json"];
      if (waitMinutes !== undefined) {
        if (!Number.isInteger(waitMinutes) || waitMinutes < 1 || waitMinutes > 60) throw new RangeError("waitMinutes must be between 1 and 60.");
        args.push("--wait", String(waitMinutes));
      }
      const result = await execute(args, "Apex test");
      return { success: result.summary?.failing === 0, result };
    },
  });
}
