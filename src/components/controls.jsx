import { useEffect, useState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Slider,
  Tooltip,
  TooltipContent,
  TooltipPortal,
  TooltipTrigger,
} from "../../prototype-ui/src/index.js";
import { PARAMETERS as P } from "../config.ts";
import { DropdownSelect } from "./dropdown.jsx";

export function Hint({ label, children }) {
  if (!children) return null;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type='button'
          variant='ghost'
          className='hint-button'
          aria-label={`About ${label.toLowerCase()}`}
        >
          <svg
            width='14'
            height='14'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            aria-hidden='true'
          >
            <circle cx='12' cy='12' r='10' />
            <path d='M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01' />
          </svg>
        </Button>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent side='bottom' className='configuration-tooltip'>
          {children}
        </TooltipContent>
      </TooltipPortal>
    </Tooltip>
  );
}

const Arrow = ({ next }) => (
  <svg
    width='16'
    height='16'
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
    aria-hidden='true'
  >
    <path d={next ? "m9 18 6-6-6-6" : "m15 18-6-6 6-6"} />
  </svg>
);

export const Panel = ({ title, description, children, collapse, ...props }) => (
  <Card {...props}>
    <CardHeader className='panel-header'>
      <div className='panel-heading'>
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
              <span aria-hidden={true}>{collapse.expanded ? "-" : "+"}</span>
            </Button>
          ) : (
            title
          )}
        </CardTitle>
        <Hint label={title}>{description}</Hint>
      </div>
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

function snapNumber(value, min, max, step) {
  const bounded = Math.max(min, Math.min(max, value));
  return Number(Math.max(min, Math.min(max, min + Math.round((bounded - min) / step) * step)).toFixed(6));
}

function NumberEntry({ id, label, value, min, max, step, coarseStep, unit, disabled, onChange }) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => {
    setDraft((current) => (current.trim() !== "" && Number(current) === value ? current : String(value)));
  }, [value, min, max]);
  function normalized(raw) {
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) return null;
    return snapNumber(Number(raw), min, max, step);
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
  const current = normalized(draft) ?? value;
  function adjust(direction, shiftKey = false) {
    if (disabled) return;
    const increment = shiftKey ? (coarseStep ?? step) : step;
    const next = normalized(String(current + direction * increment));
    setDraft(String(next));
    if (next !== value) onChange(next);
  }
  return (
    <div className='number-control'>
      <Button
        type='button'
        variant='ghost'
        size='sm'
        className='control-arrow'
        aria-label={`Decrease ${label.toLowerCase()}`}
        aria-controls={id}
        disabled={disabled || current <= min}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => adjust(-1, event?.shiftKey)}
      >
        −
      </Button>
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
        role='spinbutton'
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        title='Type a value. Valid edits apply immediately; Enter or leaving the field rounds and clamps. Escape restores the applied value.'
        onInput={edit}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === "ArrowUp" || event.key === "ArrowDown") {
            event.preventDefault();
            adjust(event.key === "ArrowUp" ? 1 : -1, event.shiftKey);
          }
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
      <Button
        type='button'
        variant='ghost'
        size='sm'
        className='control-arrow'
        aria-label={`Increase ${label.toLowerCase()}`}
        aria-controls={id}
        disabled={disabled || current >= max}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => adjust(1, event?.shiftKey)}
      >
        +
      </Button>
    </div>
  );
}

export function Field({ name, value, onChange, min, max, disabled = false, description, compact = false }) {
  const p = P[name];
  const lower = min ?? p.min;
  const upper = max ?? p.max;
  const help = [
    description,
    `Range: ${Number(lower.toFixed(2))}–${Number(upper.toFixed(2))} ${p.unit}. Step: ${p.step} ${p.unit}.`,
    p.coarseStep !== undefined && `Hold Shift for ${p.coarseStep} ${p.unit} steps.`,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className='field'>
      <div className='field-heading'>
        <div className='control-label'>
          <Label htmlFor={`${name}-number`}>{p.label}</Label>
          <Hint label={p.label}>{help}</Hint>
        </div>
        <NumberEntry
          id={`${name}-number`}
          label={p.label}
          value={value}
          min={lower}
          max={upper}
          step={p.step}
          coarseStep={p.coarseStep}
          unit={p.unit}
          disabled={disabled || upper <= lower}
          onChange={onChange}
        />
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
          onKeyDown={(event) => {
            if (!event.shiftKey || disabled || upper <= lower) return;
            const direction = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[event.key];
            if (!direction) return;
            event.preventDefault();
            const next = snapNumber(value + direction * (p.coarseStep ?? p.step), lower, upper, p.step);
            if (next !== value) onChange(next);
          }}
          aria-label={`${p.label} slider`}
          aria-valuetext={`${value} ${p.unit}`}
        />
      )}
    </div>
  );
}

export function CycleSelect({ id, label, value, options, onValueChange, description }) {
  const index = options.findIndex((option) => option.value === value);
  const cycle = (direction) =>
    onValueChange(options[(index + direction + options.length) % options.length].value);
  return (
    <div className='field-heading'>
      <div className='control-label'>
        <Label htmlFor={id}>{label}</Label>
        <Hint label={label}>{description}</Hint>
      </div>
      <div className='cycle-control'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='control-arrow'
          aria-label={`Previous ${label.toLowerCase()}`}
          disabled={options.length < 2}
          onClick={() => cycle(-1)}
        >
          <Arrow />
        </Button>
        <DropdownSelect id={id} label={label} value={value} options={options} onValueChange={onValueChange} />
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='control-arrow'
          aria-label={`Next ${label.toLowerCase()}`}
          disabled={options.length < 2}
          onClick={() => cycle(1)}
        >
          <Arrow next />
        </Button>
      </div>
    </div>
  );
}

export function Toggle({ id, label, checked, onChange, description }) {
  return (
    <div className='toggle-row'>
      <div className='control-label'>
        <Label htmlFor={id}>{label}</Label>
        <Hint label={label}>{description}</Hint>
      </div>
      <div className='cycle-control'>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='control-arrow'
          aria-label={`Previous ${label.toLowerCase()}`}
          onClick={() => onChange(!checked)}
        >
          <Arrow />
        </Button>
        <Button
          id={id}
          type='button'
          variant='outline'
          className='toggle-value'
          aria-pressed={checked}
          onClick={() => onChange(!checked)}
        >
          {checked ? "On" : "Off"}
        </Button>
        <Button
          type='button'
          variant='ghost'
          size='sm'
          className='control-arrow'
          aria-label={`Next ${label.toLowerCase()}`}
          onClick={() => onChange(!checked)}
        >
          <Arrow next />
        </Button>
      </div>
    </div>
  );
}
