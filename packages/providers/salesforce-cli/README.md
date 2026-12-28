# Salesforce CLI provider

Operational provider implemented with the Salesforce CLI executable (`sf`). The executable must be installed and authenticated before use. This package never installs or updates the CLI.

The public API is `createSalesforceCliProvider(options)`. All commands use `spawn` with argument arrays (no shell). Org display output is normalized through an allowlist; raw JSON containing tokens is never returned.
