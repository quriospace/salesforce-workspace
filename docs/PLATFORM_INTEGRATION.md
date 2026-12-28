# Creator Workspace integration

Creator Workspace owns workspace graph discovery/materialization, registry and validation, generic contracts/runtime/CLI/process execution, operation lifecycle, orchestration, observability and reusable generic workflows.

Salesforce Workspace is a registered consumer extension. It contributes Salesforce capabilities, providers, npm command adapters and its dedicated trusted Salesforce workflow. It does not duplicate CW infrastructure. Workspace registration does not merge npm dependency installations; distribution remains explicit.

The generic run-command workflow remains credential-free. Privileged Salesforce operations use salesforce-operation.yml, dispatched from main and authenticated using the consumer's GitHub Environments.
