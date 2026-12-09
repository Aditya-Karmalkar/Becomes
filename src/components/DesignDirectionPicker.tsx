"use client";

import { useId, useState } from "react";
import { ArrowUpRight, Check, ChevronDown } from "lucide-react";
import { directionGroups, recommendGroup, type DirectionGroup } from "@/engine/design/directionLibrary";

const previewColors = {
  product: "bg-[#e6ebe9]",
  workflow: "bg-[#ede9fa]",
  editorial: "bg-[#e8ded2]",
  catalog: "bg-[#f3e8db]",
  record: "bg-[#e2ebf5]",
};

function DirectionPreview({ option }: { option: DirectionGroup["options"][number] }) {
  const { preview, headline, sections } = option;
  return (
    <div aria-hidden="true" className={`rounded-lg p-2.5 text-[#202322] ${previewColors[preview]}`}>
      <div className="overflow-hidden rounded-[5px] bg-[#fffefa]">
        <div className="flex items-center justify-between border-b border-black/10 px-2.5 py-1.5">
          <span className="h-1.5 w-6 rounded-sm bg-[#232826]" />
          <span className="h-[3px] w-9 rounded-full bg-black/15" />
        </div>
        <div className={`px-2.5 pt-2 ${preview === "product" ? "text-center" : ""}`}>
          <div className="text-[10px] leading-tight font-semibold">{headline}</div>
          {preview === "workflow" ? (
            <div className="mt-2 flex items-center gap-1 text-[6px] font-medium">
              {["Input", "Review", "Result"].map((step, index) => (
                <span key={step} className={`flex-1 rounded-sm p-1 text-center ${index === 1 ? "bg-[#553f8b] text-white" : "bg-[#ede9fa]"}`}>{step}</span>
              ))}
            </div>
          ) : preview === "editorial" ? (
            <div className="mt-2 grid grid-cols-[2fr_1fr] gap-1">
              <span className="h-9 rounded-sm bg-[#b6a18e]" />
              <span className="h-9 rounded-sm bg-[#eee4da]" />
            </div>
          ) : preview === "catalog" ? (
            <div className="mt-2 grid grid-cols-3 gap-1">
              {["bg-[#cfb299]", "bg-[#e7d5be]", "bg-[#b9c0ae]"].map((color) => (
                <div key={color}><div className={`h-6 rounded-sm ${color}`} /><div className="mt-1 h-0.5 w-3/5 bg-black/20" /></div>
              ))}
            </div>
          ) : (
            <div className={`mt-2 flex gap-1 rounded-sm border border-black/10 p-1 ${preview === "product" ? "bg-[#e6ebe9]" : "bg-[#e2ebf5]"}`}>
              {preview === "product" && <span className="w-4 rounded-sm bg-white/80" />}
              <div className="flex-1 space-y-0.5">
                {[0, 1, 2].map((row) => (
                  <div className="flex justify-between rounded-sm bg-white px-1 py-0.5" key={row}>
                    <span className="h-1 w-1/2 rounded-sm bg-black/15" /><span className="h-1 w-1/5 rounded-sm bg-black/10" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1 border-t border-black/10 px-2.5 py-1.5 text-[6px] font-semibold">
          {sections.map((section) => <span key={section}>{section}</span>)}
        </div>
      </div>
    </div>
  );
}

export function DesignDirectionPicker({ brief, selectedId, disabled, onSelect }: {
  brief: string;
  selectedId?: string;
  disabled: boolean;
  onSelect: (id: string, example: string) => void;
}) {
  const recommended = recommendGroup(brief);
  const [groupId, setGroupId] = useState<string>();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const group = directionGroups.find((item) => item.id === groupId) ?? recommended ?? directionGroups[0];
  return (
    <div className="mt-3 rounded-xl border border-black/15 bg-[#fffefa] text-[#202322]">
      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((value) => !value)} className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium">
        Explore design directions
        <ChevronDown aria-hidden="true" size={16} className={open ? "rotate-180" : undefined} />
      </button>
      <div id={panelId} hidden={!open} className="space-y-3 px-4 pb-4">
        <div className="flex flex-wrap gap-1.5" aria-label="Website type" role="group">
          {directionGroups.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={group.id === item.id}
              onClick={() => setGroupId(item.id)}
              className={`rounded-md border border-black/10 px-2 py-1 text-xs ${group.id === item.id ? "bg-[#262a28] text-white" : "bg-white"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="text-xs text-[#505750]">
          {group.id === recommended?.id ? "Suggested from your brief. " : ""}
          Layout previews show the opening and what follows.
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {group.options.map((option) => (
            <button
              type="button"
              key={option.id}
              disabled={disabled}
              aria-pressed={selectedId === option.id}
              onClick={() => onSelect(option.id, group.example)}
              className={`min-w-0 rounded-lg border bg-white p-2 text-left transition-colors hover:border-[#505750] disabled:opacity-60 ${selectedId === option.id ? "border-[#262a28]" : "border-black/15"}`}
            >
              <DirectionPreview option={option} />
              <span className="mt-2 flex items-center justify-between gap-2 px-1 text-xs font-semibold">
                {option.title}
                {selectedId === option.id ? <Check size={14} aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
              </span>
              <span className="mt-1 block px-1 text-xs leading-snug text-[#505750]">
                {option.sections.join(" → ")}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
