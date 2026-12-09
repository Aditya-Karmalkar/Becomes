"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent } from "react";
import { ArrowUp, ChevronDown, Command, Download, Minimize2, Redo2, RotateCcw, Target, Undo2, X, type LucideIcon } from "lucide-react";
import { ThinkingOrb } from "thinking-orbs";
import { chromeTargets, editableCopyFields, editTargetLabel, fieldTarget, listNodes, readNodeTarget, readTextField } from "@/engine/editing/editTargets";
import { triggerBrowserZipDownload } from "@/engine/export/projectExporter";
import type { SiteSpecV2 } from "@/engine/schemas/siteV2";
import { useSessionV2 } from "@/engine/state/sessionStore";
import "./generated-site-command-dock.css";

function DockAction({ icon: Icon, label, onClick, pressed, disabled }: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  pressed?: boolean;
  disabled?: boolean;
}) {
  return (
    <button type="button" className="becomes-cmd-action" aria-label={label} title={label}
      onClick={onClick} aria-pressed={pressed} disabled={disabled}>
      <Icon aria-hidden="true" size={17} strokeWidth={1.7} />
      <span className="becomes-cmd-action-label" aria-hidden="true"><span>{label}</span></span>
    </button>
  );
}

export function GeneratedSiteCommandDock({
  isTransforming, liveStatus, sectionPickerActive, onToggleSectionPicker, onReset, onEditSubmit,
  onCancel, onSkipMotion, instant, onConflict,
}: {
  isTransforming: boolean;
  liveStatus: string | null;
  sectionPickerActive: boolean;
  onToggleSectionPicker: () => void;
  onReset: () => void;
  onCancel: () => void;
  onSkipMotion: () => void;
  instant: boolean;
  onConflict: () => void;
  onEditSubmit: (
    instruction: string,
    spec: SiteSpecV2,
    currentPath: string,
    selectedNodeId: string | null,
  ) => Promise<SiteSpecV2 | null>;
}) {
  const { spec, currentPath, selectedNodeId, selectNode, commitSpec, canUndo, canRedo, undo, redo } = useSessionV2();
  const [followUp, setFollowUp] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const focusOnOpen = useRef(false);
  const focusOnCollapse = useRef(false);
  const latestSpec = useRef(spec);
  useLayoutEffect(() => { latestSpec.current = spec; }, [spec]);
  const targetLabel = selectedNodeId ? editTargetLabel(spec, currentPath, selectedNodeId) : "";
  const selectedTarget = selectedNodeId ? readNodeTarget(selectedNodeId) : null;
  const activePage = spec.pages.find((page) => page.path === currentPath);
  const selectedComponent = sectionPickerActive && activePage && selectedTarget
    ? listNodes(activePage.root).find((node) => node.id === selectedTarget.nodeId) : undefined;
  const copyFields = selectedComponent ? editableCopyFields(selectedComponent) : [];
  const accentStyle = {
    "--dock-accent": spec.designDNA.accent,
    "--dock-accent-ink": spec.designDNA.accentForeground,
  } as CSSProperties;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!followUp.trim() || isTransforming) return;
    const command = followUp;
    const updated = await onEditSubmit(command, spec, currentPath, selectedNodeId);
    if (updated) {
      if (latestSpec.current !== spec) {
        onConflict();
        return;
      }
      commitSpec(updated);
      setFollowUp((value) => value === command ? "" : value);
    }
  };

  if (collapsed) {
    return (
      <div className="becomes-cmd-launcher-position" data-theme={spec.designDNA.mode} style={accentStyle}>
        <button type="button" className="becomes-cmd-launcher" ref={(button) => {
          if (!button || !focusOnCollapse.current) return;
          focusOnCollapse.current = false;
          button.focus({ preventScroll: true });
        }} onClick={() => {
          focusOnOpen.current = true;
          setCollapsed(false);
        }}>
          <Command size={16} aria-hidden="true" />
          {isTransforming ? "Edit in progress" : "Customize · Export"}
        </button>
      </div>
    );
  }

  return (
    <aside aria-label="Site editor" className="becomes-cmd-dock" data-theme={spec.designDNA.mode} style={accentStyle}>
      <div className="becomes-cmd-panel">
        {(sectionPickerActive || targetLabel) && (
          <div className="becomes-cmd-context">
            {targetLabel ? (
              <button type="button" className="becomes-cmd-selection" onClick={() => selectNode(null)}
                aria-label={`Clear selection: ${targetLabel}`} title={targetLabel}>
                <Target aria-hidden="true" size={13} />
                <span>{targetLabel}</span>
                <X aria-hidden="true" size={13} />
              </button>
            ) : <span>Select an element on the page</span>}

            {sectionPickerActive && (
              <div className="becomes-cmd-header-picker">
                <select
                  aria-label="Select site header element"
                  value={Object.values(chromeTargets).some((id) => id === selectedNodeId) ? selectedNodeId ?? "" : ""}
                  onChange={(event) => selectNode(event.target.value || null)}
                >
                  <option value="">Site header…</option>
                  <option value={chromeTargets.brand}>Brand name</option>
                  <option value={chromeTargets.logo}>Logo</option>
                  <option value={chromeTargets.navbar}>Navigation</option>
                  <option value={chromeTargets.cta}>Header button</option>
                  <option value={chromeTargets.pageTitle}>Page title</option>
                </select>
                <ChevronDown aria-hidden="true" size={13} />
              </div>
            )}
            {selectedComponent && copyFields.length > 0 && (
              <div className="becomes-cmd-header-picker">
                <select aria-label="Select editable text"
                  value={selectedTarget?.field ?? ""}
                  onChange={(event) => selectNode(event.target.value ? fieldTarget(selectedComponent.id, event.target.value) : selectedComponent.id)}>
                  <option value="">Whole component</option>
                  {copyFields.map((key) => <option key={key} value={key}>
                    {key} · {readTextField(selectedComponent.props, key)?.slice(0, 60) || "Default text"}
                  </option>)}
                </select>
                <ChevronDown aria-hidden="true" size={13} />
              </div>
            )}
          </div>
        )}

        <div className="becomes-cmd-controls">
          <form onSubmit={handleSubmit} className="becomes-cmd-command">
            <Command aria-hidden="true" size={16} className="becomes-cmd-command-icon" />
            <label htmlFor="live-edit-input" className="sr-only">Modify this website in real time</label>
            <input
              id="live-edit-input"
              ref={(input) => {
                if (!input || !focusOnOpen.current) return;
                focusOnOpen.current = false;
                input.focus({ preventScroll: true });
              }}
              type="text"
              value={followUp}
              onChange={(event) => setFollowUp(event.target.value)}
              placeholder={targetLabel ? "Describe the change…" : "Describe a change to this site…"}
            />
            <button type="submit" disabled={isTransforming || !followUp.trim()} aria-busy={isTransforming} className="becomes-cmd-apply">
              {isTransforming ? <ThinkingOrb state="shaping" size={20} theme="dark" aria-hidden="true" /> : <ArrowUp size={16} aria-hidden="true" />}
              <span>{isTransforming ? "Applying…" : "Apply"}</span>
            </button>
          </form>

          <div className="becomes-cmd-actions" role="group" aria-label="Editor actions">
            <DockAction icon={Target} label="Target Mode" pressed={sectionPickerActive} onClick={onToggleSectionPicker} />
            <DockAction icon={Undo2} label="Undo edit" disabled={!canUndo} onClick={undo} />
            <DockAction icon={Redo2} label="Redo edit" disabled={!canRedo} onClick={redo} />
            <DockAction icon={Download} label="Export ZIP" onClick={() => triggerBrowserZipDownload(spec)} />
            <DockAction icon={RotateCcw} label="Reset" onClick={onReset} />
            <DockAction icon={Minimize2} label="Hide editor dock" onClick={() => {
              focusOnCollapse.current = true;
              setCollapsed(true);
            }} />
          </div>
        </div>

        <div className={liveStatus ? "becomes-cmd-status becomes-cmd-activity" : "sr-only"}>
          <p role="status">{liveStatus}</p>
          {liveStatus && !instant && <button type="button" onClick={onSkipMotion}>Skip motion</button>}
          {isTransforming && <button type="button" onClick={onCancel}>Cancel</button>}
        </div>
      </div>
    </aside>
  );
}
