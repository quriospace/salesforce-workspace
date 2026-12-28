# Implementation plan and acceptance checklist

This document is the durable task record for the Salesforce Workspace foundation. Keep it synchronized with the pull request description.

## Architecture foundation — this PR

- [x] Confirm Salesforce Workspace is a Creator Workspace consumer, not a parallel platform.
- [x] Establish ownership boundaries and dependency direction.
- [x] Define provider-neutral Salesforce capability domains.
- [x] Define a Salesforce-specific operational provider metadata contract distinct from CW runtime providers.
- [x] Define Salesforce CLI and JSforce responsibilities.
- [x] Define command families without creating a competing CLI parser.
- [x] Define local authentication, CI authentication and credential boundaries.
- [x] Document consumer workspace registration and package distribution constraints.
- [x] Document HousieSalesforce and sf-augment integration boundaries.
- [x] Add initial org, metadata, Apex and read-only data capability packages with provider-injection contracts and tests.
- [x] Add initial Salesforce CLI and JSforce operational provider packages with tests.
- [x] Remove the copied Cloudflare demo and Cloudflare-specific caller credential wiring.
- [x] Add workspace structure validation and package validation metadata.
- [ ] Validate package discovery and validation against the current Creator Workspace main revision.
- [ ] Run the exact package test suite and workspace validation in GitHub Actions.
- [ ] Add a dedicated trusted Salesforce GitHub Actions execution workflow.
- [ ] Add agent command catalog schemas and implement the first command adapters.
- [ ] Validate end-to-end Developer Org operations in a consumer workspace.

## Implementation sequence

### Phase 1 — package foundation (implemented in this PR; validation pending)
- Create org, metadata, Apex and data capability packages.
- Create Salesforce CLI and JSforce provider packages.
- Add contract validation and package-root import tests.
- Add package-level `creatorWorkspaceValidation.groups.must` declarations.
- Ensure package dependencies are resolvable without violating CW's independent workspace install model.

### Phase 2 — local operations
- Implement org list/inspect and safe CLI process execution.
- Implement metadata discovery/retrieve/validate/deploy.
- Implement Apex execute/test and diagnostics.
- Implement JSforce SOQL/SOSL and guarded data operations.
- Normalize results and diagnostics; add safety classes and operation schemas.

### Phase 3 — trusted GitHub execution
- Add workflow_dispatch entry point with fixed operation selection.
- Select caller-owned Development/UAT/Production GitHub Environment.
- JWT authenticate with a dedicated integration user.
- Ensure dependencies and untrusted inputs are validated before secrets are exposed.
- Add concurrency per target org and safe result/artifact publication.
- Prohibit PR-controlled code from accessing Salesforce credentials.

### Phase 4 — Housie and consumer adoption
- Resolve canonical sf-augment repository and package bootstrap contract.
- Add a thin sf-augment adapter pinned to a release/commit.
- Migrate one generic Housie Salesforce operation to consume Salesforce Workspace packages.
- Keep Housie-specific policies and business logic in HousieSalesforce.
- Prove a separate consumer workspace can register, resolve and execute the Salesforce packages.

## Acceptance criteria

1. No duplicate CW CLI, registry, runtime, orchestration, process engine or generic operation journal exists.
2. All reusable packages have deliberate package-root exports, tests and validation metadata.
3. Capability packages do not import Salesforce SDKs or execute shell commands.
4. Operational provider metadata is not confused with CW runtime provider metadata.
5. No credential/token material appears in outputs, logs, artifacts or summaries.
6. Mutating operations require explicit target org; Production requires protected Environment approval.
7. Salesforce packages can be consumed through a documented and tested package distribution path.
8. The PR records exactly which checks ran and which remain blocked/deferred.
