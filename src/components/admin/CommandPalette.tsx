"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { ALL_NAV_ITEMS, type AdminTab } from "./nav-config";

export function CommandPalette({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (tab: AdminTab) => void;
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  if (!open) return null;

  const filtered = ALL_NAV_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.group.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-24 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white text-carbon border-2 border-carbon shadow-[8px_8px_0px_#FF6A00] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-carbon/20">
          <Search className="w-4 h-4 text-carbon/50" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Перейти к разделу... (Cmd+K)"
            className="flex-1 text-sm font-mono focus:outline-none bg-transparent"
          />
          <button onClick={onClose} className="p-1 hover:bg-concrete cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="max-h-72 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-4 text-center font-mono text-xs text-carbon/60">
              Ничего не найдено
            </div>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onSelect(item.id);
                    onClose();
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 text-left font-mono text-xs hover:bg-acid transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 font-bold">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  <span className="text-[10px] uppercase text-carbon/60">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
