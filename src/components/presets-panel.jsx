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
        <Label htmlFor='train-name'>Trains</Label>
        <Input
          id='train-name'
          className='preset-name'
          value={presetName}
          placeholder='Train name'
          aria-label='Train name'
          onChange={(e) => setPresetName(e.target.value)}
        />
        <Button size='sm' variant='outline' disabled={busy} onClick={savePreset}>
          Save train
        </Button>
        <DropdownSelect
          id='saved-trains'
          className='preset-dropdown'
          label='Saved trains'
          value={chosenPreset}
          options={presets.map((p) => ({ value: p.name, label: p.name }))}
          placeholder='Choose saved train'
          disabled={busy}
          onValueChange={loadPreset}
        />
        <Button size='sm' variant='outline' disabled={busy} onClick={loadDefaults}>
          {loadingDefaults ? "Loading defaults…" : "Load default presets"}
        </Button>
        <input
          id='train-file'
          type='file'
          accept='.json,application/json'
          hidden={true}
          disabled={busy}
          onChange={importPreset}
          aria-label='Import train JSON file'
        />
        <Button
          size='sm'
          variant='outline'
          disabled={busy}
          onClick={() => document.getElementById("train-file").click()}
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
