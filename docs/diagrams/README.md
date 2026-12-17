# NetShield X diagram sources

The [full specification](../USE_CASES_AND_WORKFLOWS.md) embeds all six Mermaid diagrams and explains their flows, alternate scenarios, and state rules.

| File                                                           | Purpose                                                            | Format                |
| -------------------------------------------------------------- | ------------------------------------------------------------------ | --------------------- |
| [use-cases.puml](use-cases.puml)                               | Standard UML use case diagram: one actor and thirteen use cases    | PlantUML              |
| [use-case-map.mmd](use-case-map.mmd)                           | Capability map with the NetShield X system boundary                | Mermaid flowchart     |
| [main-workflow.mmd](main-workflow.mmd)                         | Monitor, investigate, respond, review, and export                  | Mermaid flowchart     |
| [scan-workflow.mmd](scan-workflow.mmd)                         | Simulated scanning, cancellation, results, and navigation          | Mermaid flowchart     |
| [device-isolation-workflow.mmd](device-isolation-workflow.mmd) | Device blocking, unblocking, and effective connection restrictions | Mermaid flowchart     |
| [report-workflow.mmd](report-workflow.mmd)                     | Range validation, empty states, preview, and CSV export            | Mermaid flowchart     |
| [threat-states.mmd](threat-states.mmd)                         | Active, blocked, and resolved transitions                          | Mermaid state diagram |

Open the Markdown specification in a Mermaid-capable viewer. The individual `.mmd` files can be edited or rendered with Mermaid tooling, and `.puml` with PlantUML tooling. These source files do not require changes to the application or its dependencies.
