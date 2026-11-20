import { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Slider,
  Switch,
} from "../../prototype-ui/src/index.js";
import { PARAMETERS as P } from "../config.ts";

export const Panel = ({ title, description, children, collapse, ...props }) => (
  <Card {...props}>
    <CardHeader className='panel-header'>
      <CardTitle className='panel-title'>
        {collapse ? (
          <Button
            id={`${collapse.id}-toggle`}
            variant='ghost'
            className='panel-toggle'
            aria-expanded={collapse.expanded}
            aria-controls={collapse.id}
            aria-label={`${collapse.expanded ? "Collapse" : "Expand"} ${title}`}
            onClick={collapse.onToggle}
          >
            {title}
            <span aria-hidden={true}>{collapse.expanded ? "−" : "+"}</span>
          </Button>
        ) : (
          title
        )}
      </CardTitle>
      {description && (!collapse || collapse.expanded) && <CardDescription>{description}</CardDescription>}
    </CardHeader>
    <CardContent
      className='panel-content'
      {...(collapse && {
        id: collapse.id,
        hidden: !collapse.expanded,
        "aria-labelledby": `${collapse.id}-toggle`,
      })}
    >
      {children}
    </CardContent>
  </Card>
);

function NumberEntry({ id, label, value, min, max, step, unit, disabled, onChange }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    setDraft((current) => (current.trim() !== "" && Number(current) === value ? current : String(value)));
  }, [value, min, max]);
  function normalized(raw) {
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) return null;
    const bounded = Math.max(min, Math.min(max, Number(raw)));
    return Number(Math.max(min, Math.min(max, min + Math.round((bounded - min) / step) * step)).toFixed(6));
  }
  function edit(event) {
    const raw = event.currentTarget.value;
    setDraft(raw);
    const next = normalized(raw);
    // Keep partial and off-step text editable; valid edits update immediately.
    if (next !== null && Math.abs(Number(raw) - next) < 1e-7 && next !== value) onChange(next);
  }
  function commit(event) {
    const next = normalized(event.currentTarget.value);
    setDraft(String(next ?? value));
    if (next !== null && next !== value) onChange(next);
  }
  return (
    <Input
      id={id}
      type='text'
      inputMode={step < 1 ? "decimal" : "numeric"}
      className='number-entry'
      suffix={unit || undefined}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      value={draft}
      aria-label={label}
      title='Type a value. Valid edits apply immediately; Enter or leaving the field rounds and clamps. Escape restores the applied value.'
      onInput={edit}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          commit(event);
        }
        if (event.key === "Escape") {
          event.preventDefault();
          setDraft(String(value));
        }
      }}
    />
  );
}

export function Field({ name, value, onChange, min, max, disabled = false, description, compact = false }) {
  const p = P[name];
  const lower = min ?? p.min;
  const upper = max ?? p.max;
  const resetValue = Math.max(lower, Math.min(p.default, upper));
  return (
    <div className='field'>
      <div className='field-heading'>
        <Label htmlFor={`${name}-number`}>{p.label}</Label>
        <NumberEntry
          id={`${name}-number`}
          label={p.label}
          value={value}
          min={lower}
          max={upper}
          step={p.step}
          unit={p.unit}
          disabled={disabled || upper <= lower}
          onChange={onChange}
        />
        <Button
          variant='ghost'
          size='sm'
          disabled={disabled || value === resetValue}
          onClick={() => onChange(resetValue)}
          aria-label={`Reset ${p.label.toLowerCase()}`}
        >
          Reset
        </Button>
      </div>
      {!compact && (
        <Slider
          id={name}
          min={lower}
          max={Math.max(lower + p.step, upper)}
          step={p.step}
          value={[value]}
          disabled={disabled || upper <= lower}
          onValueChange={([v]) => onChange(v)}
          aria-label={`${p.label} slider`}
          aria-valuetext={`${value} ${p.unit}`}
        />
      )}
      {!compact && (
        <div className='range-labels'>
          <span>{`${Number(lower.toFixed(2))} ${p.unit}`}</span>
          <span>{`${Number(upper.toFixed(2))} ${p.unit}`}</span>
        </div>
      )}
      {!compact && description && <p className='help'>{description}</p>}
    </div>
  );
}
export function Toggle({ id, label, checked, onChange, defaultValue }) {
  return (
    <div className='toggle-row'>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id}>{label}</Label>
      <Button
        variant='ghost'
        size='sm'
        disabled={checked === defaultValue}
        onClick={() => onChange(defaultValue)}
        aria-label={`Reset ${label.toLowerCase()}`}
      >
        Reset
      </Button>
    </div>
  );
}
