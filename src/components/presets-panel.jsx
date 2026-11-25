import { Button, Card, Input, Label } from "../../prototype-ui/src/index.js";
import { DropdownSelect } from "./dropdown.jsx";

export function PresetsPanel({
  presets,
  presetName,
  setPresetName,
  chosenPreset,
  presetStatus,
  presetError,
  importing,
  loadingDefaults,
  busy,
  savePreset,
  loadPreset,
  loadDefaults,
  importPreset,
  exportPreset,
}) {
  return (
    <Card className='presets-panel'>
      <div className='preset-toolbar'>
        <Label htmlFor='preset-name'>Presets</Label>
        <Input
          id='preset-name'
          className='preset-name'
          value={presetName}
          placeholder='Preset name'
          aria-label='Preset name'
          onChange={(e) => setPresetName(e.target.value)}
        />
        <Button size='sm' variant='outline' disabled={busy} onClick={savePreset}>
          Save preset
        </Button>
        <DropdownSelect
          id='saved-presets'
          className='preset-dropdown'
          label='Saved presets'
          value={chosenPreset}
          options={presets.map((p) => ({ value: p.name, label: p.name }))}
          placeholder='Choose saved preset'
          disabled={busy}
          onValueChange={loadPreset}
        />
        <Button size='sm' variant='outline' disabled={busy} onClick={loadDefaults}>
          {loadingDefaults ? "Loading defaults…" : "Load default presets"}
        </Button>
        <input
          id='preset-file'
          type='file'
          accept='.json,application/json'
          hidden={true}
          disabled={busy}
          onChange={importPreset}
          aria-label='Import preset JSON file'
        />
        <Button
          size='sm'
          variant='outline'
          disabled={busy}
          onClick={() => document.getElementById("preset-file").click()}
        >
          {importing ? "Loading…" : "Import JSON"}
        </Button>
        <Button size='sm' variant='outline' disabled={busy} onClick={exportPreset}>
          Export JSON
        </Button>
      </div>
      {presetStatus && (
        <p className='preset-status help' role={presetError ? "alert" : "status"}>
          {presetStatus}
        </p>
      )}
    </Card>
  );
}
