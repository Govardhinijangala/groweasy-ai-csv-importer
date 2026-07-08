"use client";

import React, { useState } from "react";
import { DropZone } from "@/components/DropZone";
import { PreviewTable } from "@/components/PreviewTable";
import { ResultsTable } from "@/components/ResultsTable";
import { ProcessingProgress } from "@/components/ProcessingProgress";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { previewCSV, importCSV } from "@/lib/api";
import { ImportResult, ImportStep, PreviewData } from "@/types";
import { AlertCircle, ArrowLeft, Brain, FileSpreadsheet } from "lucide-react";

export default function Home() {
  const [step, setStep] = useState<ImportStep>("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>("");

  async function handleFileSelect(file: File) {
    setSelectedFile(file);
    setError("");
    setIsLoading(true);

    try {
      const data = await previewCSV(file);
      setPreviewData(data);
      setStep("preview");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to parse CSV. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleConfirmImport() {
    if (!selectedFile) return;
    setError("");
    setStep("processing");
    setIsProcessing(true);

    try {
      const result = await importCSV(selectedFile);
      setImportResult(result);
      setStep("results");
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Import failed. Please try again.";
      setError(msg);
      setStep("preview");
    } finally {
      setIsProcessing(false);
    }
  }

  function handleReset() {
    setStep("upload");
    setSelectedFile(null);
    setPreviewData(null);
    setImportResult(null);
    setError("");
    setIsLoading(false);
    setIsProcessing(false);
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-primary/10 p-1.5">
              <Brain className="h-5 w-5 text-primary" />
            </div>
            <span className="font-semibold text-foreground">AI CSV Importer</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        {/* Step indicator */}
        <StepIndicator currentStep={step} />

        {/* Error banner */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Step: Upload */}
        {step === "upload" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileSpreadsheet className="h-5 w-5" />
                Upload CSV File
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DropZone onFileSelect={handleFileSelect} isLoading={isLoading} />
              {isLoading && (
                <p className="mt-4 text-center text-sm text-muted-foreground animate-pulse">
                  Parsing CSV...
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step: Preview */}
        {step === "preview" && previewData && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Preview — {previewData.total} rows detected</CardTitle>
                <Button variant="ghost" size="sm" onClick={handleReset}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Upload new file
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <PreviewTable data={previewData} />
              <div className="flex justify-end">
                <Button onClick={handleConfirmImport} size="lg" className="gap-2">
                  <Brain className="h-4 w-4" />
                  Confirm Import
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step: Processing */}
        {step === "processing" && (
          <ProcessingProgress isActive={isProcessing} />
        )}

        {/* Step: Results */}
        {step === "results" && importResult && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Import Complete</CardTitle>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  <ArrowLeft className="h-4 w-4 mr-1" /> Import another
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <ResultsTable result={importResult} />
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

function StepIndicator({ currentStep }: { currentStep: ImportStep }) {
  const steps: { id: ImportStep; label: string }[] = [
    { id: "upload", label: "Upload" },
    { id: "preview", label: "Preview" },
    { id: "processing", label: "Processing" },
    { id: "results", label: "Results" },
  ];

  const currentIndex = steps.findIndex((s) => s.id === currentStep);

  return (
    <nav aria-label="Import progress steps">
      <ol className="flex items-center gap-0">
        {steps.map((step, idx) => {
          const isDone = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <React.Fragment key={step.id}>
              <li className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                    isDone
                      ? "bg-primary text-primary-foreground"
                      : isCurrent
                      ? "bg-primary/20 text-primary ring-2 ring-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isDone ? "✓" : idx + 1}
                </div>
                <span
                  className={`text-sm hidden sm:inline ${
                    isCurrent
                      ? "font-semibold text-foreground"
                      : isDone
                      ? "text-muted-foreground"
                      : "text-muted-foreground/50"
                  }`}
                >
                  {step.label}
                </span>
              </li>
              {idx < steps.length - 1 && (
                <div
                  className={`flex-1 mx-2 h-0.5 transition-colors ${
                    idx < currentIndex ? "bg-primary" : "bg-border"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
