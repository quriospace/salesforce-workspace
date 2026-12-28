# Configuration

## Local org aliases

Use Salesforce CLI aliases as non-secret references. A project may define logical environment names such as `development`, `uat` and `production`; map them to org aliases in project configuration or command arguments.

Do not store tokens or private keys in project configuration. The CLI's authenticated org store remains local and must not be committed.

## GitHub Environments

Create the environments required by the consumer:
- `Development`
- `UAT` (optional)
- `Production`

Configure separate Connected Apps/integration users for each environment.

| Name | Type | Purpose |
| --- | --- | --- |
| `SF_LOGIN_URL` | Variable | Login host, normally Salesforce production or sandbox login URL |
| `SF_CLIENT_ID` | Variable | Connected App consumer key |
| `SF_USERNAME` | Variable | Dedicated integration username |
| `SF_JWT_PRIVATE_KEY` | Secret | JWT certificate private key |
| `SF_INSTANCE_URL` | Optional variable | Explicit instance URL only when required |

Production should require reviewers and restrict deployment to trusted default-branch workflow execution. Never use a Production credential for PR validation.

## Local environment files

A local `.env.salesforce` file may contain non-committed development-only settings. Keep it ignored by Git. Prefer CLI-managed authentication over writing JWT private keys or access tokens into local files.

The exact variable names and mapping are finalized by the Salesforce GitHub workflow implementation. Do not add secret values to `.env.sample`.
