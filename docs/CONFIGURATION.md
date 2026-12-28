# Configuration

## Local authentication
Use Salesforce CLI managed authentication and explicit aliases such as development, uat and production. Do not store tokens or private keys in project configuration. Keep .sf and .sfdx directories out of Git.

## Consumer GitHub Environments
Create Development, UAT and Production environments as required. Use distinct Connected Apps and least-privilege integration users per org.

| Name | Type | Purpose |
|---|---|---|
| SF_CLI_VERSION | Variable | Exact Salesforce CLI semver |
| SF_LOGIN_URL | Variable | Salesforce login host |
| SF_CLIENT_ID | Variable | Connected App consumer key |
| SF_USERNAME | Variable | Dedicated integration username |
| SF_JWT_PRIVATE_KEY | Secret | JWT certificate private key |

Production must require reviewers and restrict privileged operation to the trusted default-branch workflow. The workflow accepts no credential inputs. No secret values belong in .env.sample or source control.
