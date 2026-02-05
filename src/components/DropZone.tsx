import { useState, useCallback, useRef } from 'react';
import { CloudArrowUp, CheckCircle, WarningCircle, FileCsv, ArrowsLeftRight, X } from '@phosphor-icons/react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

interface DropZoneProps {
  onFileSelect: (file: File) => void;
  onCompareFiles?: (baseline: File, current: File) => void;
  isProcessing: boolean;
  error: string | null;
  showCompareMode?: boolean;
}

type Mode = 'single' | 'compare';

export function DropZone({ onFileSelect, onCompareFiles, isProcessing, error, showCompareMode = true }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('single');
  const [baselineFile, setBaselineFile] = useState<File | null>(null);
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const baselineInputRef = useRef<HTMLInputElement>(null);
  const currentInputRef = useRef<HTMLInputElement>(null);

  const isValidFile = (file: File) => {
    return file.type === 'text/csv' || file.name.endsWith('.csv');
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (isValidFile(file)) {
        setFileName(file.name);
        onFileSelect(file);
      }
    }
  }, [onFileSelect]);

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFileName(files[0].name);
      onFileSelect(files[0]);
    }
  };

  const handleBaselineSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && isValidFile(files[0])) {
      setBaselineFile(files[0]);
    }
  };

  const handleCurrentSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && isValidFile(files[0])) {
      setCurrentFile(files[0]);
    }
  };

  const handleCompare = () => {
    if (baselineFile && currentFile && onCompareFiles) {
      onCompareFiles(baselineFile, currentFile);
    }
  };

  const clearComparison = () => {
    setBaselineFile(null);
    setCurrentFile(null);
    if (baselineInputRef.current) baselineInputRef.current.value = '';
    if (currentInputRef.current) currentInputRef.current.value = '';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      {showCompareMode && onCompareFiles && (
        <div className="flex items-center justify-center gap-2 mb-4">
          <Button
            variant={mode === 'single' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('single')}
            className="text-xs"
          >
            <FileCsv className="w-4 h-4 mr-1.5" />
            Single File
          </Button>
          <Button
            variant={mode === 'compare' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setMode('compare')}
            className="text-xs"
          >
            <ArrowsLeftRight className="w-4 h-4 mr-1.5" />
            Compare Two CSVs
          </Button>
        </div>
      )}

      {mode === 'single' ? (
        <>
          <div
            onClick={handleClick}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'relative border-2 border-dashed rounded-lg p-10 transition-all duration-200 cursor-pointer',
              'flex flex-col items-center justify-center gap-4',
              isDragging && 'border-copilot-green bg-copilot-green-light scale-[1.01]',
              !isDragging && !error && 'border-border hover:border-muted-foreground/50 hover:bg-muted/30',
              error && 'border-destructive bg-destructive/5',
              isProcessing && 'pointer-events-none opacity-70'
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".csv,text/csv"
              onChange={handleFileChange}
              className="hidden"
              id="csv-upload"
            />

            <AnimatePresence mode="wait">
              {isProcessing ? (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-3"
                >
                  <div className="w-10 h-10 border-2 border-copilot-green border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-muted-foreground">Processing {fileName}...</p>
                </motion.div>
              ) : error ? (
                <motion.div
                  key="error"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-3"
                >
                  <WarningCircle className="w-10 h-10 text-destructive" weight="duotone" />
                  <p className="text-sm text-destructive font-medium">{error}</p>
                  <p className="text-xs text-muted-foreground">Click or drop to try again</p>
                </motion.div>
              ) : fileName && !isDragging ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-3"
                >
                  <CheckCircle className="w-10 h-10 text-copilot-green" weight="duotone" />
                  <p className="text-sm font-medium text-foreground">{fileName}</p>
                  <p className="text-xs text-muted-foreground">Click or drop to replace</p>
                </motion.div>
              ) : (
                <motion.div
                  key="default"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="flex flex-col items-center gap-3"
                >
                  <CloudArrowUp
                    className={cn(
                      'w-10 h-10 transition-colors',
                      isDragging ? 'text-copilot-green' : 'text-muted-foreground'
                    )}
                    weight="duotone"
                  />
                  <div className="text-center">
                    <p className="text-sm font-medium text-foreground">
                      Drop your Copilot usage CSV here
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      or click to browse
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <p className="text-xs text-muted-foreground text-center mt-3">
            Supports CSV files. Expected columns: User login/email, Last activity date, Last surface (optional)
          </p>
        </>
      ) : (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div
              onClick={() => baselineInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-lg p-6 transition-all cursor-pointer',
                'flex flex-col items-center justify-center gap-2',
                baselineFile 
                  ? 'border-copilot-green/50 bg-copilot-green-light/30' 
                  : 'border-border hover:border-muted-foreground/50 hover:bg-muted/30'
              )}
            >
              <input
                ref={baselineInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleBaselineSelect}
                className="hidden"
              />
              <FileCsv className={cn('w-8 h-8', baselineFile ? 'text-copilot-green' : 'text-muted-foreground')} weight="duotone" />
              <div className="text-center">
                <p className="text-sm font-medium">Baseline (Before)</p>
                {baselineFile ? (
                  <p className="text-xs text-copilot-green truncate max-w-[180px]">{baselineFile.name}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Select older CSV</p>
                )}
              </div>
            </div>

            <div
              onClick={() => currentInputRef.current?.click()}
              className={cn(
                'border-2 border-dashed rounded-lg p-6 transition-all cursor-pointer',
                'flex flex-col items-center justify-center gap-2',
                currentFile 
                  ? 'border-copilot-green/50 bg-copilot-green-light/30' 
                  : 'border-border hover:border-muted-foreground/50 hover:bg-muted/30'
              )}
            >
              <input
                ref={currentInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCurrentSelect}
                className="hidden"
              />
              <FileCsv className={cn('w-8 h-8', currentFile ? 'text-copilot-green' : 'text-muted-foreground')} weight="duotone" />
              <div className="text-center">
                <p className="text-sm font-medium">Current (After)</p>
                {currentFile ? (
                  <p className="text-xs text-copilot-green truncate max-w-[180px]">{currentFile.name}</p>
                ) : (
                  <p className="text-xs text-muted-foreground">Select newer CSV</p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            {(baselineFile || currentFile) && (
              <Button variant="ghost" size="sm" onClick={clearComparison}>
                <X className="w-4 h-4 mr-1.5" />
                Clear
              </Button>
            )}
            <Button
              onClick={handleCompare}
              disabled={!baselineFile || !currentFile || isProcessing}
              className="min-w-[140px]"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Comparing...
                </>
              ) : (
                <>
                  <ArrowsLeftRight className="w-4 h-4 mr-1.5" />
                  Compare CSVs
                </>
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Upload two CSV files to compare adoption metrics and track user changes over time
          </p>
        </div>
      )}
    </motion.div>
  );
}
