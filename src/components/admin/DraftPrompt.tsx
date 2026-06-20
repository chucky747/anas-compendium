"use client";

import { AlertTriangle, Undo2, X } from "lucide-react";

interface DraftPromptProps {
  /** Whether the prompt is visible */
  open: boolean;
  /** Called when user clicks "Load Draft" */
  onLoad: () => void;
  /** Called when user clicks "Discard" */
  onDiscard: () => void;
}

/**
 * Modal prompt shown when a saved draft is detected.
 * Offers to load or discard the draft before showing the empty form.
 */
export function DraftPrompt({ open, onLoad, onDiscard }: DraftPromptProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 p-6">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900">
              Unsaved Draft Found
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              You have an unsaved draft from a previous session. Would you like
              to continue where you left off?
            </p>
          </div>
        </div>
        <div className="mt-5 flex gap-3 justify-end">
          <button
            type="button"
            onClick={onDiscard}
            className="inline-flex items-center gap-1.5 rounded-md border border-gray-300 px-3 py-2 text-sm
                       font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            <X className="h-4 w-4" />
            Discard
          </button>
          <button
            type="button"
            onClick={onLoad}
            className="inline-flex items-center gap-1.5 rounded-md bg-[var(--admin-accent)] px-4 py-2 text-sm
                       font-medium text-white hover:bg-[var(--admin-accent-hover)] transition-colors"
          >
            <Undo2 className="h-4 w-4" />
            Load Draft
          </button>
        </div>
      </div>
    </div>
  );
}
