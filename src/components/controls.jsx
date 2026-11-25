import { CircleHelp, ChevronLeft, ChevronRight } from "lucide-react";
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
  Switch,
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
          <CircleHelp size={14} aria-hidden="true" />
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

const Arrow = ({ next }) => next
  ? <ChevronRight size={16} aria-hidden="true" />
  : <ChevronLeft size={16} aria-hidden="true" />;

export function IconButton({ label, children, title, ...props }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className='icon-button-tooltip' tabIndex={props.disabled ? 0 : undefined}>
          <Button {...props} size='icon' aria-label={label}>{children}</Button>
        </span>
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent side='bottom'>{label}{title ? ` — ${title}` : ""}</TooltipContent>
      </TooltipPortal>
    </Tooltip>
  );
}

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
            </Button>
          ) : (
            title
          )}
        </CardTitle>
        <Hint label={title}>{description}</Hint>
        {collapse && (
          <span className='panel-collapse-indicator' aria-hidden={true}>
            {collapse.expanded ? "-" : "+"}
          </span>
        )}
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

function snapNumber(value, min, max, step, stepBase = min) {
  const bounded = Math.max(min, Math.min(max, value));
  if (bounded === min || bounded === max) return Number(bounded.toFixed(6));
  return Number(
    Math.max(min, Math.min(max, stepBase + Math.round((bounded - stepBase) / step) * step)).toFixed(6),
  );
}

// Geometry retains six decimal places, including limits finer than the field's
// regular step. Avoid exposing binary floating-point tails in applied values.
const numberText = (value) => String(Number(value.toFixed(6)));

export function NumberEntry({
  id,
  label,
  descriptionId,
  hideArrows,
  showArrows = true,
  value,
  min,
  max,
  step,
  stepBase,
  coarseStep,
  unit,
  disabled,
  onChange,
}) {
  const applied = numberText(value);
  const [draft, setDraft] = useState(applied);
  useEffect(() => {
    setDraft((current) => (current.trim() !== "" && Number(current) === Number(applied) ? current : applied));
  }, [value, min, max]);
  function normalized(raw) {
    if (raw.trim() === "" || !Number.isFinite(Number(raw))) return null;
    return snapNumber(Number(raw), min, max, step, stepBase);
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
    setDraft(numberText(next ?? value));
    if (next !== null && next !== value) onChange(next);
  }
  const current = normalized(draft) ?? value;
  function adjust(direction, shiftKey = false) {
    if (disabled) return;
    const increment = shiftKey ? (coarseStep ?? step) : step;
    const next = normalized(String(current + direction * increment));
    setDraft(numberText(next));
    if (next !== value) onChange(next);
  }
  return (
    <div className={`number-control${hideArrows ? ' hide-number-arrows' : ''}`}>
      {showArrows && <Button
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
      </Button>}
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
        aria-describedby={descriptionId}
        role='spinbutton'
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Number(applied)}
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
            setDraft(applied);
          }
        }}
      />
      {showArrows && <Button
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
      </Button>}
    </div>
  );
}

export function Field({
  name,
  value,
  onChange,
  min,
  max,
  disabled = false,
  description,
  subtitle,
  leadingControl,
  hideArrows = false,
  compact = true,
  parameter,
  control,
  label,
  id,
}) {
  const p = { ...(parameter ?? P[name]), ...(label ? { label } : {}) };
  const inputId = id ?? `${name}-number`;
  const lower = min ?? p.min;
  const upper = max ?? p.max;
  const help = [
    description,
    `Range: ${Number(lower.toFixed(6))}–${Number(upper.toFixed(6))} ${p.unit}. Step: ${p.step} ${p.unit}.`,
    p.coarseStep !== undefined && `Hold Shift for ${p.coarseStep} ${p.unit} steps.`,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div className={leadingControl ? 'field override-field' : 'field'}>
      <div className='field-heading'>
        {leadingControl}
        <div className='field-label'>
          <div className='control-label'>
            <Label htmlFor={inputId}>{p.label}</Label>
            <Hint label={p.label}>{help}</Hint>
          </div>
          {subtitle && (
            <div id={`${inputId}-subtitle`} className='field-subtitle'>
              {subtitle}
            </div>
          )}
        </div>
        {control ?? <NumberEntry
          id={inputId}
          hideArrows={hideArrows}
          label={p.label}
          descriptionId={subtitle ? `${inputId}-subtitle` : undefined}
          value={value}
          min={lower}
          max={upper}
          step={p.step}
          stepBase={p.min}
          coarseStep={p.coarseStep}
          unit={p.unit}
          disabled={disabled || upper <= lower}
          onChange={onChange}
        />}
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
            const next = snapNumber(
              value + direction * (p.coarseStep ?? p.step),
              lower,
              upper,
              p.step,
              p.min,
            );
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

export function Toggle({ id, label, checked, onChange, description, disabled = false }) {
  return (
    <div className='toggle-row'>
      <div className='control-label'>
        <Label htmlFor={id}>{label}</Label>
        <Hint label={label}>{description}</Hint>
      </div>
      <div className='cycle-control'>
        <Button
          type='button'
          disabled={disabled}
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
          disabled={disabled}
          variant={checked ? "default" : "outline"}
          className='toggle-value'
          aria-pressed={checked}
          onClick={() => onChange(!checked)}
        >
          {checked ? "On" : "Off"}
        </Button>
        <Button
          type='button'
          disabled={disabled}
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

export function OverrideField({
  enabled, onToggle, inheritedSubtitle = "Using train-wide default",
  overrideSubtitle = "Car-type override", toggleDisabled, toggleDescription, ...props
}) {
  return <Field {...props}
    disabled={!enabled}
    hideArrows={!enabled}
    subtitle={enabled ? overrideSubtitle : inheritedSubtitle}
    description={[props.description, toggleDescription].filter(Boolean).join(" ")}
    leadingControl={<Switch
      id={`${props.id}-override`}
      aria-label={`Override ${props.label.toLowerCase()}`}
      checked={enabled}
      disabled={toggleDisabled}
      onCheckedChange={onToggle}
    />}
  />;
}
