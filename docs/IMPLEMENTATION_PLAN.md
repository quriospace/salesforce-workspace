# Implementation plan and acceptance checklist

## Implemented in the architecture PR and this consolidated follow-up
- [x] Salesforce Workspace is a Creator Workspace consumer extension, not parallel infrastructure.
- [x] Org, metadata, Apex and read-only data capabilities.
- [x] Salesforce CLI and JSforce provider packages.
- [x] Provider-neutral capability contracts and Salesforce-specific operational provider metadata.
- [x] Local command adapters and npm entry points for org, metadata, Apex, SOQL and diagnostics.
- [x] Machine-readable command catalog and shared JSON input schema.
- [x] Dedicated trusted GitHub Actions workflow with fixed operation selector, main-ref gate, environment-scoped JWT auth, concurrency and Production mutation confirmation.
- [x] HousieSalesforce ownership boundary documented; sf-augment dependency deliberately deferred while its bootstrap PR remains open.
- [x] Creator Workspace package validation passed for all six Salesforce packages.
- [x] Workspace package tests and command-catalog validation passed in GitHub Actions.
- [x] One consolidated implementation commit and a small corrective commit preserving pushed history.

## Validation still required
- [ ] Run a clean npm ci from a fresh consumer checkout.
- [ ] Salesforce CLI command smoke tests against a Developer Org.
- [ ] Authenticated Developer Org workflow_dispatch smoke test.
- [ ] Verify Production Environment reviewer protection in each consumer.
- [ ] Add sf-augment adapter after its open bootstrap PR is merged and stable package distribution is available.

## External setup
Configure consumer GitHub Environments with exact SF_CLI_VERSION, SF_LOGIN_URL, SF_CLIENT_ID and SF_USERNAME variables plus SF_JWT_PRIVATE_KEY secret. Install Salesforce CLI locally. Provide a least-privilege Connected App integration user and Developer Org for E2E validation. No credentials are committed.
