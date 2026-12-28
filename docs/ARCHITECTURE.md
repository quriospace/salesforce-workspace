# Architecture and ownership

## Position

Salesforce Workspace is a registered **consumer workspace of Creator Workspace**. It contributes Salesforce-specific packages and operational adapters to the existing platform. It is not an independent platform and must not introduce a parallel runtime, registry, CLI, process engine, workflow orchestrator or generic package system.

Creator Workspace remains the platform authority. Salesforce Workspace owns the Salesforce domain implementation.

## Responsibility map

| Concern | Owner |
| --- | --- |
| Workspace graph, app/package discovery and validation | Creator Workspace registry |
| Generic CLI, process execution, operation lifecycle and observability | Creator Workspace platform |
| Generic build/test/deploy/migration orchestration | Creator Workspace operation packages |
| Provider-neutral Salesforce domain behavior | Salesforce Workspace capabilities |
| Salesforce CLI process and command implementation | Salesforce Workspace CLI provider |
| SOQL/REST/Tooling API implementation | Salesforce Workspace JSforce provider |
| Salesforce-specific command aliases and scripts | Salesforce Workspace |
| Trusted Salesforce GitHub execution adapter | Salesforce Workspace `.github/` |
| Salesforce application source, metadata, Apex, LWC, tests and manifests | Consuming application workspace |
| Housie business logic and policies | HousieSalesforce |

## Workspace graph and package distribution

The repository root registers Creator Workspace using the existing `creatorWorkspace` contract. The Salesforce Workspace's packages are discovered and validated as packages in this workspace; they are not separate applications and do not need fake app manifests.

A registered workspace graph is a discovery/materialization boundary, **not a merged npm installation boundary**. Each workspace retains its own lockfile and dependency installation. A consuming application must declare the Salesforce packages it uses and make them resolvable through an explicit supported distribution mechanism:

1. Published package versions when package publication is introduced.
2. A pinned Git dependency for a package whose repository/package layout supports it.
3. A consumer-owned npm `overrides` entry pointing to a sibling checkout for local development.

Do not assume that adding Salesforce Workspace to `creatorWorkspace.workspaces` automatically links its npm packages into another workspace's `node_modules`. Document and test the selected package distribution route before claiming cross-workspace package consumption works.

## Package layout

```text
packages/
  capabilities/
    salesforce-org/
    salesforce-metadata/
    salesforce-apex/
    salesforce-data/
  providers/
    salesforce-cli/
    salesforce-jsforce/
  integrations/
    sf-augment/              # planned adapter; not vendored in this foundation
scripts/
  salesforce/                # thin command adapters only
.github/
  workflows/                 # trusted caller workflows
docs/
```

Packages are separated by real ownership and dependency boundaries, not by individual commands or files. Each reusable package has a package manifest, README, deliberate `src/index.mjs` public API, package-owned tests and explicit `creatorWorkspaceValidation.groups.must`.

## Dependency direction

```text
Salesforce applications
  ├── Salesforce capabilities (provider-neutral)
  ├── Salesforce providers (declared dependencies)
  └── Application-owned Apex/LWC/metadata/tests/manifests

Salesforce capabilities
  └── Salesforce provider contracts (injected implementations)

Salesforce CLI provider
  └── Salesforce CLI executable (sf)

Salesforce JSforce provider
  └── JSforce SDK (optional peer dependency)

Salesforce scripts / GitHub adapter
  └── Capability and provider public APIs

Creator Workspace
  └── Workspace discovery, package validation, generic CLI,
      operation lifecycle, orchestration and observability
```

Runtime request composition is deliberately absent from the default design. The first use case is development/administration automation through local processes and GitHub Actions. If a Salesforce application later needs Salesforce API access at Worker request time, add a distinct runtime provider implementing the exact Creator Workspace runtime provider contract; do not reuse the operational provider contract.

## Salesforce provider contract versus CW runtime provider

Creator Workspace's `creatorWorkspaceProvider` metadata describes request-time host-service providers consumed by its runtime. A process adapter that invokes `sf` or JSforce for developer operations is not automatically such a provider.

This workspace therefore defines `salesforceWorkspaceProvider` metadata for operational adapters. It is intentionally separate and versioned. It must not be registered as a CW runtime provider unless it also implements the CW runtime interface and is used in request-time composition.

## Operation lifecycle

Salesforce domain packages expose provider-neutral operations and structured results. Provider implementations execute the vendor-specific operation. Command scripts select an operation and map inputs; GitHub Actions select a trusted source revision and protected GitHub Environment, inject credentials only into the operation step, and publish sanitized results.

Generic lifecycle concerns (operation IDs, events, logs, result envelopes, artifact integrity and orchestration) should use Creator Workspace public APIs where available. Salesforce Workspace must not create a competing operation journal or observability schema.

## Extension principles

1. Extend through CW package contracts and public APIs.
2. Keep Salesforce-specific behavior in this repository.
3. Keep consuming application policy in the consumer.
4. Keep Housie behavior in HousieSalesforce.
5. Use `sf` for project/org lifecycle operations and JSforce for programmatic API/data operations where each is the right tool.
6. Keep credentials external to manifests and source.
7. Add packages only where a stable API and independent validation boundary exist.
