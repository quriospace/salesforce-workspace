# Development and operations

Salesforce Workspace contributes packages to Creator Workspace. Use `cw` for platform commands and package validation; use Salesforce-specific scripts only after their implementation is present in the command catalog.

## Workspace and package checks

```sh
npm ci
npm run cw:prepare
npm run cw:validate
npm run validate:workspace
npm test
```

The package tests in this repository validate capability delegation, provider input contracts and token-safe org result normalization. These checks do not connect to a Salesforce org.

## Local Salesforce CLI

Install Salesforce CLI separately and authenticate interactively:

```sh
sf org login web --alias development
sf org list
```

The provider package can be composed with the Salesforce org capability from package public APIs. See the owning package READMEs and [Capabilities and providers](CAPABILITIES_AND_PROVIDERS.md).

## Salesforce operations

The command catalog currently records planned commands, not necessarily executable root scripts. Do not assume a command exists because it appears in the catalog. The first operational slice should implement and validate org list/inspect before adding metadata mutation, Apex execution or data access.

## GitHub Actions

The existing `.github/workflows/run-command.yml` delegates credential-free npm commands to Creator Workspace's reusable npm workflow. It is intended for workspace validation and tests only.

Authenticated Salesforce operations require a separate trusted workflow using caller-owned GitHub Environments, JWT auth, least-privilege integration users and protected Production approvals. That workflow is intentionally tracked as outstanding work in [Implementation plan](IMPLEMENTATION_PLAN.md); do not route Salesforce credentials through the generic npm workflow.
