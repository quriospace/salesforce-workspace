# Security model

## Trust boundaries

- Creator Workspace owns generic command/workspace execution and operation lifecycle.
- Salesforce Workspace owns Salesforce-specific adapters and the trusted Salesforce workflow.
- Each consuming repository owns its GitHub Environments, environment protection rules and Salesforce credentials.
- Each Salesforce org is a separate security boundary. Development, UAT and Production must use distinct credentials and aliases.

## Authentication

Local development should use Salesforce CLI interactive login where possible. CI should use a dedicated Connected App and JWT bearer authentication with a certificate/private key stored as a GitHub Environment secret. Use a dedicated integration user with least-privilege permissions per environment.

Do not use a developer's personal refresh token as a shared CI credential. Do not accept private keys, client secrets, access tokens or refresh tokens as workflow_dispatch inputs.

## GitHub Actions

- Privileged Salesforce operations must run from a trusted workflow definition on the default branch.
- Use GitHub Environments named `Development`, `UAT` and `Production` as required by the consumer.
- Store Connected App client ID and username as environment variables; store the private key as an environment secret.
- Protect Production with required reviewers and branch restrictions.
- Install dependencies and validate the selected operation before credential injection.
- Expose credentials only to the authentication/operation step that needs them.
- Do not run untrusted pull-request code with Salesforce credentials.
- Use read-only GitHub token permissions unless the operation explicitly requires more.
- Serialize operations per target org to avoid conflicting deploys or metadata changes.

## Token and artifact handling

The Salesforce CLI auth store and temporary JWT key files are sensitive. Use runner-local temporary paths with restrictive permissions and cleanup on success, failure, cancellation and timeout. Never upload the CLI auth directory, key files, raw org display JSON or environment dumps.

Provider outputs, command logs, GitHub summaries, artifacts and errors must be sanitized. In particular, `sf org display --json` includes authentication material and must never be forwarded raw.

## Authorization and safety

- Always require an explicit target org for remote operations; never silently fall back to the CLI default org for mutating commands.
- Read-only operations may use a configured default only when it is unambiguous and displayed in the result.
- Deploy, DML, Apex execution, permission changes and destructive metadata operations must declare side effects.
- Production mutations require protected Environment approval and explicit command selection.
- Destructive changes require a separately named operation and a reviewed destructive manifest.
- SOQL query support must not implicitly enable DML.
- Do not treat a CLI flag such as `--yes` or a user-supplied `approved=true` as authorization.

## Secret names

Recommended GitHub Environment variables:
- `SF_LOGIN_URL`
- `SF_CLIENT_ID`
- `SF_USERNAME`
- `SF_INSTANCE_URL` (optional; normally discovered after login)

Recommended GitHub Environment secret:
- `SF_JWT_PRIVATE_KEY`

Consumers may use separate names if documented, but must not place values in repository variables, source files or workflow inputs.
