# Salesforce Workspace

Salesforce Workspace is a Creator Workspace consumer extension. It adds Salesforce-specific capabilities, providers, local command adapters, agent-facing command schemas and a trusted GitHub Actions operation workflow. It does not recreate the Creator Workspace CLI, registry, runtime, orchestration or operation engine.

## Start here
1. Read AGENTS.md and docs/ARCHITECTURE.md.
2. Follow docs/GETTING_STARTED.md.
3. Review docs/CAPABILITIES_AND_PROVIDERS.md and docs/SECURITY.md.
4. Use docs/COMMAND_CATALOG.md and commands/catalog.json for executable operations.

## Local operations
Install Node.js 22+, npm 10+ and Salesforce CLI. Run npm ci, npm test and npm run validate:workspace. For org operations, authenticate with Salesforce CLI and use the root npm scripts, for example npm run sf:org:list or npm run sf:apex:test -- --target-org development --tests AccountServiceTest.

## GitHub operations
The salesforce-operation.yml workflow is manually dispatched from main, selects a fixed operation and a consumer-owned GitHub Environment, and authenticates with a dedicated JWT integration user. Configure exact SF_CLI_VERSION, SF_LOGIN_URL, SF_CLIENT_ID and SF_USERNAME Environment variables plus SF_JWT_PRIVATE_KEY secret. Production should require reviewers. No pull-request workflow receives Salesforce credentials.

## Ownership
HousieSalesforce remains the application/business-policy consumer. sf-augment remains a separately maintained project and is not pinned while its config-driven bootstrap PR is open. See docs/IMPLEMENTATION_PLAN.md for remaining external validation and integration prerequisites.
