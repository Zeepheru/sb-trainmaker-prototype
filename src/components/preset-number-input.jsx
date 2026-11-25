import { useEffect, useState } from "react";
import { NumberEntry } from "./controls.jsx";
import { DropdownSelect } from "./dropdown.jsx";

// Attribute-specific presets and numeric metadata keep this reusable for other fields.
export function PresetNumberInput({ id, parameter, choices, value, onChange }) {
  const [focusRequest, setFocusRequest] = useState(0);
  const matched = choices.includes(value);
  useEffect(() => {
    if (focusRequest > 0) {
      const input = document.getElementById(id);
      input?.focus();
      input?.select();
    }
  }, [focusRequest, id]);
  return (
    <div className='preset-number-input'>
      <NumberEntry
        id={id}
        label={parameter.label}
        value={value}
        min={parameter.min}
        max={parameter.max}
        step={parameter.step}
        stepBase={parameter.min}
        coarseStep={parameter.coarseStep}
        unit={parameter.unit}
        showArrows={false}
        onChange={onChange}
      />
      <DropdownSelect
        id={`${id}-choices`}
        label={`${parameter.label} presets`}
        value={matched ? String(value) : "custom"}
        options={[
          ...choices.map(choice => ({ value: String(choice), label: `${choice} ${parameter.unit}` })),
          { value: "custom", label: "Custom…" },
        ]}
        onValueChange={choice => {
          if (choice === "custom") setFocusRequest(request => request + 1);
          else onChange(Number(choice));
        }}
      />
    </div>
  );
}
