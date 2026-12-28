import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const root = new URL("../", import.meta.url);
const manifest = JSON.parse(await readFile(new URL("package.json", root), "utf8"));
const categories = ["capabilities", "providers", "integrations"];
const failures = [];

if (manifest.creatorWorkspace?.contractVersion !== 1) {
  failures.push("Root creatorWorkspace contractVersion must be 1.");
}
if (!manifest.creatorWorkspace.workspaces?.some((workspace) => workspace.repository === "quriospace/creator-workspace")) {
  failures.push("Creator Workspace must be registered as a workspace dependency.");
}
for (const category of categories) {
  const directory = new URL(`packages/${category}/`, root);
  let entries = [];
  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    continue;
  }
  for (const entry of entries.filter((item) => item.isDirectory())) {
    const packageRoot = join(directory.pathname, entry.name);
    try {
      const pkg = JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8"));
      if (!pkg.name || !pkg.exports?.["."] || !pkg.scripts?.test) failures.push(`${category}/${entry.name}: missing name, root export or test script.`);
      if (!pkg.creatorWorkspaceValidation?.groups?.must?.length) failures.push(`${category}/${entry.name}: missing non-empty creatorWorkspaceValidation.groups.must.`);
      if (category === "capabilities" && !pkg.creatorWorkspaceCapability) failures.push(`${category}/${entry.name}: missing creatorWorkspaceCapability metadata.`);
      if (category === "providers" && !pkg.salesforceWorkspaceProvider) failures.push(`${category}/${entry.name}: missing salesforceWorkspaceProvider metadata.`);
    } catch (error) {
      failures.push(`${category}/${entry.name}: ${error.message}`);
    }
  }
}
if (failures.length) {
  process.stderr.write(failures.map((failure) => `- ${failure}`).join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write("Salesforce Workspace structure and package metadata are valid.\n");
}
