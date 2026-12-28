# Salesforce command catalog

The catalog is a contract for agent discoverability. A command is considered available only after its implementation, input schema, safety classification, tests and execution path exist.

| ID | Command | Inputs | Side effects | Status |
| --- | --- | --- | --- | --- |
| org.list | `sf:org:list` | none | read-only | planned |
| org.inspect | `sf:org:inspect` | target org | read-only | planned |
| metadata.discover | `sf:metadata:discover` | target org, metadata type | read-only | planned |
| metadata.retrieve | `sf:metadata:retrieve` | target org, manifest/output path | local write | planned |
| metadata.diff | `sf:metadata:diff` | target org, local source | read-only | planned |
| metadata.validate | `sf:metadata:validate` | target org, manifest/source | remote validation | planned |
| metadata.deploy | `sf:metadata:deploy` | target org, manifest/source | remote mutation | planned |
| apex.execute | `sf:apex:run` | target org, Apex file | remote mutation | planned |
| apex.test | `sf:apex:test` | target org, test selection | remote test | planned |
| data.query | `sf:data:query` | target org, SOQL | read-only | planned |
| diagnostics.logs | `sf:diagnostics:logs` | target org, filters | read-only | planned |

Each eventual catalog entry must include description, input/output JSON schema, required capability, supported provider, safety class, required permissions, confirmation requirements, examples and normalized error codes. Do not infer an available command from a documentation row.
