/**
 * CardsBlockConfig — Edit form for Cards block (story/item grid by ID).
 * Uses a search input to find and select content by title.
 */
"use client";

import { useState, useEffect, useCallback } from "react";
import { Trash2 } from "lucide-react";
import type { CardsBlockData } from "@/lib/blocks";

interface CardsBlockConfigProps {
  data: CardsBlockData;
  onChange: (data: Record<string, unknown>) => void;
}

interface SearchResult {
  id: number;
  title: string;
}

export function CardsBlockConfig({ data, onChange }: CardsBlockConfigProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<SearchResult[]>([]);

  const ids = data.ids || [];
  const cardType = (data.type as string) || "items";

  // Fetch selected items on mount
  useEffect(() => {
    if (ids.length === 0) return;
    fetch(`/admin/api/search?ids=${ids.join(",")}&type=${cardType}`)
      .then((r) => r.json())
      .then((data) => setSelected(data.results || []))
      .catch(() => {});
  }, [ids.join(","), cardType]);

  // Debounced search
  useEffect(() => {
    if (!query || query.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/admin/api/search?q=${encodeURIComponent(query)}&type=${cardType}`)
        .then((r) => r.json())
        .then((data) => setResults(data.results || []))
        .catch(() => {})
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [query, cardType]);

  const addCard = useCallback(
    (item: SearchResult) => {
      if (ids.includes(item.id)) return;
      onChange({ ids: [...ids, item.id] });
      setSelected((prev) => [...prev, item]);
      setQuery("");
      setResults([]);
    },
    [ids, onChange],
  );

  const removeCard = useCallback(
    (id: number) => {
      onChange({ ids: ids.filter((i: number) => i !== id) });
      setSelected((prev) => prev.filter((s) => s.id !== id));
    },
    [ids, onChange],
  );

  return (
    <div className="space-y-4">
      {/* Type selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Content Type</label>
        <div className="flex gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="cards-type"
              checked={cardType === "stories"}
              onChange={() => onChange({ type: "stories" })}
              className="text-[var(--admin-accent)]"
            />
            <span className="text-sm text-gray-700">Stories</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name="cards-type"
              checked={cardType === "items"}
              onChange={() => onChange({ type: "items" })}
              className="text-[var(--admin-accent)]"
            />
            <span className="text-sm text-gray-700">Items (Dolls & Crochet)</span>
          </label>
        </div>
      </div>

      {/* Search input */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Search {cardType === "stories" ? "Stories" : "Items"}
        </label>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${cardType} by title...`}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-accent)] focus:border-transparent"
        />
        {loading && <p className="text-xs text-gray-400 mt-1">Searching...</p>}
        {results.length > 0 && (
          <div className="mt-1 bg-white border border-gray-200 rounded-md shadow-sm max-h-40 overflow-y-auto">
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => addCard(item)}
                disabled={ids.includes(item.id)}
                className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {item.title}
                {ids.includes(item.id) && <span className="text-xs text-gray-400 ml-2">(added)</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected cards */}
      {selected.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-gray-700">{selected.length} selected</p>
          {selected.map((item) => (
            <div key={item.id} className="flex items-center justify-between bg-white rounded-md border border-gray-200 px-3 py-2">
              <span className="text-sm text-gray-700">{item.title}</span>
              <button
                type="button"
                onClick={() => removeCard(item.id)}
                className="text-gray-400 hover:text-red-500 transition-colors p-1"
                aria-label={`Remove ${item.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
