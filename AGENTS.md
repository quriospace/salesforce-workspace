# Agent instructions

Salesforce Workspace is a **Creator Workspace consumer workspace and extension**. It contributes domain packages and trusted adapters; it must not recreate Creator Workspace infrastructure.

## Read first

1. [Architecture](docs/ARCHITECTURE.md)
2. [Capabilities and providers](docs/CAPABILITIES_AND_PROVIDERS.md)
3. [Commands and operations](docs/COMMANDS_AND_OPERATIONS.md)
4. [Security](docs/SECURITY.md)
5. [Implementation plan](docs/IMPLEMENTATION_PLAN.md)
6. The owning package README, manifest, public exports and tests.

Authoritative Creator Workspace references:
- [Package architecture](https://github.com/quriospace/creator-workspace/blob/main/docs/CREATOR_WORKSPACE_ARCHITECTURE.md)
- [Workspace model](https://github.com/quriospace/creator-workspace/blob/main/docs/WORKSPACES.md)
- [Platform operations](https://github.com/quriospace/creator-workspace/blob/main/docs/PLATFORM_OPERATIONS.md)
- [CLI](https://github.com/quriospace/creator-workspace/blob/main/docs/CLI.md)
- [GitHub workflows](https://github.com/quriospace/creator-workspace/blob/main/docs/GITHUB_WORKFLOWS.md)
- [Testing governance](https://github.com/quriospace/creator-workspace/blob/main/governance/TESTING.md)

## Ownership boundaries

- Creator Workspace owns generic contracts, registry, runtime, CLI, process execution, operation orchestration, validation engine, observability and reusable workflows.
- This workspace owns Salesforce domain capabilities, Salesforce-specific providers/adapters, Salesforce command scripts, Salesforce operational policy templates and its own GitHub Environment configuration.
- A consuming Salesforce application owns its source, metadata, Apex, LWC, tests, manifests, package dependencies and application-specific deployment policy.
- HousieSalesforce owns Housie game/business behavior. Never move Housie-specific policy into this repository.
- `sf-augment` remains a separately maintained library. Do not vendor or duplicate its implementation.

## Architecture rules

- Capabilities are provider-neutral and declare `creatorWorkspaceCapability` metadata.
- Salesforce operational providers use the Salesforce Workspace provider contract (`salesforceWorkspaceProvider`); do not mislabel them as Creator Workspace request-time `creatorWorkspaceProvider` implementations.
- Runtime providers are only introduced when an application needs Salesforce during Worker request handling and the actual CW runtime provider contract is implemented.
- CLI and GitHub Actions are adapters. They must call package public APIs and must not own domain logic.
- Use package-root exports; never import another package's `src/` implementation paths.
- Do not create a second registry, runtime, CLI framework, process runner, operation journal or orchestration engine.
- Provider dependencies are installed before execution. Never install packages dynamically inside a Salesforce operation.
- Never persist access/refresh tokens in package outputs, artifacts, logs, workflow summaries or command results.
- Use explicit org aliases and environment selection. Production mutations require a protected GitHub Environment and human approval.
- Destructive operations, data writes, deployments and metadata deletion must be explicit and separately authorized.

## Working process

- Inspect current repository state, Creator Workspace APIs, existing PRs and relevant HousieSalesforce/sf-augment work before editing.
- Make focused, complete changes with package tests and documentation.
- One assigned task = one consolidated commit. Do not create incremental commits, amend a pushed commit, force-push, commit to `main` or merge without explicit approval.
- Record exact validation evidence. Never claim tests passed unless the exact checks ran successfully.
- Keep PR title, description, checklist and implementation docs synchronized.
