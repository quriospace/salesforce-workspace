# Salesforce Workspace

Salesforce Workspace is a Creator Workspace consumer workspace that contributes Salesforce-specific capabilities, providers, integrations, commands and trusted GitHub Actions execution to the Creator Workspace platform.

It is an extension of Creator Workspace, not a parallel platform. It does not fork or replace the `cw` CLI, workspace registry, runtime, orchestration, package contracts or generic operation engine.

## Start here

1. Read [Agent instructions](AGENTS.md).
2. Read [Architecture](docs/ARCHITECTURE.md) and [Implementation plan](docs/IMPLEMENTATION_PLAN.md).
3. Follow [Setup](docs/GETTING_STARTED.md) to prepare Creator Workspace and this repository as sibling workspaces.
4. Use [Capabilities and providers](docs/CAPABILITIES_AND_PROVIDERS.md) for package contracts.
5. Use [Commands and operations](docs/COMMANDS_AND_OPERATIONS.md) for the developer and agent interface.
6. Use [Security](docs/SECURITY.md) before configuring org credentials or GitHub Environments.

## What this workspace contributes

- Provider-neutral Salesforce capabilities for orgs, metadata, Apex and data.
- Salesforce CLI and JSforce provider implementations.
- Salesforce-specific command scripts and reusable operation entry points.
- Secure GitHub Actions execution using caller-owned GitHub Environments.
- Agent-facing documentation and machine-readable package contracts.

Creator Workspace continues to own generic workspace discovery, package validation, command parsing, process primitives, orchestration, operation lifecycle and observability. See the [Creator Workspace architecture](https://github.com/quriospace/creator-workspace/blob/main/docs/CREATOR_WORKSPACE_ARCHITECTURE.md).

## Development status

This PR establishes the package architecture, initial provider/capability contracts, security model, consumer setup and implementation roadmap. It does not claim that every Salesforce operation or a production GitHub execution workflow is complete. See the tracked checklist in [Implementation plan](docs/IMPLEMENTATION_PLAN.md) and the PR description.

## HousieSalesforce and sf-augment

[HousieSalesforce](https://github.com/qs-sumit/HousieSalesforce) is the reference consumer for real operational patterns. Its business-specific policies remain in that repository.

[sf-augment](https://github.com/qs-sumit/sf-augment) is a separately maintained reusable Salesforce/browser automation library. Its module catalog and config-driven bootstrap are useful inputs; Salesforce Workspace will integrate it through a deliberate package dependency after its public package/bootstrap contract and canonical repository are settled. This workspace does not copy its implementation or make an unpinned dependency on its default branch.
