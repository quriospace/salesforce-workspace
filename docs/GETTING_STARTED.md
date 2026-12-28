# Setup

## Repository layout

Keep Creator Workspace and Salesforce Workspace as sibling repositories beneath a common parent:

```text
workspaces/
  creator-workspace/
  salesforce-workspace/
  my-salesforce-project/     # optional consumer application workspace
```

Clone both platform repositories and install their dependencies independently:

```sh
git clone https://github.com/quriospace/creator-workspace.git
git clone https://github.com/quriospace/salesforce-workspace.git
cd creator-workspace
npm ci
cd ../salesforce-workspace
npm ci
```

Creator Workspace is registered in this repository's root `package.json`. The `cw` script delegates to the sibling Creator Workspace CLI; it does not bundle a second CLI.

## Prepare and validate

```sh
npm run cw:prepare
npm run cw:validate
npm run validate:workspace
npm test
```

Workspace preparation installs each registered workspace dependency graph independently. Use the exact commands supported by the current Creator Workspace main branch.

## Configure Salesforce authentication

For local use, install Salesforce CLI using its official installation instructions and authenticate with an org alias:

```sh
sf org login web --alias development
sf org list
```

The Salesforce CLI is an external executable, not an npm dependency installed by this repository. The Salesforce CLI provider should fail with a clear diagnostic if `sf` is unavailable.

## Using this workspace from a consumer project

A consumer project registers Creator Workspace and Salesforce Workspace in its `creatorWorkspace.workspaces` graph. It must still resolve Salesforce npm packages explicitly because registered workspaces do not merge npm dependency installations. Use a published package version, a pinned Git dependency, or a consumer-owned `overrides` mapping to the sibling package path. The selected route must be committed in the consumer's package manifest and lockfile.

Example registration (path/repository/ref values must match the consumer's checkout layout):

```json
{
  "creatorWorkspace": {
    "contractVersion": 1,
    "workspaces": [
      {
        "path": "../creator-workspace",
        "repository": "quriospace/creator-workspace",
        "ref": "main"
      },
      {
        "path": "../salesforce-workspace",
        "repository": "quriospace/salesforce-workspace",
        "ref": "main"
      }
    ]
  }
}
```

Do not add the Salesforce Workspace itself as an application. Its capabilities and providers are libraries.

## First operations

The package foundation is being established in this PR. Use only commands listed as implemented in [Commands and operations](COMMANDS_AND_OPERATIONS.md). The full remote operation flow is not available until the dedicated trusted Salesforce GitHub workflow is implemented.
