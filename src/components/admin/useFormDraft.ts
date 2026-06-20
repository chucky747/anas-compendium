"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface UseFormDraftOptions {
  /** Unique key for localStorage (e.g., "admin:story:new") */
  storageKey: string;
  /** Called when draft is successfully restored — returns saved values */
  onRestore?: (values: Record<string, string>) => void;
}

interface UseFormDraftReturn {
  /** True when a saved draft exists and user hasn't decided yet */
  hasDraft: boolean;
  /** Call to accept and load the draft */
  loadDraft: () => Record<string, string> | null;
  /** Call to discard the saved draft */
  discardDraft: () => void;
  /** Register the form element so unmount/beforeunload can access it. Call on mount. */
  registerForm: (formElement: HTMLFormElement | null) => void;
  /** Save the current form state to localStorage */
  saveDraft: (formElement: HTMLFormElement | null) => void;
  /** Clear the saved draft (call after successful submission) */
  clearDraft: () => void;
}

/**
 * Hook for localStorage-based form draft autosave.
 *
 * - On mount: checks for an existing draft and exposes hasDraft.
 * - On beforeunload: auto-saves current form fields.
 * - Provides loadDraft/discardDraft for the restore prompt.
 * - Provides saveDraft/clearDraft for manual control.
 */
export function useFormDraft({ storageKey, onRestore }: UseFormDraftOptions): UseFormDraftReturn {
  const [hasDraft, setHasDraft] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);
  // Ref mirroring hasDraft so the unmount cleanup can check it without stale closure
  const hasDraftRef = useRef(false);
  hasDraftRef.current = hasDraft;

  // Check for existing draft on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
          setHasDraft(true);
        }
      }
    } catch {
      // Ignore corrupt data
    }
  }, [storageKey]);

  /** Extract form fields and save to localStorage, filtering out RSC internal fields */
  const saveToStorage = useCallback(
    (form: HTMLFormElement, key: string) => {
      const fd = new FormData(form);
      const values: Record<string, string> = {};
      for (const [k, v] of fd.entries()) {
        // Skip React Server Component internal fields
        if (k.startsWith("$ACTION_")) continue;
        if (typeof v === "string" && v.trim()) {
          values[k] = v;
        }
      }
      if (Object.keys(values).length > 0) {
        try {
          localStorage.setItem(key, JSON.stringify(values));
        } catch {
          // Storage full — silently fail
        }
      }
    },
    [],
  );

  // Auto-save on browser tab close / refresh (beforeunload fires for hard navigation)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (formRef.current && !hasDraftRef.current) {
        saveToStorage(formRef.current, storageKey);
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [storageKey, saveToStorage]);

  // Auto-save on client-side navigation (Next.js soft nav doesn't fire beforeunload).
  // The cleanup function runs when the component unmounts, which happens on route change.
  // Skip if the draft prompt is showing — don't overwrite an existing draft with an empty form.
  useEffect(() => {
    return () => {
      if (formRef.current && !hasDraftRef.current) {
        saveToStorage(formRef.current, storageKey);
      }
    };
  }, [storageKey, saveToStorage]);

  /** Store the form element reference without saving (call on mount so unmount can save) */
  const registerForm = useCallback(
    (formElement: HTMLFormElement | null) => {
      formRef.current = formElement;
    },
    [],
  );

  const saveDraft = useCallback(
    (formElement: HTMLFormElement | null) => {
      if (formElement) {
        formRef.current = formElement;
        saveToStorage(formElement, storageKey);
      }
    },
    [storageKey, saveToStorage],
  );

  const loadDraft = useCallback(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const values = JSON.parse(raw);
        if (values && typeof values === "object") {
          setHasDraft(false);
          onRestore?.(values);
          return values as Record<string, string>;
        }
      }
    } catch {
      // Ignore
    }
    return null;
  }, [storageKey, onRestore]);

  const discardDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setHasDraft(false);
  }, [storageKey]);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
    setHasDraft(false);
  }, [storageKey]);

  return { hasDraft, loadDraft, discardDraft, registerForm, saveDraft, clearDraft };
}
