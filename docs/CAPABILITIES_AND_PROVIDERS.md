# Capabilities and providers

## Contract conventions

Capabilities are provider-neutral application/developer services. They use Creator Workspace's `creatorWorkspaceCapability` package metadata contract and export their public API from `src/index.mjs`.

Operational Salesforce adapters use this workspace's `salesforceWorkspaceProvider` metadata contract:

```json
{
  "salesforceWorkspaceProvider": {
    "contractVersion": 1,
    "id": "salesforce-cli",
    "provides": [
      "salesforce.org.list",
      "salesforce.org.inspect",
      "salesforce.metadata.retrieve",
      "salesforce.metadata.deploy",
      "salesforce.apex.execute",
      "salesforce.apex.test"
    ]
  }
}
```

This metadata is domain-specific. It is not the Creator Workspace runtime `creatorWorkspaceProvider` contract. The provider contract and its validation remain owned by this workspace until a generic CW contract is justified.

Capabilities depend on injected provider methods, not concrete packages. Providers must implement every operation they advertise. A capability must fail clearly when a required provider method is absent.

## Initial capability boundaries

| Package | Responsibility | Initial operations |
| --- | --- | --- |
| `@salesforce-workspace/capability-salesforce-org` | Org discovery and inspection | list, inspect, connection status |
| `@salesforce-workspace/capability-salesforce-metadata` | Metadata lifecycle | discover, retrieve, compare, deploy/validate |
| `@salesforce-workspace/capability-salesforce-apex` | Apex development and verification | execute anonymous Apex, run tests, retrieve logs |
| `@salesforce-workspace/capability-salesforce-data` | Data access | SOQL/SOSL query, record read/write with explicit policy |

Capabilities should expose stable input/output shapes and normalized diagnostics. They must not shell out, read environment variables, resolve credentials, or import vendor SDKs.

## Provider boundaries

### Salesforce CLI provider

Package: `@salesforce-workspace/provider-salesforce-cli`

Owns `sf` command construction and execution for org lifecycle, metadata operations, Apex operations, test execution and CLI-native diagnostics.

Requirements:
- Invoke the CLI using argument arrays, never shell interpolation.
- Validate operation arguments and paths before execution.
- Set bounded timeouts and capture stdout/stderr without echoing secrets.
- Prefer JSON output and normalize it to stable result objects.
- Never return raw `sf org display --json` output: it can contain access tokens and other authentication material.
- Expose only allowlisted org fields (alias, username, org ID, instance URL, status, expiration where available).
- Do not install or update Salesforce CLI during an operation.

### JSforce provider

Package: `@salesforce-workspace/provider-salesforce-jsforce`

Owns programmatic Salesforce API operations that are better expressed as JSforce calls: SOQL/SOSL, REST, Tooling API and record operations.

Requirements:
- Use a supported JSforce version through an explicit dependency/peer-dependency policy.
- Accept an authenticated connection/session through an explicit resolver; never write credentials to disk.
- Keep query and API methods separate from deployment orchestration.
- Apply pagination and query safety limits.
- Do not make arbitrary DML available through a read-only query command.
- Normalize API errors and strip session/auth fields from outputs.

### sf-augment integration

`sf-augment` already contains useful generic modules for CLI execution, JWT login, metadata retrieve/deploy, Apex tests/logs and browser diagnostics. It remains a separately maintained package.

The integration should be a thin adapter from Salesforce Workspace provider/capability contracts to the canonical `sf-augment` public API. Do not copy modules or maintain a second generated catalog. Pin a release or immutable commit. Before integration, resolve its canonical repository identity and complete the bootstrap/package-export contract currently under review in [sf-augment PR #2](https://github.com/qs-sumit/sf-augment/pull/2).

## Operation safety classes

| Class | Examples | Default policy |
| --- | --- | --- |
| Read-only | org list/inspect, metadata discovery, SOQL query, logs | Allowed for authenticated configured org |
| Reversible change | retrieve to workspace, deploy validation, Apex test | Explicit target org and output path |
| Mutating | metadata deploy, record create/update, Apex execute | Explicit target org; Development by default |
| Destructive/high impact | metadata delete, bulk DML, production deploy, permission changes | Separate command, explicit confirmation and protected approval |

Capabilities report intent and effects. The command/Actions layer enforces authorization and approval. A capability must not treat a caller-provided boolean as proof of GitHub approval.
