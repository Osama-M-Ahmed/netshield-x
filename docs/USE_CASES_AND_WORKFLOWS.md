# NetShield X — Use Cases and Workflows

This document describes the implemented frontend demo. It can be used for a project report, a product walkthrough, or acceptance testing.

## 1. Scope and actor

**Primary actor: Dashboard User** — a person reviewing network and security information, such as a security analyst or network administrator. These are descriptions of the intended user, not separate permission roles in the current application.

**Goal:** Understand the security posture of the sample network, investigate suspicious activity, simulate a response, and export the resulting data.

**System boundary:** NetShield X in the browser, its shared demo data, browser storage, and CSV generation. There is no login, backend, real network scanner, external notification service, or actual firewall integration.

**Entry condition:** The app is running and can be opened in a browser. No account or credentials are required.

**Terminology:** “Resolve” records a review outcome; “block source” contains matching sample activity; “isolate device” restricts that device's sample connections. All protection actions are simulations.

## 2. Use case diagram

This Mermaid diagram is a capability map with a system boundary. A standard UML use case source is also provided in [use-cases.puml](diagrams/use-cases.puml).

```mermaid
flowchart LR
    U["Dashboard User\nSecurity analyst / network administrator"]
    subgraph NX["NetShield X — Demo System"]
        direction TB
        UC01(["UC-01 Monitor security overview"])
        UC02(["UC-02 Run simulated security scan"])
        UC03(["UC-03 Investigate a threat"])
        UC04(["UC-04 Resolve a threat"])
        UC05(["UC-05 Simulate blocking a source"])
        UC06(["UC-06 Monitor network connections"])
        UC07(["UC-07 Simulate blocking a connection"])
        UC08(["UC-08 Inspect a device"])
        UC09(["UC-09 Simulate device block / unblock"])
        UC10(["UC-10 Preview and export reports"])
        UC11(["UC-11 Save preferences"])
        UC12(["UC-12 Reset demo workspace"])
        UC13(["UC-13 Search and navigate alerts"])
    end
    U --- UC01
    U --- UC02
    U --- UC03
    U --- UC04
    U --- UC05
    U --- UC06
    U --- UC07
    U --- UC08
    U --- UC09
    U --- UC10
    U --- UC11
    U --- UC12
    U --- UC13
```

## 3. Use case catalogue

The actor for every use case is the Dashboard User.

| ID    | Use case                        | Entry / precondition                                                                            | User interaction                                                                                        | Observable result                                                                                                          |
| ----- | ------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| UC-01 | Monitor security overview       | Demo workspace loaded                                                                           | Open Overview; select a traffic range; review summary cards, severity, recent events, and device health | Metrics reflect current shared data; selecting a range changes the illustrative traffic chart                              |
| UC-02 | Run simulated security scan     | Overview is available                                                                           | Select Run security scan; watch progress; review results                                                | A completed scan summary is saved with its timestamp, non-blocked device count, and current active-threat count            |
| UC-03 | Investigate a threat            | An event exists                                                                                 | Open Threats; search/filter/sort; select an event                                                       | Drawer shows description, severity, status, source, device, time, and request count                                        |
| UC-04 | Resolve a threat                | A non-resolved threat is selected in its drawer, or an active threat is shown in a device panel | Select Mark as resolved / Resolve                                                                       | Selected event becomes resolved; counts and device health recalculate                                                      |
| UC-05 | Simulate blocking a source      | A threat source is available in the investigation drawer                                        | Select Simulate blocking source                                                                         | Active threats from that source become blocked; connections whose destination equals that source become explicitly blocked |
| UC-06 | Monitor network connections     | Network page available                                                                          | Select chart range; search; filter protocol; sort bandwidth; paginate                                   | Matching active connections and their aggregate throughput are displayed alongside blocked connections                     |
| UC-07 | Simulate blocking a connection  | A connection appears in the active list                                                         | Select its Simulate block action                                                                        | That connection becomes explicitly blocked and leaves the active list; throughput and report data update                   |
| UC-08 | Inspect a device                | Device exists in the inventory                                                                  | Open Devices; search/filter; choose grid/list; open Details                                             | Panel shows IP, OS, MAC, last seen, security status, active threats, and active connection count                           |
| UC-09 | Simulate device block / unblock | Device detail panel is open                                                                     | Select Simulate blocking device or Simulate unblocking device                                           | Device status and effective connection restrictions change throughout the app                                              |
| UC-10 | Preview and export reports      | Reports page available                                                                          | Choose report type and valid period; review preview; select Download CSV                                | A local CSV is generated from matching records in current shared state                                                     |
| UC-11 | Save preferences                | Settings page available                                                                         | Edit profile, notification, appearance, or demo security fields; select Save preferences                | Valid changes are applied and saved to browser storage when available                                                      |
| UC-12 | Reset demo workspace            | Settings page available                                                                         | Select Reset demo data; confirm in the dialog                                                           | Fresh sample data and default preferences replace current demo state; scan result and read-alert IDs are cleared           |
| UC-13 | Search and navigate alerts      | Workspace shell loaded                                                                          | Use global search or Ctrl/Cmd+K; choose a result; open the notification center                          | User reaches the page or filtered record; opening an alert marks it read                                                   |

Threat and device pages also export their current filtered lists directly as CSV.

## 4. Main user workflow

This is one recommended journey. Users can open any page directly and can export reports or change preferences at any time.

```mermaid
flowchart TD
    A(["Open NetShield X"]) --> B["Load saved workspace or fresh demo data"]
    B --> C["Review Overview: devices, threats, traffic, health"]
    C --> D{"Investigate suspicious activity?"}
    D -->|Yes| E["Open Threats; search and filter events"]
    E --> F["Inspect threat details and affected device"]
    F --> G{"Choose response"}
    G -->|Review complete| H["Mark threat resolved"]
    G -->|Contain source| I["Simulate blocking source"]
    G -->|Isolate endpoint| J["Open Devices; simulate device block"]
    G -->|Observe only| K["Leave data unchanged"]
    H --> L["Update shared state, counts, and device health"]
    I --> L
    J --> L
    L --> M["Persist changes if browser storage is available"]
    M --> N["Review resulting device and network state"]
    K --> N
    D -->|No| N
    N --> O["Choose report type and date range"]
    O --> P["Preview selected data and download CSV"]
    P --> Q(["Continue monitoring or leave workspace"])
```

## 5. Scan workflow — UC-02

**Trigger:** Run security scan on Overview.

**Main success scenario:**

1. Open a modal clearly labelled as a simulation.
2. Show progress through device discovery, traffic inspection, signature checking, and summary preparation.
3. At completion, count non-blocked devices and all currently active demo threats.
4. Save the last completed scan summary and timestamp.
5. Display results and offer Done or Review threats.
6. Review threats opens the Threats page; Done closes the modal.

**Alternate scenario:** Cancel scan, Escape, the close button, or a backdrop click closes an in-progress scan. It does not save an incomplete result or replace a previously completed scan.

**Postcondition:** Scanning reports the existing dataset; it does not generate detections, resolve events, or change threat status. Blocked devices are excluded from the device count, while the threat count includes every active event, including those associated with blocked devices.

```mermaid
flowchart TD
    A["Run security scan"] --> B["Show simulation modal and start progress"]
    B --> C{"Cancelled before completion?"}
    C -->|Yes| D["Close; keep previous completed result"]
    C -->|No| E["Complete four simulated scan stages"]
    E --> F["Count non-blocked devices and all active threats"]
    F --> G["Save last completed scan summary"]
    G --> H["Show scan results"]
    H --> I{"Next action"}
    I -->|Done| J(["Return to Overview"])
    I -->|Review threats| K(["Open Threats"])
```

## 6. Threat response workflow — UC-03, UC-04, UC-05

**Trigger:** The user selects a threat in the table, follows an Overview event link, opens a notification, or uses global search. A direct link/search opens a filtered list; the user selects the event to open its drawer.

**Main success scenario:**

1. Locate the event using search, severity/status filters, sorting, and pagination.
2. Open its investigation drawer.
3. Review severity, source, affected device, request count, and description.
4. Choose an action or close the drawer without a change.
5. Apply the selected action to shared state.
6. Recalculate the overview, table counts, relevant device health, and report values.
7. Save the updated demo data when browser storage is available.

**Response rules:**

| Action                                     | Threat effect                                                                            | Connection effect                                                 | Device effect                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------- |
| Mark as resolved                           | Selected event becomes `resolved`                                                        | No connection flags are changed                                   | Health recalculates from remaining active events                 |
| Simulate blocking source                   | All `active` events with the same source become `blocked`; resolved events stay resolved | Connections with a matching destination become explicitly blocked | Health recalculates; device itself is not automatically isolated |
| Simulate blocking device, from Devices     | Threat statuses are retained                                                             | All of that device's connections become effectively blocked       | Device becomes `blocked`                                         |
| Simulate blocking connection, from Network | Threat statuses are retained                                                             | Only the selected connection becomes explicitly blocked           | Device block flag is unchanged                                   |

**Alternates:** No matches shows an empty state with Clear filters. Closing an investigation leaves data unchanged. Resolving or blocking an event may remove it from a currently active-only filter.

## 7. Device and connection workflow — UC-06 to UC-09

```mermaid
flowchart TD
    A["Open a device detail panel"] --> B{"Device currently blocked?"}
    B -->|No| C["Simulate blocking device"]
    C --> D["Set device blocked flag"]
    D --> E["Treat its connections as blocked in Network and Reports"]
    B -->|Yes| F["Simulate unblocking device"]
    F --> G["Clear device blocked flag"]
    G --> H{"Connection explicitly blocked?"}
    H -->|Yes| I["Keep that connection blocked"]
    H -->|No| J["Return that connection to active list"]
    E --> K["Recalculate counts and save workspace"]
    I --> K
    J --> K
    K --> L(["Review updated network and device state"])
```

**Effective connection rule:** A connection is blocked when its own block flag is set **or** its associated device is blocked. Unblocking a device never clears independent connection/source blocks. The current interface has no individual source/connection unblock action; resetting the demo clears those explicit blocks.

**Device health priority:** `blocked` → `at risk` when a critical active threat exists → `warning` when another active threat exists → `healthy` when no active threats remain. The Overview network-health percentage is healthy devices divided by all devices. “Protected devices” counts devices that are not blocked; it does not mean they have no threats.

**Blocked-request total:** Overview sums request counts on events currently marked `blocked`. Resolving a blocked threat reduces that total. It is a current-state metric, not a cumulative count of all requests ever blocked.

## 8. Report workflow — UC-10

**Trigger:** Open Reports and select Security overview, Threat activity, Network activity, or Device inventory.

```mermaid
flowchart TD
    A["Select report type"] --> B["Select preset or custom dates"]
    B --> C{"Dates valid and start no later than end?"}
    C -->|No| D["Show validation message; disable download"]
    D --> B
    C -->|Yes| E["Select matching records from current workspace"]
    E --> F{"Report has output rows?"}
    F -->|No| G["Show empty state; choose another type or period"]
    G --> B
    F -->|Yes| H["Show report preview"]
    H --> I["User selects Download CSV"]
    I --> J["Generate CSV in browser"]
    J --> K{"Generation succeeds?"}
    K -->|Yes| L(["Download file and show export feedback"])
    K -->|No| M["Show error; allow retry"]
    M --> I
```

**Selection rules:**

- Threat reports filter by event timestamp; network reports by connection timestamp; device reports by last-seen time.
- Presets use rolling 24-hour, 7-day, or 30-day windows. Custom dates include the full start and end days in the browser's local timezone.
- Security overview exports summary metrics, including zero-valued metrics for an otherwise empty period. Record-based reports with no matches show an empty state.
- Preview and CSV use the same selected rows and current statuses. They are current-state snapshots, not historical status timelines.
- Network exports use effective blocking, including device isolation. CSV generation does not transmit data to a backend.
- Response actions retain original event timestamps and do not create a separate audit trail. Device health in a report is calculated from current threats, including threats outside the selected report period.

## 9. Preferences and reset workflow — UC-11, UC-12

**Save preferences:**

1. Open Settings and edit the draft form.
2. Adjust profile, notification, accent, density, motion, or demo security preferences.
3. Select Save preferences.
4. If the display name is empty or the email is invalid, show field errors and focus the first invalid field.
5. Otherwise, apply the preferences, persist when possible, and show the saved-state indicator. Success toasts are also shown when in-app notifications are enabled.
6. Discard changes restores the saved form. Navigating away discards an unsaved draft.

**Reset workspace:**

1. Select Reset demo data.
2. Read the confirmation dialog.
3. Keep my workspace / Escape / close cancels without changes.
4. Confirming restores sample devices, threats, connections, and default preferences; clears the last-scan result and read-alert IDs; recalculates all derived values.
5. Sidebar-collapse preference remains separate from this reset.

**Functional preferences:** Accent, compact density, reduced motion, in-app action feedback, and critical-only notification filtering affect the interface. Profile details remain local. Email alerts, weekly digest, automatic scanning, firewall, and intrusion-detection switches are stored demo preferences; they do not send messages, schedule jobs, or run actual protection. Demo security preferences are reflected on Overview.

## 10. State and persistence

```mermaid
stateDiagram-v2
    direction LR
    state "Active threat" as Active
    state "Blocked threat" as Blocked
    state "Resolved threat" as Resolved
    Active --> Blocked: Simulate blocking source
    Active --> Resolved: Mark as resolved
    Blocked --> Resolved: Mark as resolved
```

Reset demo data recreates the sample state instead of performing a normal threat transition. There is no reopen-threat action. Resolving an event does not undo connection blocks.

| Item                           | Behavior                                                                 |
| ------------------------------ | ------------------------------------------------------------------------ |
| Workspace data                 | Shared across all pages; saved under `netshield-x-demo-v1`               |
| Last scan                      | Only the last completed scan is retained, not a scan history             |
| Sidebar and read notifications | Saved separately                                                         |
| Missing storage                | Load fresh sample data                                                   |
| Invalid stored workspace       | Restore fresh data and show a recovery banner                            |
| Failed storage write           | Keep session changes and show a storage warning                          |
| Browser reload                 | Restore saved state if browser storage is available                      |
| Another browser or origin      | Separate storage; no cross-browser or server synchronization             |
| Traffic chart                  | Deterministic illustrative series; security actions do not regenerate it |

The browser origin includes the port. Development and preview URLs can therefore have separate saved workspaces even in the same browser.

## 11. Walkthrough and acceptance examples

| Scenario              | User steps                                                                    | Expected outcome                                                                                                                   |
| --------------------- | ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Review and resolve    | Open Threats → filter Active → inspect a threat → Mark as resolved → Overview | Active count falls by one; resolved count rises; relevant device health reflects remaining events                                  |
| Contain a source      | Open a threat → Simulate blocking source                                      | Active events from that source become blocked; already-resolved events stay resolved; matching connection destinations are blocked |
| Isolate and restore   | Open Devices → Details → block → Network → return and unblock                 | Device connections move to blocked; eligible connections return on unblock; explicit blocks stay blocked                           |
| Complete a scan       | Overview → Run security scan → wait → Review threats                          | Progress completes; summary is retained; Threats opens without new or auto-resolved events                                         |
| Cancel a scan         | Start scan → Cancel scan before completion                                    | No incomplete summary is saved; existing threat states remain unchanged                                                            |
| Export selected data  | Reports → Threat activity → Last 24 hours → Download CSV                      | CSV rows match the selected period and current threat statuses                                                                     |
| Invalid report period | Reports → Custom date range → start later than end                            | Validation appears and Download CSV is disabled                                                                                    |
| Empty result          | Search a nonexistent threat or choose a record report period with no data     | Empty state appears with a recovery action                                                                                         |
| Save appearance       | Settings → choose an accent → Save preferences → reload                       | Selected accent remains applied in that origin                                                                                     |
| Restore workspace     | Settings → Reset demo data → confirm                                          | Original sample state and defaults return; completed scan result and read-alert IDs are cleared                                    |

## 12. Implementation references

- [Shared state and persistence](../src/store/DemoContext.tsx)
- [Scan simulation](../src/components/ScanDialog.tsx)
- [Threat investigation](../src/pages/Threats.tsx)
- [Device controls](../src/pages/Devices.tsx)
- [Network connections](../src/pages/Network.tsx)
- [Report selection and export](../src/pages/Reports.tsx)
- [Preferences and reset](../src/pages/Settings.tsx)
- [Navigation, search, and notifications](../src/App.tsx)
- [Derived health and CSV helpers](../src/lib/utils.ts)
