import { Button, Card, Input, Label } from "../../prototype-ui/src/index.js";
import { DropdownSelect } from "./dropdown.jsx";

export function PresetsPanel({
  presets,
  presetName,
  setPresetName,
  chosenPreset,
  setChosenPreset,
  presetStatus,
  presetError,
  importing,
  savePreset,
  loadPreset,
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
        <Button size='sm' variant='outline' disabled={importing} onClick={savePreset}>
          Save preset
        </Button>
        <DropdownSelect
          id='saved-presets'
          className='preset-dropdown'
          label='Saved presets'
          value={chosenPreset}
          options={presets.map((p) => ({ value: p.name, label: p.name }))}
          placeholder='Choose saved preset'
          disabled={importing}
          onValueChange={setChosenPreset}
        />
        <Button size='sm' variant='outline' disabled={!chosenPreset || importing} onClick={loadPreset}>
          Load preset
        </Button>
        <input
          id='preset-file'
          type='file'
          accept='.json,application/json'
          hidden={true}
          disabled={importing}
          onChange={importPreset}
          aria-label='Import preset JSON file'
        />
        <Button
          size='sm'
          variant='outline'
          disabled={importing}
          onClick={() => document.getElementById("preset-file").click()}
        >
          {importing ? "Loading…" : "Import JSON"}
        </Button>
        <Button size='sm' variant='outline' disabled={importing} onClick={exportPreset}>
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
