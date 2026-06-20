"use client";

import { useState, type KeyboardEvent, type ChangeEvent } from "react";
import { X } from "lucide-react";

interface TagInputProps {
  name: string;
  label: string;
  defaultValue?: string[];
  placeholder?: string;
  error?: string;
  /** Optional callback when tags change. */
  onChange?: (tags: string[]) => void;
}

/**
 * Tag input component — type to add tags, Enter/comma to confirm,
 * Backspace to remove last tag. Tags displayed as chips.
 */
export function TagInput({
  name,
  label,
  defaultValue = [],
  placeholder = "Type and press Enter to add...",
  error,
  onChange,
}: TagInputProps) {
  const [tags, setTags] = useState<string[]>(defaultValue);
  const [input, setInput] = useState("");

  /** Update tags and notify parent. */
  function setTagsAndNotify(newTags: string[]) {
    setTags(newTags);
    onChange?.(newTags);
  }

  function addTag(value: string) {
    const trimmed = value.trim().toLowerCase();
    if (trimmed && !tags.includes(trimmed)) {
      setTagsAndNotify([...tags, trimmed]);
    }
    setInput("");
  }

  function removeTag(index: number) {
    setTagsAndNotify(tags.filter((_, i) => i !== index));
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
    }
    if (e.key === "Backspace" && !input && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  }

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    // If user types a comma, add the tag immediately
    if (e.target.value.endsWith(",")) {
      addTag(e.target.value.slice(0, -1));
    } else {
      setInput(e.target.value);
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-gray-900 mb-1">
        {label}
      </label>

      {/* Tag chips */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {tags.map((tag, i) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 rounded-md bg-[var(--admin-accent)]/10 border border-[var(--admin-accent)]/20
                         px-2 py-0.5 text-xs font-medium text-blue-600"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(i)}
                className="text-blue-600/50 hover:text-blue-600 transition-colors"
                aria-label={`Remove tag ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <input
        type="text"
        value={input}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="block w-full rounded-md border border-[var(--admin-border)] px-3 py-2 text-sm
                   text-gray-900 shadow-sm placeholder:text-gray-400 focus:outline-none
                   focus:ring-2 focus:ring-[var(--admin-accent)]/20 focus:border-[var(--admin-accent)]"
      />

      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}

      {/* Hidden inputs for form submission */}
      {tags.map((tag, i) => (
        <input key={`${name}-${i}`} type="hidden" name={`${name}[]`} value={tag} />
      ))}
    </div>
  );
}
