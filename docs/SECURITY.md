# Security model

- Local execution uses Salesforce CLI auth storage. Never commit auth files or rely on the default org for mutations.
- Privileged CI runs only through salesforce-operation.yml, manually dispatched from main. The workflow accepts a fixed operation selector, not arbitrary shell commands.
- Each consumer configures GitHub Environments named Development, UAT and Production. Set exact SF_CLI_VERSION, SF_LOGIN_URL, SF_CLIENT_ID and SF_USERNAME environment variables; store SF_JWT_PRIVATE_KEY as an Environment secret.
- Install the exact CLI version before authentication. JWT key is written to a runner-temporary file with restrictive permissions and removed after execution. Salesforce auth directories are removed in an always() step.
- No pull-request workflow receives Salesforce credentials. Production mutations require protected Environment approval and confirm_production=true.
- Operations serialize per environment/org. GitHub token permissions are read-only.
- Provider outputs are parsed, normalized and redacted. Org display uses an allowlist. Query accepts SELECT only. DML and destructive metadata deletion are not implemented.
- The sf-augment dependency is intentionally not pinned while its bootstrap PR remains open.
