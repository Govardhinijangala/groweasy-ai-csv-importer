"use client";

import React, { useEffect, useState } from "react";
import { Progress } from "@/components/ui/progress";
import { Loader2, Brain } from "lucide-react";

interface ProcessingProgressProps {
  isActive: boolean;
}

const STAGES = [
  { label: "Uploading CSV...", min: 0, max: 20 },
  { label: "Parsing records...", min: 20, max: 35 },
  { label: "Sending to AI model...", min: 35, max: 60 },
  { label: "Mapping CRM fields...", min: 60, max: 85 },
  { label: "Finalizing import...", min: 85, max: 98 },
];

export function ProcessingProgress({ isActive }: ProcessingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!isActive) {
      setProgress(0);
      return;
    }

    // Simulate incremental progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 98) return 98;
        const increment = Math.random() * 3;
        return Math.min(98, prev + increment);
      });
    }, 800);

    return () => clearInterval(interval);
  }, [isActive]);

  const currentStage = STAGES.findLast((s) => progress >= s.min) || STAGES[0];

  if (!isActive) return null;

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div className="flex items-center gap-3">
        <div className="relative">
          <Brain className="h-6 w-6 text-primary" />
          <Loader2 className="absolute inset-0 h-6 w-6 animate-spin text-primary opacity-30" />
        </div>
        <div>
          <p className="font-semibold text-foreground">AI Processing</p>
          <p className="text-sm text-muted-foreground">{currentStage.label}</p>
        </div>
        <span className="ml-auto text-sm font-mono text-muted-foreground">
          {Math.round(progress)}%
        </span>
      </div>
      <Progress value={progress} className="h-2" />
      <p className="text-xs text-center text-muted-foreground">
        Mapping columns intelligently using Gemini AI — this may take a moment for large files
      </p>
    </div>
  );
}
