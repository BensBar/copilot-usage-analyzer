import { useState, useCallback, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { DropZone } from '@/components/DropZone';
import { ColumnMapper } from '@/components/ColumnMapper';
import { Dashboard } from '@/components/Dashboard';
import { ComparisonDashboard } from '@/components/ComparisonDashboard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ThresholdSettings } from '@/components/ThresholdSettings';
import { parseCSV, autoDetectColumns, isMappingComplete, getMappingConfidence } from '@/lib/csv-parser';
import { processData } from '@/lib/data-processor';
import { compareDatasets } from '@/lib/comparison';
import { generateSampleCSV, getSampleMapping } from '@/lib/sample-data';
import type { ParsedCSV, ColumnMapping, ProcessedData, ComparisonData, ThresholdSettings as ThresholdSettingsType } from '@/lib/types';
import { DEFAULT_THRESHOLDS } from '@/lib/types';
import { Sparkle, GitBranch, House } from '@phosphor-icons/react';

type AppState = 'upload' | 'mapping' | 'dashboard' | 'comparison';

function App() {
  const [state, setState] = useState<AppState>('dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedCSV, setParsedCSV] = useState<ParsedCSV | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [processedData, setProcessedData] = useState<ProcessedData | null>(null);
  const [comparisonData, setComparisonData] = useState<ComparisonData | null>(null);
  const [dataSourceName, setDataSourceName] = useState<string>('Sample Data');
  const [thresholds, setThresholds] = useState<ThresholdSettingsType>(DEFAULT_THRESHOLDS);
  const [currentMapping, setCurrentMapping] = useState<ColumnMapping | null>(null);

  useEffect(() => {
    const sampleCSV = generateSampleCSV();
    const sampleMapping = getSampleMapping();
    const data = processData(sampleCSV, sampleMapping, thresholds);
    setParsedCSV(sampleCSV);
    setCurrentMapping(sampleMapping);
    setProcessedData(data);
    setDataSourceName('Sample Data');
  }, []);

  const handleThresholdChange = useCallback((newThresholds: ThresholdSettingsType) => {
    setThresholds(newThresholds);
    if (parsedCSV && currentMapping) {
      const data = processData(parsedCSV, currentMapping, newThresholds);
      setProcessedData(data);
    }
  }, [parsedCSV, currentMapping]);

  const handleFileSelect = useCallback(async (file: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      const text = await file.text();
      const csv = parseCSV(text);

      if (csv.rows.length === 0) {
        setError('CSV file is empty or has no data rows');
        setIsProcessing(false);
        return;
      }

      setParsedCSV(csv);
      setDataSourceName(file.name);

      const detectedMapping = autoDetectColumns(csv.headers);
      const confidence = getMappingConfidence(detectedMapping);

      if (isMappingComplete(detectedMapping) && confidence >= 80) {
        const data = processData(csv, detectedMapping, thresholds);
        setProcessedData(data);
        setCurrentMapping(detectedMapping);
        setComparisonData(null);
        setState('dashboard');
      } else {
        setMapping(detectedMapping);
        setState('mapping');
      }
    } catch (err) {
      setError('Failed to parse CSV file. Please check the format.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }, [thresholds]);

  const handleCompareFiles = useCallback(async (baselineFile: File, currentFile: File) => {
    setIsProcessing(true);
    setError(null);

    try {
      const [baselineText, currentText] = await Promise.all([
        baselineFile.text(),
        currentFile.text()
      ]);

      const baselineCSV = parseCSV(baselineText);
      const currentCSV = parseCSV(currentText);

      if (baselineCSV.rows.length === 0 || currentCSV.rows.length === 0) {
        setError('One or both CSV files are empty');
        setIsProcessing(false);
        return;
      }

      const baselineMapping = autoDetectColumns(baselineCSV.headers);
      const detectedCurrentMapping = autoDetectColumns(currentCSV.headers);

      if (!isMappingComplete(baselineMapping) || !isMappingComplete(detectedCurrentMapping)) {
        setError('Could not auto-detect required columns in one or both files');
        setIsProcessing(false);
        return;
      }

      const baselineData = processData(baselineCSV, baselineMapping, thresholds);
      const currentData = processData(currentCSV, detectedCurrentMapping, thresholds);

      const comparison = compareDatasets(
        baselineData,
        currentData,
        baselineFile.name,
        currentFile.name
      );

      setComparisonData(comparison);
      setProcessedData(currentData);
      setCurrentMapping(detectedCurrentMapping);
      setDataSourceName(`Comparison: ${baselineFile.name} → ${currentFile.name}`);
      setState('comparison');
    } catch (err) {
      setError('Failed to compare CSV files. Please check the format.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  }, [thresholds]);

  const handleMappingConfirm = useCallback((confirmedMapping: ColumnMapping) => {
    if (!parsedCSV) return;

    setIsProcessing(true);
    try {
      const data = processData(parsedCSV, confirmedMapping, thresholds);
      setProcessedData(data);
      setCurrentMapping(confirmedMapping);
      setComparisonData(null);
      setState('dashboard');
    } catch (err) {
      setError('Failed to process data with the selected mapping.');
      console.error(err);
      setState('upload');
    } finally {
      setIsProcessing(false);
    }
  }, [parsedCSV, thresholds]);

  const handleMappingCancel = useCallback(() => {
    setParsedCSV(null);
    setMapping(null);
    setDataSourceName('Sample Data');
    setState('upload');
  }, []);

  const handleReset = useCallback(() => {
    const sampleCSV = generateSampleCSV();
    const sampleMapping = getSampleMapping();
    const data = processData(sampleCSV, sampleMapping, thresholds);
    setParsedCSV(sampleCSV);
    setMapping(null);
    setCurrentMapping(sampleMapping);
    setProcessedData(data);
    setComparisonData(null);
    setError(null);
    setDataSourceName('Sample Data');
    setState('upload');
  }, [thresholds]);

  const handleBackToDashboard = useCallback(() => {
    if (processedData) {
      setComparisonData(null);
      setState('dashboard');
    }
  }, [processedData]);

  return (
    <div className="min-h-screen bg-background">
      <header className="github-header border-b border-white/10 sticky top-0 z-50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a href="#" className="flex items-center gap-2 text-white hover:opacity-80 transition-opacity">
              <svg
                className="w-8 h-8"
                viewBox="0 0 24 24"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                />
              </svg>
            </a>
            <span className="text-white/40 text-lg font-light">/</span>
            <div className="flex items-center gap-2">
              <Sparkle className="w-5 h-5 text-white" weight="fill" />
              <span className="text-white font-semibold text-sm">Copilot Usage Analyzer</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-1">
            <NavLink
              active={state === 'upload'}
              onClick={() => setState('upload')}
              icon={<House className="w-4 h-4" weight="duotone" />}
            >
              Upload
            </NavLink>
            {processedData && (
              <NavLink
                active={state === 'dashboard'}
                onClick={handleBackToDashboard}
              >
                Dashboard
              </NavLink>
            )}
            {comparisonData && (
              <NavLink
                active={state === 'comparison'}
                onClick={() => setState('comparison')}
                icon={<GitBranch className="w-4 h-4" weight="duotone" />}
              >
                Comparison
              </NavLink>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <ThresholdSettings thresholds={thresholds} onChange={handleThresholdChange} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="border-b bg-gradient-to-r from-background via-copilot-green-light/10 to-background">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-lg bg-gradient-to-br from-copilot-green to-copilot-green/80 shadow-sm">
                <Sparkle className="w-6 h-6 text-white" weight="fill" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                  {state === 'comparison' ? 'Period Comparison' : 'Copilot Usage Analysis'}
                </h1>
                {processedData && state !== 'upload' && state !== 'mapping' && (
                  <p className="text-sm text-muted-foreground mt-1.5 font-medium">
                    {dataSourceName} • {processedData.metrics.totalSeats.toLocaleString()} seats analyzed
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
        {state === 'upload' && (
          <div className="flex flex-col items-center justify-center min-h-[55vh]">
            <DropZone
              onFileSelect={handleFileSelect}
              onCompareFiles={handleCompareFiles}
              isProcessing={isProcessing}
              error={error}
              showCompareMode
            />
          </div>
        )}

        {state === 'mapping' && parsedCSV && mapping && (
          <div className="flex flex-col items-center justify-center min-h-[55vh]">
            <ColumnMapper
              csv={parsedCSV}
              initialMapping={mapping}
              onConfirm={handleMappingConfirm}
              onCancel={handleMappingCancel}
            />
          </div>
        )}

        {state === 'dashboard' && processedData && (
          <Dashboard data={processedData} onReset={handleReset} dataSourceName={dataSourceName} thresholds={thresholds} />
        )}

        {state === 'comparison' && comparisonData && (
          <ComparisonDashboard comparison={comparisonData} thresholds={thresholds} />
        )}
      </main>

      <Toaster position="bottom-right" />
    </div>
  );
}

interface NavLinkProps {
  children: React.ReactNode;
  active?: boolean;
  onClick?: () => void;
  icon?: React.ReactNode;
}

function NavLink({ children, active, onClick, icon }: NavLinkProps) {
  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
        ${active 
          ? 'bg-white/10 text-white' 
          : 'text-white/70 hover:text-white hover:bg-white/5'
        }
      `}
    >
      {icon}
      {children}
    </button>
  );
}

export default App;
