# RoleMap — working mockup (React + Vite)

An interactive mockup of the RoleMap team & employee management system described
in the PRD, styled after the reference in `design_from_prd/`. Beyond the original
staffing matrix, it now includes a dashboard, employee directory, time-off
management, an org chart, and a full English/Japanese language toggle — all
in-memory, zero runtime dependencies beyond React.

## Run it

```
npm install
npm run dev        # → http://localhost:5173
```

Production build: `npm run build`, then `npm run preview` to serve `dist/`.

## What's implemented

**Navigation & views**
- Left sidebar switching between five views: Staffing Matrix, Dashboard,
  Directory, Time Off, and Org Chart; each view is hash-deep-linkable
  (`#dashboard`, `#directory`, `#timeoff`, `#org`)
- Contextual top bar: view title, search (matrix & directory), matrix-only
  filters and density toggle, and the Activity log button

**Internationalization (EN / 日本語)**
- Language toggle in the sidebar, persisted in `localStorage`; `<html lang>` is
  kept in sync and a Noto Sans JP fallback covers CJK glyphs
- Hand-rolled i18n (`src/i18n.jsx`): nested dictionaries, `{param}`
  interpolation, count-aware plurals, and lookup tables that translate
  seed-data values (titles, departments, locations, roles, projects)
- Audit log entries and toasts are stored as `{key, params}` and rendered
  through the active locale — past activity retranslates live when you switch
- Dates render through `Intl.DateTimeFormat` per locale (e.g. "Aug 15" / 「8月15日」)

**Matrix view**
- Projects as columns, roles as rows; sticky row/column headers while scrolling
- "+ Add project" (new column) and "+ Add role" (new row) directly in the matrix;
  new projects get an auto-assigned color and code, and new cells are immediately
  usable as drag-and-drop targets
- Per-project summaries (people, FTE) and per-cell member count + capacity
- Employee cards with initials, allocation, ×N multi-assignment badge, and an
  over-capacity badge when someone's total allocation exceeds 100%
- Compact/expanded card density toggle, employee search, project & role filters

**Drag and drop**
- Drag any card to another cell → confirmation dialog asking **Move** (leave the
  current team) or **Add assignment** (keep it), per the PRD's multi-project rule
- Allocation slider with a live "total after save" prediction; saving above 100%
  is allowed but warned and recorded in the audit log
- Duplicate protection: dropping onto a cell where the person is already
  assigned updates the existing assignment instead of duplicating it

**Dashboard** (`#dashboard`)
- Stat tiles: headcount, total FTE, average utilization, over-capacity count,
  open positions (empty matrix cells), pending time-off requests
- Per-project staffing bars, utilization distribution, and an over-allocation
  alert list that opens the employee panel
- Org-wide skill coverage radar with per-skill GAP badges
- Recent activity feed shared with the audit log

**Directory** (`#directory`)
- Searchable (top-bar), department-filterable, sortable table of all employees
- Per-row mini skill profile, allocation bar, over-capacity and ×N badges
- Any row opens the employee panel

**Time Off** (`#timeoff`)
- Month calendar with per-day request chips colored by type (vacation, sick,
  personal, parental); pending requests are outlined, approved are solid
- "Out today" summary and a pending queue with approve/deny actions that
  update the calendar, audit log, and the sidebar badge
- Seed requests are generated relative to today so the demo always looks alive

**Org Chart** (`#org`)
- Reporting tree built from each employee's `mgr` field, with connector lines,
  direct-report counts, and over-allocation badges; leaf reports collapse into
  vertical stacks to keep the tree compact
- Nodes open the employee panel

**Employee panel** (click a card, or deep-link `#emp/e1`)
- Profile, assignment list with primary badges and end-assignment actions,
  stacked allocation bar colored by project, over-allocation warning
- Skill radar chart plus editable 1–5 ratings (click the segments) with textual
  labels (Beginner → Expert); edits update the audit log and "reviewed" date
- "+ Add assignment" dialog with project/role pickers

**Team panel** (click a cell, or deep-link `#team/alpha/se`)
- Member count, total FTE, average experience, average skill rating
- Member list sortable by allocation / experience / name; remove from team
- Aggregated team radar and per-skill coverage with **GAP** badges below 3.0,
  switchable between average and max aggregation
- "+ Add member" dialog

**Audit log** (top-bar Activity button, or `#audit`)
- Session log of assignment moves/adds/ends, allocation changes, skill edits,
  and time-off decisions — rendered in the active language

## Structure

```
index.html                  Vite entry (Instrument Sans + Noto Sans JP)
src/
  main.jsx                  React root, wraps App in LocaleProvider
  App.jsx                   All state + actions (assignments, time off, panels,
                            dialogs, audit) and view/hash routing
  i18n.jsx                  LocaleProvider, t()/tMsg() and EN/JA dictionaries
  data.js                   Seed data — employees / projects / roles /
                            assignments / time-off as separate entities
  lib.js                    Pure helpers (allocation totals, radar geometry, dates)
  styles.css                Design tokens + components (from the design reference)
  components/
    Sidebar.jsx             View navigation + language toggle
    TopBar.jsx              View title, search, filters, activity button
    Matrix.jsx              Grid, cells, draggable employee cards
    Dashboard.jsx           Stat tiles, staffing/utilization bars, skill coverage
    Directory.jsx           Filterable, sortable employee table
    TimeOff.jsx             Month calendar + approve/deny queue
    OrgChart.jsx            Reporting tree from the mgr field
    EmployeePanel.jsx       Profile, assignments, editable skill ratings
    TeamPanel.jsx           Team stats, members, skill coverage
    AuditPanel.jsx          Session activity log
    AssignmentDialog.jsx    Move/add confirmation with allocation slider
    CreateDialog.jsx        Name prompt for new projects (columns) and roles (rows)
    RadarChart.jsx          Shared 6-axis spider chart
```

Data is seeded in-memory; changes persist for the session only. `window.__rolemap`
exposes state and panel/dialog setters for headless testing of the mockup.
