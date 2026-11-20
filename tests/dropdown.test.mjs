import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {DropdownSelect} from '../src/components/dropdown.jsx';

const all = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(all) : [n, ...all(n.props?.children)];
const internals = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;

function harness(t, initial = {}) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const outsideListeners = new Set();
  Object.defineProperty(globalThis, 'document', {configurable: true, value: {
    addEventListener: (type, listener) => {assert.equal(type, 'pointerdown'); outsideListeners.add(listener);},
    removeEventListener: (type, listener) => {assert.equal(type, 'pointerdown'); outsideListeners.delete(listener);},
  }});
  const states = [], deps = [], cleanups = [];
  let cursor = 0, effects = [], dirty = false, nodes, focused = null;
  let props = {
    id: 'test-select', label: 'Seating', value: 'longitudinal',
    options: [{value: 'empty', label: 'Empty'}, {value: 'longitudinal', label: 'Longitudinal'}, {value: 'box', label: 'Box'}],
    onValueChange: value => {props = {...props, value};}, ...initial,
  };
  const dispatcher = {
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
      return [states[i], value => {
        const next = typeof value === 'function' ? value(states[i]) : value;
        dirty ||= !Object.is(states[i], next); states[i] = next;
      }];
    },
    useRef(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = {current: initial};
      return states[i];
    },
    useEffect(effect, nextDeps) {
      const i = cursor++;
      if (!deps[i] || nextDeps.some((value, j) => !Object.is(value, deps[i][j]))) {
        effects.push(() => {cleanups[i]?.(); cleanups[i] = effect();});
      }
      deps[i] = nextDeps;
    },
  };
  function render(patch = {}) {
    props = {...props, ...patch};
    const previousDispatcher = internals.ReactCurrentDispatcher.current;
    internals.ReactCurrentDispatcher.current = dispatcher;
    try {
      do {
        cursor = 0; effects = []; dirty = false;
        nodes = all(DropdownSelect(props));
        nodes[0].ref.current = {
          contains: target => target.inside,
          querySelectorAll: () => nodes.filter(n => n.props?.role === 'option').map((_, i) => ({focus() {focused = i;}})),
        };
        nodes.find(n => n.props?.role === 'combobox').ref.current = {focus() {focused = 'trigger';}};
        effects.forEach(effect => effect());
      } while (dirty);
      return nodes;
    } finally {internals.ReactCurrentDispatcher.current = previousDispatcher;}
  }
  t.after(() => {
    cleanups.forEach(cleanup => cleanup?.());
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
  const find = role => render().find(n => n.props?.role === role);
  return {
    render, find, outsideListeners, focused: () => focused,
    click: () => {find('combobox').props.onClick(); render();},
    key(key, role = 'listbox') {find(role).props.onKeyDown({key, preventDefault() {}}); render();},
    outside() {for (const listener of [...outsideListeners]) listener({target: {inside: false}}); render();},
    value: () => props.value,
  };
}

test('styled dropdown supports selected rows, keyboard navigation, selection and focus restoration', t => {
  const menu = harness(t);
  assert.equal(menu.find('combobox').props['aria-expanded'], false);
  menu.click();
  assert.equal(menu.find('combobox').props['aria-expanded'], true);
  const options = menu.render().filter(n => n.props?.role === 'option');
  assert.equal(options.length, 3);
  assert.equal(options[1].props['aria-selected'], true);
  assert.equal(menu.focused(), 1);
  menu.key('End'); assert.equal(menu.focused(), 2);
  menu.key('ArrowDown'); assert.equal(menu.focused(), 0);
  menu.key('b'); assert.equal(menu.focused(), 2);
  menu.key('Enter');
  assert.equal(menu.value(), 'box');
  assert.equal(menu.find('combobox').props['aria-expanded'], false);
  assert.equal(menu.focused(), 'trigger');
  assert.equal(menu.outsideListeners.size, 0);
});

test('dropdown dismisses on escape, tab and outside clicks and handles empty or disabled lists', t => {
  const menu = harness(t);
  menu.key('ArrowUp', 'combobox'); assert.equal(menu.focused(), 2);
  menu.key('Escape'); assert.equal(menu.value(), 'longitudinal');
  assert.equal(menu.focused(), 'trigger');
  menu.click(); menu.key('Tab');
  assert.equal(menu.find('combobox').props['aria-expanded'], false);
  menu.click(); assert.equal(menu.outsideListeners.size, 1);
  menu.outside(); assert.equal(menu.find('combobox').props['aria-expanded'], false);
  menu.click();
  menu.render({disabled: true});
  assert.equal(menu.find('combobox').props.disabled, true);
  assert.equal(menu.find('listbox'), undefined);
  menu.render({disabled: false, options: []});
  assert.equal(menu.find('combobox').props.disabled, true);
  menu.click(); assert.equal(menu.find('listbox'), undefined);
});
