import { useState, useCallback, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { DropZone } from '@/components/DropZone';
import { ColumnMapper } from '@/components/ColumnMapper';
import { Dashboard } from '@/components/Dashboard';
import { ThemeToggle } from '@/components/ThemeToggle';
import { parseCSV, autoDetectColumns, isMappingComplete, getMappingConfidence } from '@/lib/csv-parser';
import { processData } from '@/lib/data-processor';
import { generateSampleCSV, getSampleMapping } from '@/lib/sample-data';
import type { ParsedCSV, ColumnMapping, ProcessedData } from '@/lib/types';

type AppState = 'upload' | 'mapping' | 'dashboard';

function App() {
  const [state, setState] = useState<AppState>('dashboard');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedCSV, setParsedCSV] = useState<ParsedCSV | null>(null);
  const [mapping, setMapping] = useState<ColumnMapping | null>(null);
  const [processedData, setProcessedData] = useState<ProcessedData | null>(null);
  const [dataSourceName, setDataSourceName] = useState<string>('Sample Data');

  useEffect(() => {
    const sampleCSV = generateSampleCSV();
    const sampleMapping = getSampleMapping();
    const data = processData(sampleCSV, sampleMapping);
    setParsedCSV(sampleCSV);
    setProcessedData(data);
    setDataSourceName('Sample Data');
  }, []);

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
        const data = processData(csv, detectedMapping);
        setProcessedData(data);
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
  }, []);

  const handleMappingConfirm = useCallback((confirmedMapping: ColumnMapping) => {
    if (!parsedCSV) return;

    setIsProcessing(true);
    try {
      const data = processData(parsedCSV, confirmedMapping);
      setProcessedData(data);
      setState('dashboard');
    } catch (err) {
      setError('Failed to process data with the selected mapping.');
      console.error(err);
      setState('upload');
    } finally {
      setIsProcessing(false);
    }
  }, [parsedCSV]);

  const handleMappingCancel = useCallback(() => {
    setParsedCSV(null);
    setMapping(null);
    setDataSourceName('Sample Data');
    setState('upload');
  }, []);

  const handleReset = useCallback(() => {
    const sampleCSV = generateSampleCSV();
    const sampleMapping = getSampleMapping();
    const data = processData(sampleCSV, sampleMapping);
    setParsedCSV(sampleCSV);
    setMapping(null);
    setProcessedData(data);
    setError(null);
    setDataSourceName('Sample Data');
    setState('upload');
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <svg
              className="w-8 h-8"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.17 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.604-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0112 6.836c.85.004 1.705.114 2.504.336 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.167 22 16.418 22 12c0-5.523-4.477-10-10-10z"
                fill="currentColor"
              />
            </svg>
            <span className="font-semibold text-lg">Copilot Usage Analyzer</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state === 'upload' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <DropZone
              onFileSelect={handleFileSelect}
              isProcessing={isProcessing}
              error={error}
            />
          </div>
        )}

        {state === 'mapping' && parsedCSV && mapping && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <ColumnMapper
              csv={parsedCSV}
              initialMapping={mapping}
              onConfirm={handleMappingConfirm}
              onCancel={handleMappingCancel}
            />
          </div>
        )}

        {state === 'dashboard' && processedData && (
          <Dashboard data={processedData} onReset={handleReset} dataSourceName={dataSourceName} />
        )}
      </main>

      <Toaster position="bottom-right" />
    </div>
  );
}

export default App;
