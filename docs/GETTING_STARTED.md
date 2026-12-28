# Setup

Keep Creator Workspace and Salesforce Workspace as sibling repositories. Install their dependencies independently with npm ci. Run npm run cw:prepare, npm run cw:validate, npm run validate:workspace and npm test.

Install Salesforce CLI locally and authenticate using sf org login web --alias development. Salesforce CLI is an external executable and is not installed dynamically by package operations.

Local Salesforce commands are exposed as npm run sf:<operation> -- <options>. See COMMAND_CATALOG.md. All remote operations except org listing require an explicit --target-org alias. File arguments must stay within the project root.

For GitHub execution, dispatch salesforce-operation.yml from main. Configure the consumer's Development, UAT and Production GitHub Environments with SF_CLI_VERSION, SF_LOGIN_URL, SF_CLIENT_ID and SF_USERNAME variables and SF_JWT_PRIVATE_KEY secret. Production should require reviewers. The workflow uses JWT authentication and a fixed operation selector; it does not run PR code with credentials.

A consuming project registers Creator Workspace and Salesforce Workspace as workspace sources but installs Salesforce packages explicitly through a published version, immutable Git dependency or consumer-owned local override. Registration does not merge npm dependency installations. Do not register Salesforce Workspace as an application.
