# Copilot Usage Analyzer

A browser-based dashboard that transforms GitHub Copilot usage CSV data into executive-ready insights, adoption visuals, and actionable user lists. Understand Copilot adoption health in under 60 seconds.

**Experience Qualities**:
1. **Efficient** - Upload to insights in seconds with minimal clicks
2. **Trustworthy** - Clear data quality indicators and transparent metric calculations
3. **Actionable** - Every visualization leads to exportable action lists

**Complexity Level**: Light Application (multiple features with basic state)
- CSV parsing, column mapping, metrics computation, multiple views (dashboard, team trends, action center), and export functionality - all client-side without backend dependencies.

## Essential Features

### 1. CSV Import with Drag-and-Drop
- **Functionality**: Accept CSV files via drag-drop or file picker, parse in-browser, auto-detect headers
- **Purpose**: Zero-friction data ingestion without server dependencies
- **Trigger**: User drops file or clicks upload area
- **Progression**: Drop file → Parse headers → Auto-match or manual mapping → Validate → Process
- **Success criteria**: CSV parsed and validated within 2 seconds for files under 10MB

### 2. Column Mapping Interface
- **Functionality**: When headers don't match expected patterns, present mapping UI with department/team field
- **Purpose**: Handle varied CSV exports from different Copilot data sources
- **Trigger**: Headers fail auto-detection confidence threshold
- **Progression**: Show detected columns → User maps to required fields (including optional department) → Confirm → Process
- **Success criteria**: User can complete mapping in under 30 seconds

### 3. Data Quality Warnings
- **Functionality**: Surface issues like missing dates, unknown surfaces, duplicate users
- **Purpose**: Build trust by being transparent about data limitations
- **Trigger**: Automatically after CSV processing
- **Progression**: Scan data → Categorize issues → Display warning badges on KPIs → Detail in Action Center
- **Success criteria**: All quality issues visible without hiding raw data problems

### 4. KPI Dashboard Tiles
- **Functionality**: Display Total Seats, Active (30d), Inactive (30+d), Dormant (60+d), Auth-but-inactive
- **Purpose**: Instant adoption health snapshot for executives
- **Trigger**: After successful CSV processing
- **Progression**: View tiles → Hover for formula tooltips → Click to filter Action Center
- **Success criteria**: Key metrics comprehensible in under 10 seconds

### 5. Activity Distribution Chart
- **Functionality**: Bar chart showing users bucketed by days since last activity (0-7, 8-14, 15-30, 31-60, 60+)
- **Purpose**: Visualize adoption curve and identify drop-off patterns
- **Trigger**: Rendered on dashboard after processing
- **Progression**: View chart → Hover bars for counts → Click to filter users
- **Success criteria**: Distribution pattern immediately visible

### 6. Copilot Surface Distribution Chart
- **Functionality**: Bar chart showing usage across Chat, IDE, CLI, GitHub.com, Unknown
- **Purpose**: Understand which Copilot experiences drive adoption
- **Trigger**: Rendered on dashboard after processing
- **Progression**: View chart → Identify dominant surfaces → Plan targeted enablement
- **Success criteria**: Surface breakdown clear at a glance

### 7. Insights & Narrative Section
- **Functionality**: Auto-generated plain-language insights about adoption health, including team-level trends
- **Purpose**: Provide executive-ready talking points
- **Trigger**: Generated after metrics computation
- **Progression**: Read key findings → Copy insights → Use in reports
- **Success criteria**: 3-5 actionable insights generated automatically

### 8. Team Trend Comparison (NEW)
- **Functionality**: Compare adoption metrics across departments/teams with trend indicators
- **Purpose**: Identify high-performing and struggling teams for targeted interventions
- **Trigger**: Navigate to Team Trends tab (visible when department data is present)
- **Progression**: View comparison chart → Sort by size/active rate/trend → Select team for details → View radar analysis
- **Features**:
  - Horizontal bar chart comparing active rates across teams
  - Team cards with trend indicators (improving, stable, declining)
  - Detailed team view with activity distribution and radar chart
  - Team insights summary showing top/bottom performers
- **Success criteria**: Identify teams needing attention in under 15 seconds

### 9. Action Center Lists
- **Functionality**: Filterable tables for Reclaim, Enablement, and Data Quality cohorts with team filtering
- **Purpose**: Turn insights into specific user-level actions
- **Trigger**: Navigate to Action Center tab or click KPI tile
- **Progression**: Select cohort → Filter by team → Filter/sort → Select users → Export CSV
- **Success criteria**: Find and export target users in under 30 seconds

### 10. Export Capabilities
- **Functionality**: Export cohort CSVs (including department data) and dashboard PNG snapshot
- **Purpose**: Enable reporting workflows and license reclamation processes
- **Trigger**: Click export buttons in Action Center or Dashboard
- **Progression**: Click export → File downloads immediately
- **Success criteria**: Exports complete in under 3 seconds

## Edge Case Handling

- **Empty CSV**: Display friendly message with sample CSV format guidance
- **Malformed rows**: Skip with warning count, process valid rows
- **All users dormant**: Show appropriate messaging, emphasize enablement actions
- **No authentication data**: Hide auth-related KPIs gracefully, adjust insights
- **No department data**: Hide Team Trends tab, show standard dashboard
- **Single department**: Show Team Trends but note limited comparison value
- **Duplicate users**: Dedupe by identifier, show warning count
- **Future dates**: Flag as data quality issue, exclude from calculations
- **Very large files**: Show progress indicator, process in chunks if needed

## Design Direction

The design should feel like a GitHub internal tool - professional, utilitarian, and trustworthy. Think enterprise dashboard meets developer tooling. The interface should communicate precision and reliability, not marketing polish. Every element earns its place through utility.

## Color Selection

GitHub-inspired neutral palette with semantic accent colors for status indication.

- **Primary Color**: `oklch(0.45 0.03 250)` - Slate blue-gray for primary actions, conveys professionalism
- **Secondary Colors**: 
  - `oklch(0.96 0.01 250)` - Light slate for backgrounds
  - `oklch(0.55 0.02 250)` - Medium slate for secondary text
- **Accent Color**: `oklch(0.65 0.15 145)` - Copilot green for success/active states
- **Semantic Colors**:
  - Active/Success: `oklch(0.65 0.18 145)` - Green
  - At Risk/Warning: `oklch(0.75 0.15 85)` - Amber
  - Dormant/Error: `oklch(0.60 0.20 25)` - Coral red
  - Info/Neutral: `oklch(0.60 0.15 250)` - Blue
- **Foreground/Background Pairings**:
  - Background (`oklch(0.99 0.005 250)`): Foreground (`oklch(0.20 0.02 250)`) - Ratio 15:1 ✓
  - Card (`oklch(1 0 0)`): Card-foreground (`oklch(0.25 0.02 250)`) - Ratio 13:1 ✓
  - Primary (`oklch(0.45 0.03 250)`): Primary-foreground (`oklch(0.98 0.005 250)`) - Ratio 8:1 ✓
  - Accent Green (`oklch(0.65 0.18 145)`): White text (`oklch(1 0 0)`) - Ratio 4.5:1 ✓

## Font Selection

Technical, readable typefaces that convey data precision and developer tooling aesthetics.

- **Primary Font**: Inter - Clean, highly legible for data-heavy interfaces
- **Monospace Font**: JetBrains Mono - For user identifiers and technical values

**Typographic Hierarchy**:
- H1 (Page Title): Inter SemiBold/24px/tracking-tight
- H2 (Section Header): Inter SemiBold/18px/tracking-tight
- H3 (Card Title): Inter Medium/14px/tracking-normal
- Body: Inter Regular/14px/leading-relaxed
- Caption/Label: Inter Medium/12px/tracking-wide uppercase
- Data Values: JetBrains Mono Regular/13px
- KPI Numbers: Inter Bold/32px/tracking-tight

## Animations

Animations serve functional feedback, not decoration. Subtle transitions indicate state changes and data loading. Chart animations help users track visual changes. No gratuitous motion that delays comprehension.

- File drop zone: Gentle pulse on drag-over, success checkmark on complete
- KPI tiles: Fade-in stagger on initial load (100ms intervals)
- Charts: Bar growth animation (300ms ease-out) on first render only
- Tab transitions: Cross-fade (150ms) for view switching
- Export buttons: Brief loading spinner during file generation

## Component Selection

**Components**:
- `Card` - KPI tiles and chart containers with subtle shadows
- `Tabs` - Dashboard/Action Center navigation
- `Table` - Action center user lists with sorting
- `Button` - Primary actions (export), secondary (filter toggles)
- `Badge` - Status indicators and warning counts
- `Tooltip` - KPI formula explanations and data point details
- `Select` - Cohort filtering in Action Center
- `Dialog` - Column mapping interface
- `Progress` - File processing indicator
- `Alert` - Data quality warnings

**Customizations**:
- DropZone component for drag-and-drop CSV upload
- KPICard component with built-in tooltip and click-to-filter
- Custom bar charts using Recharts with GitHub-style colors

**States**:
- Buttons: Default → Hover (slight darken) → Active (scale 98%) → Disabled (50% opacity)
- Table rows: Default → Hover (bg-muted) → Selected (accent border-left)
- Tabs: Default → Hover (underline preview) → Active (solid underline + bold)

**Icon Selection** (Phosphor):
- Upload: `CloudArrowUp`
- Export CSV: `DownloadSimple`
- Export PNG: `Image`
- Active users: `CheckCircle`
- At risk: `Warning`
- Dormant: `Clock`
- Data quality: `WarningCircle`
- Filter: `Funnel`
- Info/Tooltip: `Info`

**Spacing**:
- Page padding: `p-6`
- Card padding: `p-4`
- KPI grid gap: `gap-4`
- Section spacing: `space-y-6`
- Inline element gap: `gap-2`

**Mobile**:
- KPI tiles stack to 2x2 grid on tablet, single column on mobile
- Charts stack vertically on smaller screens
- Action center table becomes card-based on mobile
- Full-width drop zone always accessible
