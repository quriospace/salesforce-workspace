# Commands and operations

## Command design

The existing `cw` CLI remains the platform command interface. Salesforce Workspace adds Salesforce-specific npm script entry points and reusable package APIs; it does not introduce a competing CLI parser.

Use two command families:

- `npm run cw -- ...` for Creator Workspace commands (workspace preparation, package validation, generic app lifecycle).
- `npm run sf:<operation>` for Salesforce domain operations implemented by this workspace.

The initial command catalog is a design target; commands are added only when the corresponding capability/provider implementation and tests exist.

| Command | Capability | Provider preference | Safety |
| --- | --- | --- | --- |
| `sf:org:list` | Org management | sf CLI | Read-only |
| `sf:org:inspect` | Org management | sf CLI | Read-only |
| `sf:metadata:discover` | Metadata | sf CLI | Read-only |
| `sf:metadata:retrieve` | Metadata | sf CLI | Local write |
| `sf:metadata:diff` | Metadata | sf CLI + local Git | Read-only |
| `sf:metadata:validate` | Deployment | sf CLI | Remote validation |
| `sf:metadata:deploy` | Deployment | sf CLI | Mutating |
| `sf:apex:run` | Apex | sf CLI | Mutating |
| `sf:apex:test` | Apex | sf CLI | Verification |
| `sf:data:query` | Data | JSforce | Read-only |
| `sf:data:inspect` | Data | JSforce | Read-only |
| `sf:diagnostics:logs` | Diagnostics | sf CLI / JSforce | Read-only |

Do not add script aliases that point to nonexistent commands. The package implementation and command registry must be updated together.

## Local execution

Developers authenticate using the Salesforce CLI's supported interactive or JWT login flow. Org aliases are the stable project-facing selectors. Local secrets are stored by the CLI or supplied through an untracked environment file; they are not committed to the repository.

Typical workflow (after implementation of the matching command):
```sh
npm ci
npm run cw -- workspaces prepare
npm run cw -- validate packages --group must
npm run sf:org:list
npm run sf:org:inspect -- --target-org development
npm run sf:metadata:retrieve -- --target-org development --manifest manifest/package.xml
npm run sf:apex:test -- --target-org development
```

## GitHub Actions execution

The Salesforce operation workflow is a Salesforce Workspace adapter, not a new platform runner. It must:

1. Run only from a trusted workflow revision (manual dispatch from the protected default branch for privileged operations).
2. Select a named GitHub Environment (Development, UAT or Production).
3. Use environment-scoped secrets and vars; never accept raw credentials as workflow inputs.
4. Authenticate using JWT-based Salesforce CLI auth or an approved connected-app flow.
5. Install dependencies before exposing credentials.
6. Execute a fixed, validated operation/argument contract without shell interpolation.
7. Restrict Production mutations to protected Environment reviewers and explicit operation selection.
8. Publish sanitized structured results and evidence; never upload auth files, tokens or raw org display output.

The generic Creator Workspace reusable workflow remains the route for `cw` commands. Its generic npm command workflow has no deployment credentials and must not be used for authenticated Salesforce operations. A dedicated Salesforce workflow must be implemented before remote Salesforce operations are advertised as available.

## Structured results

Operations should return stable JSON objects with:
- operation and provider identifiers;
- target org alias and non-sensitive org identity;
- status and timestamps;
- normalized result data;
- diagnostics with stable codes, safe messages and remediation hints;
- source revision and operation/run correlation when supplied by CW.

Do not include access tokens, refresh tokens, private keys, JWT assertions, auth URLs or environment values. Raw CLI output is diagnostic input only and must be redacted/normalized before it crosses the provider boundary.

## Application lifecycle integration

Salesforce metadata deployment is not automatically equivalent to a Creator Workspace app deployment. Keep Salesforce-specific deployment orchestration in Salesforce Workspace and reuse CW process, operation-result, event and observability contracts where available. Never add Salesforce metadata deployment to generic CW deploy semantics without a platform-level design and explicit approval.
