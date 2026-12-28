# Salesforce command catalog

The executable registry is commands/catalog.json. Run commands using npm run sf:<operation> -- <options>.

| Command | Purpose | Safety |
|---|---|---|
| sf:org:list | List authenticated orgs | Read-only |
| sf:org:inspect -- --target-org alias | Inspect named org | Read-only |
| sf:metadata:discover -- --target-org alias --metadata-type ApexClass | Discover components | Read-only |
| sf:metadata:retrieve -- --target-org alias --manifest manifest/package.xml | Retrieve metadata | Local write |
| sf:metadata:diff -- --target-org alias --manifest manifest/package.xml | Preview deployment | Read-only |
| sf:metadata:validate -- --target-org alias --manifest manifest/package.xml | Check-only deployment | Remote validation |
| sf:metadata:deploy -- --target-org alias --manifest manifest/package.xml | Deploy metadata | Remote mutation |
| sf:apex:run -- --target-org alias --apex-file scripts/run.apex | Execute Apex | Remote mutation |
| sf:apex:test -- --target-org alias --tests TestA,TestB | Run tests | Remote test |
| sf:data:query -- --target-org alias --soql "SELECT Id FROM Account" | Query data | Read-only |
| sf:diagnostics:logs -- --target-org alias | List Apex logs | Read-only |

All remote operations require an explicit org alias. File paths must stay under the project root. Query accepts SELECT only. The local Salesforce CLI must be installed and authenticated.
