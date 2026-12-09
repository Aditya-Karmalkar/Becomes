"use client";

import React, { useState } from "react";
import { Download } from "lucide-react";
import { ALL_FIXTURES } from "@/engine/generation/fixtures";
import { triggerBrowserZipDownload } from "@/engine/export/projectExporter";
import { CompositionalRenderer } from "@/engine/rendering/CompositionalRenderer";
import { SessionProviderV2 } from "@/engine/state/sessionStore";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";

export function DesignLabClient({ trialSpecs = [], initialSiteId }: {
  trialSpecs?: SiteSpecV2[];
  initialSiteId?: string;
}) {
  const fixtures = [...trialSpecs, ...ALL_FIXTURES];
  const [selectedId, setSelectedId] = useState(initialSiteId ?? fixtures[0].siteId);
  const activeFixture = fixtures.find((f) => f.siteId === selectedId) ?? fixtures[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="border-b border-slate-800 bg-slate-900 px-5 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-300">
            DEV DESIGN LAB
          </span>
          <span className="text-xs text-slate-400">
            Interactive Surface & Reference Component Gallery
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {fixtures.map((fixture) => {
            const active = fixture.siteId === activeFixture.siteId;
            return (
              <button
                key={fixture.siteId}
                type="button"
                onClick={() => setSelectedId(fixture.siteId)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sky-500 text-slate-950"
                    : "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {fixture.brandName} ({fixture.diagnostics?.model.split("/").pop() ?? fixture.surfaceMode})
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => triggerBrowserZipDownload(activeFixture)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export ZIP
          </button>
        </div>
      </div>

      <SessionProviderV2
        key={activeFixture.siteId}
        spec={activeFixture}
        syncBrowserHistory={false}
      >
        <CompositionalRenderer sectionPickerActive={false} />
      </SessionProviderV2>
    </div>
  );
}
