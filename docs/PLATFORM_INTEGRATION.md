# Creator Workspace integration

## Platform ownership

This repository registers `quriospace/creator-workspace` as a workspace source and delegates the `cw` command to the sibling Creator Workspace CLI. It does not copy platform packages or maintain an independent CLI.

Creator Workspace owns:
- workspace graph discovery and materialization;
- application and package registry/validation;
- generic process and operation contracts;
- generic build, test, deploy and migration operations;
- orchestration, CLI and observability;
- reusable GitHub command workflows.

Salesforce Workspace owns its Salesforce capabilities, operational providers, Salesforce-specific command adapters and trusted Salesforce execution workflow.

## Workspace registration

The root `package.json` uses the existing contract:

```json
{
  "creatorWorkspace": {
    "contractVersion": 1,
    "workspaces": [
      {
        "path": "../creator-workspace",
        "repository": "quriospace/creator-workspace",
        "ref": "main"
      }
    ]
  }
}
```

Use Creator Workspace's authoritative [workspace model](https://github.com/quriospace/creator-workspace/blob/main/docs/WORKSPACES.md) for graph traversal, materialization and dependency ownership.

## Package consumption

Workspace registration does not merge npm dependency installations. Salesforce packages must be installed through a documented package distribution mechanism: published version, immutable Git dependency or consumer-owned local override. Do not rely on implicit cross-workspace package linking.

## GitHub workflow integration

The credential-free `.github/workflows/run-command.yml` calls Creator Workspace's reusable npm workflow for approved `npm run` scripts. It does not inject Salesforce credentials.

The future Salesforce operation workflow belongs in this repository because it selects Salesforce-specific operations and consumes the consumer repository's GitHub Environments. It must reuse Creator Workspace operation/observability APIs where available and must not duplicate the generic workflow engine. See [Security](SECURITY.md) and [Commands and operations](COMMANDS_AND_OPERATIONS.md).
