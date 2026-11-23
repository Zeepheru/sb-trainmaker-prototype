import { useEffect, useRef, useState } from "react";
import { Button, TooltipProvider } from "../prototype-ui/src/index.js";
import { CostTab, PerformanceTab } from "./components/performance-panel.jsx";
import { PresetsPanel } from "./components/presets-panel.jsx";
import { CarsTab, ConfigPanel, PhysicalTab, SetsTab, StatsSidebar } from "./components/train-editor.jsx";
import { useDesigner } from "./hooks/use-designer.ts";
import { usePresets } from "./hooks/use-presets.ts";
import { useTheme } from "./hooks/use-theme.ts";

export function App({ standalone = true } = {}) {
  const { darkMode, toggleTheme } = useTheme(standalone);
  const designer = useDesigner();
  const [tab, setTab] = useState("Physical");
  const tabsRef = useRef(null);
  const debug = typeof location !== "undefined" && new URLSearchParams(location.search).has("debug");
  const presets = usePresets({ design: designer.design, onLoad: designer.applyPreset });
  useEffect(() => {
    function clear(event) {
      if (!event.target?.closest?.("[data-section-selection]")) designer.deselectSection();
      if (tab === "Sets" && !event.target?.closest?.("[data-instance-selection]")) designer.deselectInstance();
    }
    document.addEventListener("click", clear, true);
    return () => document.removeEventListener("click", clear, true);
  }, [designer.deselectSection, designer.deselectInstance, tab]);
  const tabs = ["Physical", "Sets", "Cars", "Performance", "Cost", "Errors", ...(debug ? ["Debug"] : [])];
  return (
    <main>
      <TooltipProvider delayDuration={200}>
        <header className='page-header'>
          <h1>Trainmaker (Prototype)</h1>
          <div className='header-actions'>
            {standalone && (
              <Button
                size='sm'
                variant={darkMode ? "default" : "outline"}
                aria-pressed={darkMode}
                onClick={toggleTheme}
              >
                Dark mode
              </Button>
            )}
            <Button size='sm' variant='outline' onClick={designer.resetAll}>
              Reset all
            </Button>
          </div>
        </header>
        <PresetsPanel {...presets} />
        <div className='designer-workspace'>
          <StatsSidebar designer={designer} name={presets.presetName} />
          <div className='main-editor'>
            <div
              ref={tabsRef}
              className='main-tabs'
              role='tablist'
              aria-label='Train configuration'
              onKeyDown={(e) => {
                const enabled = tabs.filter((t) => t !== "Errors" || designer.errors.length > 0);
                const current = enabled.indexOf(tab);
                const index =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? enabled.length - 1
                      : e.key === "ArrowRight"
                        ? (current + 1) % enabled.length
                        : e.key === "ArrowLeft"
                          ? (current + enabled.length - 1) % enabled.length
                          : null;
                if (index !== null) {
                  e.preventDefault();
                  setTab(enabled[index]);
                  tabsRef.current?.querySelector('[data-tab="' + enabled[index] + '"]')?.focus();
                }
              }}
            >
              {tabs.map((name) => (
                <Button
                  key={name}
                  id={"tab-" + name}
                  data-tab={name}
                  role='tab'
                  aria-selected={name === tab}
                  aria-controls={"panel-" + name}
                  tabIndex={name === tab ? 0 : -1}
                  disabled={name === "Errors" && designer.errors.length === 0}
                  className={name === "Errors" && designer.errors.length > 0 ? "error-tab" : undefined}
                  variant={name === tab ? "default" : "outline"}
                  size='sm'
                  onClick={() => setTab(name)}
                >
                  {name}
                </Button>
              ))}
            </div>
            <div role='tabpanel' id={"panel-" + tab} aria-labelledby={"tab-" + tab} tabIndex='0'>
              {tab === "Physical" && <PhysicalTab designer={designer} />}
              {tab === "Sets" && <SetsTab designer={designer} onEditType={() => setTab("Cars")} />}
              {tab === "Cars" && <CarsTab designer={designer} />}
              {tab === "Performance" && <PerformanceTab designer={designer} />}
              {tab === "Cost" && <CostTab designer={designer} />}
              {tab === "Errors" && (
                <div id='design-errors' className='tab-stack'>
                  {designer.errorGroups.length ? designer.errorGroups.map((group) => (
                    <ConfigPanel
                      key={group.id}
                      id={`errors-${group.id}`}
                      title={`${group.title} (${group.errors.length})`}
                    >
                      <ul className='design-errors'>
                        {group.errors.map((error) => <li key={error}>{error}</li>)}
                      </ul>
                    </ConfigPanel>
                  )) : <p className='help'>No design errors.</p>}
                  <p className='help'>Invalid designs can be saved and exported as drafts.</p>
                </div>
              )}
              {tab === "Debug" && (
                <ConfigPanel id='debug-storage' title='Browser saved designs'>
                  {presets.presets.length ? (
                    presets.presets.map((p) => (
                      <div key={p.name} className='type-row'>
                        <span>{p.name}</span>
                        <Button
                          variant='ghost'
                          size='sm'
                          aria-label={"Delete saved design " + p.name}
                          onClick={() => {
                            if (window.confirm("Delete saved design " + p.name + "?")) presets.deletePreset(p.name);
                          }}
                        >
                          ×
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className='help'>No saved designs.</p>
                  )}
                  <Button
                    variant='outline'
                    size='sm'
                    disabled={!presets.presets.length}
                    onClick={() => {
                      if (window.confirm("Delete all saved designs?")) presets.deleteAll();
                    }}
                  >
                    Delete all saved designs
                  </Button>
                </ConfigPanel>
              )}
            </div>
          </div>
        </div>
        {designer.message && (
          <p className='help' role='status'>
            {designer.message}
          </p>
        )}
      </TooltipProvider>
    </main>
  );
}
