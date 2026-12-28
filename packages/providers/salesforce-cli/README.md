# Salesforce CLI provider

Operational provider implemented with the Salesforce CLI executable (sf). Install a reviewed CLI version and authenticate before use; this package never installs or updates the CLI.

The public API is createSalesforceCliProvider(options). Operations include org list/inspect, metadata discovery/retrieve/preview/deploy, Apex execute/test, SELECT-only SOQL and Apex log listing. All commands use spawn with argument arrays and shell:false. File paths are constrained to the project root. Org display uses an allowlist and returned structured data is recursively redacted.
