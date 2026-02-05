# Copilot Usage Analyzer

A browser-based dashboard that transforms GitHub Copilot usage CSV data into executive-ready insights, adoption visuals, and actionable user lists. Compare datasets over time to track adoption progress. Understand Copilot adoption health in under 60 seconds.

**Experience Qualities**:
1. **Efficient** - Upload to insights in seconds with minimal clicks
2. **Trustworthy** - Clear data quality indicators and transparent metric calculations
3. **Actionable** - Every visualization leads to exportable action lists

**Complexity Level**: Light Application (multiple features with basic state)
- CSV parsing, column mapping, metrics computation, multiple views (dashboard, team trends, action center, comparison), and multi-format export functionality - all client-side without backend dependencies.

## Essential Features

### 1. CSV Import with Drag-and-Drop
- **Functionality**: Accept CSV files via drag-drop or file picker, parse in-browser, auto-detect headers
- **Purpose**: Zero-friction data ingestion without server dependencies
- **Trigger**: User drops file or clicks upload area
- **Progression**: Drop file → Parse headers → Auto-match or manual mapping → Validate → Process
- **Success criteria**: CSV parsed and validated within 2 seconds for files under 10MB

### 2. CSV Comparison Mode (NEW)
- **Functionality**: Upload two CSVs (baseline and current) to compare metrics over time
- **Purpose**: Track adoption progress and identify trends between reporting periods
- **Trigger**: Toggle to "Compare Two CSVs" mode in upload area
- **Progression**: Select baseline CSV → Select current CSV → Compare → View changes
- **Features**:
  - Side-by-side metric comparison with change indicators
  - User status change tracking (new, removed, became active, became dormant)
  - Comparison insights auto-generated
  - Visual comparison charts
- **Success criteria**: Comparison completed and insights displayed within 3 seconds

### 3. Column Mapping Interface
- **Functionality**: When headers don't match expected patterns, present mapping UI with department/team field
- **Purpose**: Handle varied CSV exports from different Copilot data sources
- **Trigger**: Headers fail auto-detection confidence threshold
- **Progression**: Show detected columns → User maps to required fields (including optional department) → Confirm → Process
- **Success criteria**: User can complete mapping in under 30 seconds

### 4. Data Quality Warnings
- **Functionality**: Surface issues like missing dates, unknown surfaces, duplicate users
- **Purpose**: Build trust by being transparent about data limitations
- **Trigger**: Automatically after CSV processing
- **Progression**: Scan data → Categorize issues → Display warning badges on KPIs → Detail in Action Center
- **Success criteria**: All quality issues visible without hiding raw data problems

### 5. KPI Dashboard Tiles
- **Functionality**: Display Total Seats, Active (30d), Inactive (30+d), Dormant (60+d), Auth-but-inactive
- **Purpose**: Instant adoption health snapshot for executives
- **Trigger**: After successful CSV processing
- **Progression**: View tiles → Hover for formula tooltips → Click to filter Action Center
- **Success criteria**: Key metrics comprehensible in under 10 seconds

### 6. Activity Distribution Chart
- **Functionality**: Bar chart showing users bucketed by days since last activity (0-7, 8-14, 15-30, 31-60, 60+)
- **Purpose**: Visualize adoption curve and identify drop-off patterns
- **Trigger**: Rendered on dashboard after processing
- **Progression**: View chart → Hover bars for counts → Click to filter users
- **Success criteria**: Distribution pattern immediately visible

### 7. Copilot Surface Distribution Chart
- **Functionality**: Bar chart showing usage across Chat, IDE, CLI, GitHub.com, Unknown
- **Purpose**: Understand which Copilot experiences drive adoption
- **Trigger**: Rendered on dashboard after processing
- **Progression**: View chart → Identify dominant surfaces → Plan targeted enablement
- **Success criteria**: Surface breakdown clear at a glance

### 8. Insights & Narrative Section
- **Functionality**: Auto-generated plain-language insights about adoption health, including team-level trends
- **Purpose**: Provide executive-ready talking points
- **Trigger**: Generated after metrics computation
- **Progression**: Read key findings → Copy insights → Use in reports
- **Success criteria**: 3-5 actionable insights generated automatically

### 9. Team Trend Comparison
- **Functionality**: Compare adoption metrics across departments/teams with trend indicators
- **Purpose**: Identify high-performing and struggling teams for targeted interventions
- **Trigger**: Navigate to Teams tab (visible when department data is present)
- **Progression**: View comparison chart → Sort by size/active rate/trend → Select team for details → View radar analysis
- **Features**:
  - Horizontal bar chart comparing active rates across teams
  - Team cards with trend indicators (improving, stable, declining)
  - Detailed team view with activity distribution and radar chart
  - Team insights summary showing top/bottom performers
- **Success criteria**: Identify teams needing attention in under 15 seconds

### 10. Action Center Lists
- **Functionality**: Filterable tables for Reclaim, Enablement, and Data Quality cohorts with team filtering
- **Purpose**: Turn insights into specific user-level actions
- **Trigger**: Navigate to Actions tab or click KPI tile
- **Progression**: Select cohort → Filter by team → Filter/sort → Select users → Export CSV
- **Success criteria**: Find and export target users in under 30 seconds

### 11. Multi-Format Export (ENHANCED)
- **Functionality**: Export cohort CSVs, dashboard PNG snapshot, and PDF reports
- **Purpose**: Enable reporting workflows and license reclamation processes
- **Trigger**: Click export dropdown in Dashboard
- **Export options**:
  - PNG: Visual snapshot of dashboard for slides
  - PDF: Formatted report with summary metrics and dashboard visualization
  - CSV: User lists for each cohort with all data
- **Success criteria**: Exports complete in under 3 seconds

## Edge Case Handling

- **Empty CSV**: Display friendly message with sample CSV format guidance
- **Malformed rows**: Skip with warning count, process valid rows
- **All users dormant**: Show appropriate messaging, emphasize enablement actions
- **No authentication data**: Hide auth-related KPIs gracefully, adjust insights
- **No department data**: Hide Teams tab, show standard dashboard
- **Single department**: Show Teams tab but note limited comparison value
- **Duplicate users**: Dedupe by identifier, show warning count
- **Future dates**: Flag as data quality issue, exclude from calculations
- **Very large files**: Show progress indicator, process in chunks if needed
- **Comparison with mismatched columns**: Require both files to have auto-detectable required columns

## Design Direction

The design matches GitHub's visual language - clean, professional, and utilitarian. Dark header navigation with GitHub logo, neutral content areas, and semantic colors for status indication. The interface communicates precision and reliability, fitting seamlessly into the GitHub ecosystem.

## Color Selection

GitHub-inspired neutral palette with semantic accent colors.

- **Primary Color**: `oklch(0.45 0.16 145)` - GitHub Copilot green for primary actions
- **Secondary Colors**: 
  - `oklch(0.965 0.005 265)` - Light gray for backgrounds
  - `oklch(0.45 0.02 265)` - Medium gray for muted text
- **Accent Colors**:
  - Success/Active: `oklch(0.55 0.16 145)` - Green (#2da44e inspired)
  - Warning/At Risk: `oklch(0.70 0.15 70)` - Amber (#d29922 inspired)
  - Danger/Dormant: `oklch(0.55 0.18 25)` - Coral red (#f85149 inspired)
  - Info: `oklch(0.55 0.15 250)` - Blue (#54aeff inspired)
  - Purple: `oklch(0.55 0.18 290)` - GitHub purple (#8957e5 inspired)
- **Header**: `oklch(0.16 0.02 265)` - Dark GitHub header background
- **Foreground/Background Pairings**:
  - Background (`oklch(0.985 0 0)`): Foreground (`oklch(0.13 0.02 265)`) - Ratio 15:1 ✓
  - Card (`oklch(1 0 0)`): Card-foreground (`oklch(0.13 0.02 265)`) - Ratio 16:1 ✓
  - Primary (`oklch(0.45 0.16 145)`): Primary-foreground (`oklch(1 0 0)`) - Ratio 7:1 ✓

## Font Selection

Technical, readable typefaces consistent with GitHub's typography.

- **Primary Font**: Inter - Clean, highly legible for data-heavy interfaces
- **Monospace Font**: JetBrains Mono - For user identifiers and technical values

**Typographic Hierarchy**:
- H1 (Page Title): Inter SemiBold/20px/tracking-tight
- H2 (Section Header): Inter Medium/14px
- H3 (Card Title): Inter Medium/14px
- Body: Inter Regular/14px
- Caption/Label: Inter Medium/12px or 10px
- Data Values: JetBrains Mono Regular/12px
- KPI Numbers: Inter SemiBold/24px

## Animations

Animations serve functional feedback, not decoration. Subtle and fast.

- File drop zone: Gentle highlight on drag-over
- KPI tiles: Quick fade-in stagger (50ms intervals)
- Charts: Bar growth animation (400ms)
- Tab transitions: Cross-fade (150ms)
- Export buttons: Brief loading spinner
- Cards: Subtle hover shadow

## Component Selection

**Components**:
- `Card` - KPI tiles and chart containers with border-left accents
- `Tabs` - Overview/Teams/Actions navigation
- `Table` - Action center user lists
- `Button` - Primary/ghost variants for actions
- `Badge` - Status indicators with semantic colors
- `Tooltip` - KPI formula explanations
- `Select` - Filtering dropdowns
- `DropdownMenu` - Export options
- `Alert` - Data quality warnings
- `Input` - Search field

**Customizations**:
- GitHub-style dark header with Octocat logo
- DropZone with single/compare mode toggle
- KPICard with left border color accents
- ComparisonDashboard for period-over-period analysis

**States**:
- Buttons: Default → Hover (darken) → Active (scale 98%)
- Table rows: Default → Hover (bg-muted/30)
- Cards: Default → Hover (subtle shadow)
- Tabs: Default → Active (underline)

**Icon Selection** (Phosphor):
- Upload: `CloudArrowUp`
- Export: `Image`, `FilePdf`, `DownloadSimple`
- Navigation: `House`, `GitBranch`
- Status: `CheckCircle`, `Warning`, `WarningCircle`
- Actions: `ArrowCounterClockwise`, `Funnel`, `MagnifyingGlass`
- Trends: `TrendUp`, `TrendDown`, `Minus`

**Spacing**:
- Page padding: `px-4 sm:px-6`
- Card padding: `p-4`
- Grid gap: `gap-3` or `gap-4`
- Section spacing: `space-y-5`

**Mobile**:
- Responsive grid (2 cols → 3 cols → 5 cols for KPIs)
- Stacked charts on smaller screens
- Full-width drop zone
- Collapsible navigation
