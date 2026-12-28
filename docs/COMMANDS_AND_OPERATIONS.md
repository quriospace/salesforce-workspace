# Commands and operations

Creator Workspace remains the generic CLI, registry, runtime, operation lifecycle and orchestration layer. Salesforce Workspace contributes domain packages and npm command adapters, not another command framework.

Use npm run cw -- ... for Creator Workspace commands and npm run sf:<operation> -- <options> for Salesforce operations. The implemented command list and safety classifications are in COMMAND_CATALOG.md and commands/catalog.json.

The local adapter supports org list/inspect, metadata discovery/retrieve/deploy preview/check-only/deploy, Apex execute/test, SELECT-only SOQL and Apex log listing. Explicit org aliases are required except for org listing. File paths are project-root constrained and child processes run without a shell.

The trusted GitHub workflow is manually dispatched from main, uses a fixed operation selector and consumer-owned GitHub Environment credentials. It does not accept credentials or arbitrary commands as inputs. Production mutation requires protected Environment approval plus explicit confirmation.
