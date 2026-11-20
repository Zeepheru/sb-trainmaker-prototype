import { useEffect, useRef, useState } from "react";
import { Button } from "../../prototype-ui/src/index.js";

/** Styled list shared by the construction selector and the preset loader. */
export function DropdownSelect({
  id,
  label,
  value,
  options,
  onValueChange,
  placeholder = "Choose an option",
  disabled = false,
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const root = useRef(null);
  const trigger = useRef(null);
  const selectedIndex = options.findIndex((option) => option.value === value);
  const active = Math.max(0, Math.min(activeIndex, options.length - 1));
  const unavailable = disabled || options.length === 0;
  const expanded = open && !unavailable;

  function close(restoreFocus = false) {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }
  function show(index = selectedIndex < 0 ? 0 : selectedIndex) {
    if (unavailable) return;
    setActiveIndex(index);
    setOpen(true);
  }
  function choose(index) {
    if (!options[index] || unavailable) return;
    onValueChange(options[index].value);
    close(true);
  }
  useEffect(() => {
    if (unavailable) setOpen(false);
  }, [unavailable]);
  useEffect(() => {
    if (!expanded) return;
    function outside(event) {
      if (!root.current?.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);
  useEffect(() => {
    if (expanded) root.current?.querySelectorAll('[role="option"]')[active]?.focus();
  }, [expanded, active]);

  function menuKeyDown(event) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((active + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      setActiveIndex(event.key === "Home" ? 0 : options.length - 1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(active);
    } else if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      close(true);
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const match = options.findIndex((_, offset) =>
        options[(active + offset + 1) % options.length].label
          .toLowerCase()
          .startsWith(event.key.toLowerCase()),
      );
      if (match >= 0) setActiveIndex((active + match + 1) % options.length);
    }
  }
  return (
    <div ref={root} className={`game-dropdown ${className}`}>
      <Button
        ref={trigger}
        id={id}
        type='button'
        variant='outline'
        className='game-dropdown-trigger'
        role='combobox'
        aria-label={label}
        aria-haspopup='listbox'
        aria-expanded={expanded}
        aria-controls={`${id}-options`}
        disabled={unavailable}
        title={options[selectedIndex]?.label || placeholder}
        onClick={() => (expanded ? close() : show())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            show(event.key === "ArrowUp" ? options.length - 1 : selectedIndex < 0 ? 0 : selectedIndex);
          }
        }}
      >
        <span className='game-dropdown-value'>{options[selectedIndex]?.label || placeholder}</span>
        <svg
          width='12'
          height='12'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='2'
          aria-hidden='true'
        >
          <path d='m6 9 6 6 6-6' />
        </svg>
      </Button>
      {expanded && (
        <div
          id={`${id}-options`}
          className='game-dropdown-menu'
          role='listbox'
          aria-label={label}
          onKeyDown={menuKeyDown}
        >
          {options.map((option, index) => (
            <button
              key={option.value}
              id={`${id}-option-${index}`}
              type='button'
              role='option'
              className='game-dropdown-item'
              aria-selected={option.value === value}
              data-highlighted={active === index || undefined}
              tabIndex={-1}
              onPointerMove={() => setActiveIndex(index)}
              onClick={() => choose(index)}
            >
              <span>{option.label}</span>
              {option.value === value && (
                <svg
                  width='14'
                  height='14'
                  viewBox='0 0 24 24'
                  fill='none'
                  stroke='currentColor'
                  strokeWidth='2'
                  aria-hidden='true'
                >
                  <path d='m20 6-11 11-5-5' />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
