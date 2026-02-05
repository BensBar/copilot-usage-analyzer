# Copilot Usage Analyzer

A browser-based dashboard that transforms GitHub Copilot usage CSV data into executive-ready insights, adoption visuals, and actionable user lists. Understand Copilot adoption health in under 60 seconds.

## Features

### CSV Import
- Drag-and-drop or file picker upload
- Auto-detection of column headers
- Manual column mapping for non-standard formats
- Built-in sample data to explore the dashboard

### CSV Comparison Mode
- Compare two CSVs (baseline vs current) to track adoption over time
- User status change tracking (new, removed, became active, became dormant)
- Side-by-side metric comparison with change indicators

### KPI Dashboard
- **Total Seats** - Total licensed users
- **Active** - Users active within the last 30 days
- **At Risk** - Users inactive for 31-60 days
- **Dormant** - Users inactive for 60+ days
- **Shelfware** - Authenticated but never used Copilot

### Visualizations
- **Activity Distribution** - Users bucketed by days since last activity
- **Surface Distribution** - Usage across Chat, IDE, CLI, and GitHub.com
- **Team Comparison** - Compare adoption rates across departments/teams

### Data Quality Alerts
- Missing activity dates
- Unknown surfaces
- Duplicate users
- Future dates

### Auto-Generated Insights
- Plain-language insights about adoption health
- Team-level trend analysis
- Actionable recommendations

### Action Center
- **Reclaim** - Dormant seats for license recovery
- **Enablement** - At-risk users needing intervention
- **Data Quality** - Users with data issues to investigate

### Export Options
- **PNG** - Dashboard snapshot for presentations
- **PDF** - Formatted report with metrics and visualizations
- **CSV** - User lists for each cohort

### Customization
- Configurable activity thresholds
- Light/dark theme toggle

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Radix UI components
- Recharts

## Privacy

All data processing happens entirely in your browser. No data is sent to any server.

## License

MIT License - see [LICENSE](LICENSE) for details.
