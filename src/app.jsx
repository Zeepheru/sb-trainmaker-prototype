import { useState } from "react";
import { Configuration } from "./components/configuration.jsx";
import { AppHeader, Assumptions, CarLayout, Statistics } from "./components/layout-summary.jsx";
import { PresetsPanel } from "./components/presets-panel.jsx";
import { useDesigner } from "./hooks/use-designer.ts";
import { usePresets } from "./hooks/use-presets.ts";

export function App() {
  const [compact, setCompact] = useState(false);
  const [collapsedPanels, setCollapsedPanels] = useState({});
  const designer = useDesigner();
  const presets = usePresets({
    config: designer.config,
    sections: designer.layout.sections.map((section) => section.config),
    options: designer.options,
    onLoad: designer.applyPreset,
  });
  const togglePanel = (id) => setCollapsedPanels((current) => ({ ...current, [id]: !current[id] }));

  return (
    <main key={designer.revision} className={compact ? "super-compact" : undefined}>
      <AppHeader compact={compact} setCompact={setCompact} resetAll={designer.resetAll} />
      <PresetsPanel {...presets} />
      <CarLayout {...designer} />
      <Statistics layout={designer.layout} />
      <Configuration
        designer={designer}
        compact={compact}
        collapsedPanels={collapsedPanels}
        onTogglePanel={togglePanel}
      />
      <Assumptions />
    </main>
  );
}
