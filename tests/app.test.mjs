import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import {App} from '../src/app.jsx';
import {Configuration, SectionEditor} from '../src/components/configuration.jsx';
import {CycleSelect, Hint, Panel} from '../src/components/controls.jsx';
import {AppHeader, Assumptions, CarLayout, Statistics} from '../src/components/layout-summary.jsx';
import {PresetsPanel} from '../src/components/presets-panel.jsx';
import {Input, Slider} from '../prototype-ui/src/index.js';
const internals = React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
// Expand the app's stateless containers while retaining Field/NumberEntry and
// bundled UI boundaries for their dedicated interaction checks below.
const containers = new Set([Configuration, SectionEditor, CycleSelect, Hint, Panel, AppHeader, Assumptions, CarLayout, Statistics, PresetsPanel]);
const all = n => !n || typeof n !== 'object' ? [] : Array.isArray(n) ? n.flatMap(all)
  : [n, ...all(containers.has(n.type) ? n.type(n.props) : n.props?.children)];
function appHarness() {
  const states = [], deps = [], cleanups = []; let cursor = 0, effects = [];
  const dispatcher = {useState(initial) {
    const i = cursor++;
    if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
    return [states[i], value => {states[i] = typeof value === 'function' ? value(states[i]) : value;}];
  }, useEffect(effect, nextDeps) {
    const i = cursor++;
    if (!deps[i] || nextDeps.some((value, j) => !Object.is(value, deps[i][j]))) {
      effects.push(() => {cleanups[i]?.(); cleanups[i] = effect();});
    }
    deps[i] = nextDeps;
  }};
  const render = () => {
    cursor = 0; effects = [];
    const before = internals.ReactCurrentDispatcher.current;
    internals.ReactCurrentDispatcher.current = dispatcher;
    try {
      const tree = all(App());
      effects.forEach(effect => effect());
      return tree;
    } finally {internals.ReactCurrentDispatcher.current = before;}
  };
  const find = predicate => {const node = render().find(predicate); assert.ok(node, 'Expected element exists'); return node;};
  return {
    find, render,
    dispose: () => cleanups.forEach(cleanup => cleanup?.()),
    plan: () => find(n => n.type?.name === 'Blueprint'),
    button: label => find(n => n.props?.children === label && typeof n.props?.onClick === 'function'),
    field: name => find(n => n.props?.name === name),
    select: value => find(n => n.props?.id === 'seating-type').props.onValueChange(value),
  };
}

function clickAwayHarness(t) {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const listeners = new Set();
  Object.defineProperty(globalThis, 'document', {configurable: true, value: {
    addEventListener(type, listener, capture) {
      assert.equal(type, 'click'); assert.equal(capture, true); listeners.add(listener);
    },
    removeEventListener(type, listener, capture) {
      assert.equal(type, 'click'); assert.equal(capture, true); listeners.delete(listener);
    },
  }});
  const app = appHarness();
  t.after(() => {
    app.dispose();
    if (previous) Object.defineProperty(globalThis, 'document', previous);
    else delete globalThis.document;
  });
  app.render();
  return {...app, listeners, click(region = null) {
    const target = {closest(selector) {
      assert.equal(selector, '[data-section-selection]');
      return region?.props?.['data-section-selection'] ? region : null;
    }};
    for (const listener of [...listeners]) listener({target});
  }};
}

test('clicking outside seating and its editor deselects without changing the layout and cancels copy mode', t => {
  const app = clickAwayHarness(t);
  app.select('occupied');
  app.button('Copy from another section').props.onClick();
  const before = app.plan().props.layout;
  app.click();
  assert.equal(app.plan().props.selected, null);
  assert.equal(app.plan().props.copyMode, false);
  assert.deepEqual(app.plan().props.layout, before);
  assert.ok(app.render().some(n => n.type === 'p' && n.props.children === 'No section selected.'));
  assert.equal(app.render().some(n => n.props?.id === 'seating-type'), false);
  assert.equal(app.render().some(n => n.props?.children === 'Copy to all'), false);
  const plan = app.plan();
  assert.ok(all(plan.type(plan.props)).filter(n => n.props?.role === 'button').every(n => n.props['aria-pressed'] === false));
  assert.equal(app.find(n => n.props?.id === 'config-section-toggle').props['aria-label'], 'Collapse Seating section');
});

test('section editor and seat clicks retain selection, while clicking away allows a fresh keyboard selection', t => {
  const app = clickAwayHarness(t);
  const panel = app.find(n => n.type === Panel && n.props['data-section-selection']);
  app.click(panel);
  assert.equal(app.plan().props.selected, 0);
  app.select('transverse'); app.field('seatsPerRow').props.onChange(1);
  app.button('Copy from another section').props.onClick();
  app.click(panel);
  assert.equal(app.plan().props.copyMode, true);
  let plan = app.plan();
  const source = all(plan.type(plan.props)).find(n => n.props?.['aria-label']?.startsWith('Section B1,'));
  app.click(source);
  source.props.onClick();
  assert.equal(app.plan().props.selected, 0);
  assert.equal(app.plan().props.layout.sections[0].config.type, 'longitudinal');
  app.click();
  plan = app.plan();
  const section = all(plan.type(plan.props)).find(n => n.props?.['aria-label']?.startsWith('Section A2,'));
  section.props.onKeyDown({key: 'Enter', preventDefault() {}});
  assert.equal(app.plan().props.selected, 2);
  assert.ok(app.find(n => n.props?.id === 'seating-type'));
  app.select('occupied');
  assert.equal(app.plan().props.layout.sections[2].config.type, 'occupied');
  assert.equal(app.listeners.size, 1);
  app.dispose();
  assert.equal(app.listeners.size, 0);
});

test('global changes preserve an empty selection, and collapsed section panels support deselection and reselection', t => {
  const app = clickAwayHarness(t);
  app.find(n => n.props?.id === 'config-section-toggle').props.onClick();
  app.click();
  app.field('doorCount').props.onChange(2);
  app.field('width').props.onChange(3.2);
  assert.equal(app.plan().props.selected, null);
  assert.equal(app.find(n => n.props?.id === 'config-section').props.hidden, true);
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(true);
  assert.equal(app.plan().props.selected, null);
  app.plan().props.onSection(3);
  assert.equal(app.plan().props.selected, 3);
  assert.equal(app.find(n => n.props?.id === 'config-section').props.hidden, true);
  app.find(n => n.props?.id === 'config-section-toggle').props.onClick();
  assert.equal(app.find(n => n.props?.id === 'config-section').props.hidden, false);
  app.click();
  app.button('Reset all').props.onClick();
  assert.equal(app.plan().props.selected, 0);
  assert.ok(app.find(n => n.props?.id === 'seating-type'));
});

test('section selection, editing and source-to-target copy use independent section settings', () => {
  const app = appHarness();
  app.select('occupied');
  assert.equal(app.plan().props.layout.sections[0].config.type, 'occupied');
  app.plan().props.onSection(1);
  assert.equal(app.plan().props.selected, 1);
  assert.equal(app.plan().props.layout.sections[1].config.type, 'longitudinal');
  app.button('Copy from another section').props.onClick();
  assert.equal(app.plan().props.copyMode, true);
  app.plan().props.onSection(0);
  const p = app.plan().props;
  assert.equal(p.selected, 1); assert.equal(p.copyMode, false);
  assert.equal(p.layout.sections[1].config.type, 'occupied');
  assert.equal(p.layout.sections[2].config.type, 'longitudinal');
});

test('construction-style selectors cycle arrangements and On/Off toggles remain functional', () => {
  const app = appHarness();
  app.find(n => n.props?.['aria-label'] === 'Next seating arrangement').props.onClick();
  assert.equal(app.plan().props.layout.sections[0].config.type, 'transverse');
  app.find(n => n.props?.['aria-label'] === 'Previous seating arrangement').props.onClick();
  assert.equal(app.plan().props.layout.sections[0].config.type, 'longitudinal');
  app.select('empty');
  app.find(n => n.props?.['aria-label'] === 'Previous seating arrangement').props.onClick();
  assert.equal(app.plan().props.layout.sections[0].config.type, 'box');
  const toggle = () => {
    const row = app.find(n => n.props?.id === 'standing-allowed');
    return all(row.type(row.props));
  };
  assert.equal(toggle().find(n => n.props?.id === 'standing-allowed').props.children, 'On');
  toggle().find(n => n.props?.id === 'standing-allowed').props.onClick();
  assert.equal(app.plan().props.layout.standingPassengers, 0);
  assert.equal(toggle().find(n => n.props?.id === 'standing-allowed').props.children, 'Off');
  toggle().find(n => n.props?.['aria-label'] === 'Next allow standing').props.onClick();
  assert.ok(app.plan().props.layout.standingPassengers > 0);
});

test('configuration help uses tooltips, and Reset all is the only remaining reset action', () => {
  const app = appHarness();
  const nodes = app.render().flatMap(n => ['Field', 'Toggle'].includes(n.type?.name) ? all(n.type(n.props)) : [n]);
  assert.deepEqual(nodes.filter(n => typeof n.props?.children === 'string' && /^Reset/.test(n.props.children)).map(n => n.props.children), ['Reset all']);
  assert.equal(nodes.some(n => n.props?.['aria-label']?.startsWith('Reset ')), false);
  assert.ok(nodes.some(n => n.props?.['aria-label'] === 'About train dimensions'));
  assert.ok(nodes.some(n => n.props?.['aria-label'] === 'About minimum aisle width'));
  assert.ok(nodes.some(n => n.props?.className === 'configuration-tooltip' && n.props.children.includes('External dimensions')));
  assert.equal(nodes.some(n => n.props?.className === 'range-labels'), false);
  for (const field of app.render().filter(n => n.type?.name === 'Field')) {
    assert.equal(all(field.type(field.props)).some(n => n.type === 'p' && n.props.className === 'help'), false);
  }
});
test('copy cancellation and clicking the destination keep its configuration intact', () => {
  const app = appHarness(); app.button('Copy from another section').props.onClick();
  app.plan().props.onSection(0);
  assert.equal(app.plan().props.copyMode, true);
  app.button('Cancel copy').props.onClick();
  assert.equal(app.plan().props.copyMode, false);
});
test('door-count reduction keeps selection valid and new sections get defaults', () => {
  const app = appHarness(); app.plan().props.onSection(7);
  app.field('doorCount').props.onChange(2);
  assert.equal(app.plan().props.selected, 5);
  assert.equal(app.plan().props.layout.sections.length, 6);
  app.field('doorCount').props.onChange(4);
  assert.equal(app.plan().props.layout.sections[8].config.type, 'longitudinal');
});
test('standing overlay toggles without changing statistics; standing permission changes area', () => {
  const app = appHarness(); const original = app.plan().props.layout;
  app.find(n => n.props?.id === 'show-standing').props.onChange(false);
  assert.equal(app.plan().props.showStanding, false);
  assert.deepEqual(app.plan().props.layout, original);
  app.find(n => n.props?.id === 'standing-allowed').props.onChange(false);
  assert.equal(app.plan().props.layout.standingArea, 0);
  assert.equal(app.plan().props.layout.seats, original.seats);
});
test('reset all restores dimensions, sections, copy mode and toggles', () => {
  const app = appHarness(); const initial = app.plan().props;
  app.select('empty'); app.field('length').props.onChange(12);
  app.find(n => n.props?.id === 'standing-allowed').props.onChange(false);
  app.button('Copy from another section').props.onClick();
  app.button('Reset all').props.onClick();
  assert.deepEqual(app.plan().props.config, initial.config);
  assert.deepEqual(app.plan().props.layout, initial.layout);
  assert.equal(app.plan().props.copyMode, false);
  assert.equal(app.plan().props.showStanding, true);
});
test('blueprint exposes keyboard-operable sections and matching standing mask geometry', () => {
  const app = appHarness(); const plan = app.plan();
  const nodes = all(plan.type(plan.props));
  const sections = nodes.filter(n => n.props?.role === 'button');
  assert.equal(sections.length, 8);
  assert.ok(sections.every(n => n.props.tabIndex === 0 && typeof n.props['aria-label'] === 'string'));
  let prevented = false;
  sections[2].props.onKeyDown({key: ' ', preventDefault: () => {prevented = true;}});
  assert.equal(prevented, true); assert.equal(app.plan().props.selected, 2);
  const mask = nodes.find(n => n.type === 'mask');
  assert.equal(all(mask).filter(n => n.type === 'rect' && n.props.fill === 'black').length, plan.props.layout.sections.flatMap(s => s.occupied).length);
});

test('blueprint sibling keys stay unique across slider changes', () => {
  // Duplicate sibling keys make React reuse the wrong SVG nodes and can leave
  // old sections behind. Check the rendered tree, including mixed SVG lists.
  function assertUniqueKeys(node) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      const keys = node.filter(child => child?.key != null).map(child => child.key);
      assert.equal(new Set(keys).size, keys.length, `Duplicate SVG sibling keys: ${keys.join(', ')}`);
      node.forEach(assertUniqueKeys);
    } else {
      assertUniqueKeys(node.props?.children);
    }
  }
  const app = appHarness();
  const changes = [
    ['length', 22], ['width', 3], ['height', 4],
    ['doorCount', 4], ['doorOffset', 2], ['doorWidth', 1],
    ['doorCount', 2], ['doorCount', 6], ['length', 12],
    ['seatWidth', 0.6], ['seatPitch', 1.2],
  ];
  for (const change of [null, ...changes]) {
    if (change) app.field(change[0]).props.onChange(change[1]);
    const plan = app.plan();
    assertUniqueKeys(plan.type(plan.props));
  }
});

test('opposite sections have independent controls and copy behaviour', () => {
  const app = appHarness();
  app.select('transverse'); app.field('seatsPerRow').props.onChange(1);
  app.plan().props.onSection(1); // B1, across from A1.
  assert.equal(app.plan().props.layout.sections[1].label, 'B1');
  app.select('box'); app.field('seatsPerRow').props.onChange(2);
  let layout = app.plan().props.layout;
  assert.equal(layout.sections[0].config.type, 'transverse');
  assert.equal(layout.sections[0].config.seatsPerRow, 1);
  assert.equal(layout.sections[1].config.type, 'box');
  assert.equal(layout.sections[1].config.seatsPerRow, 2);
  app.button('Copy from another section').props.onClick();
  app.plan().props.onSection(0);
  assert.deepEqual(app.plan().props.layout.sections[1].config, app.plan().props.layout.sections[0].config);
  app.select('longitudinal');
  assert.equal(app.plan().props.layout.sections[1].config.type, 'longitudinal');
  assert.equal(app.plan().props.layout.sections[0].config.type, 'transverse');
});

test('door changes preserve bay and side settings and selected side', () => {
  const app = appHarness();
  app.select('empty'); app.plan().props.onSection(1); app.select('occupied');
  app.field('doorCount').props.onChange(5);
  assert.equal(app.plan().props.layout.sections[0].config.type, 'empty');
  assert.equal(app.plan().props.layout.sections[1].config.type, 'occupied');
  assert.equal(app.plan().props.layout.sections[10].label, 'A6');
  assert.equal(app.plan().props.layout.sections[10].config.type, 'longitudinal');
  app.plan().props.onSection(10);
  app.field('doorCount').props.onChange(2);
  const p = app.plan().props;
  assert.equal(p.layout.sections[p.selected].label, 'A3');
});

test('blueprint draws separate side targets and occupied shapes that leave the aisle clear', () => {
  const app = appHarness();
  app.select('occupied');
  const plan = app.plan(), nodes = all(plan.type(plan.props));
  const targets = nodes.filter(n => n.props?.role === 'button');
  const a = targets[0], b = targets[1];
  assert.match(a.props['aria-label'], /Section A1/);
  assert.match(b.props['aria-label'], /Section B1/);
  const rectA = all(a).find(n => n.props?.className === 'section-hit').props;
  const rectB = all(b).find(n => n.props?.className === 'section-hit').props;
  assert.equal(rectA.y + rectA.height, rectB.y);
  const occupied = all(a).find(n => n.type === 'rect' && n.props.fill === '#cbd5df').props;
  assert.ok(occupied.y + occupied.height < rectB.y);
  b.props.onKeyDown({key: 'Enter', preventDefault() {}});
  assert.equal(app.plan().props.selected, 1);
});

test('copy actions adapt seat counts to each destination without changing the selected source', () => {
  const app = appHarness();
  app.field('width').props.onChange(3.2);
  app.plan().props.onSection(3); // Wider B2 is the source.
  app.select('transverse'); app.field('seatsPerRow').props.onChange(3);
  app.button('Copy to other side').props.onClick();
  let p = app.plan().props;
  assert.equal(p.selected, 3);
  assert.equal(p.layout.sections[2].config.type, 'transverse');
  assert.equal(p.layout.sections[2].config.seatsPerRow, 2);
  assert.equal(p.layout.sections[3].config.seatsPerRow, 3);
  assert.equal(p.layout.sections[0].config.type, 'longitudinal');
  app.button('Copy from another section').props.onClick();
  app.button('Copy to all').props.onClick();
  p = app.plan().props;
  assert.equal(p.copyMode, false); assert.equal(p.selected, 3);
  for (const s of p.layout.sections) {
    assert.equal(s.config.type, 'transverse');
    assert.ok(s.config.seatsPerRow >= 2 && s.config.seatsPerRow <= 3);
  }
  app.plan().props.onSection(0); app.select('empty');
  assert.equal(app.plan().props.layout.sections[3].config.type, 'transverse');
});


test('one global aisle control updates every bay and supports reset', () => {
  const app = appHarness();
  app.field('width').props.onChange(3.2);
  app.plan().props.onSection(2); app.select('transverse'); app.field('seatsPerRow').props.onChange(2);
  app.plan().props.onSection(3); app.select('transverse');
  assert.equal(app.field('seatsPerRow').props.max, 3);
  app.field('seatsPerRow').props.onChange(3);
  let p = app.plan().props;
  assert.ok(p.layout.bays[1].offset < 0);
  assert.equal(app.render().filter(n => n.props?.name === 'aisleWidth').length, 1);
  app.field('aisleWidth').props.onChange(1.2);
  p = app.plan().props;
  assert.equal(p.layout.bays[1].minimumWidth, 1.2);
  assert.equal(p.layout.sections[3].config.seatsPerRow, 3);
  assert.equal(p.layout.sections[2].config.seatsPerRow, 1);
  assert.ok(p.layout.bays.every(b => b.minimumWidth === 1.2));
  assert.equal(p.config.aisleWidth, 1.2);
  app.plan().props.onSection(2);
  assert.equal(app.field('aisleWidth').props.value, 1.2);
  app.field('aisleWidth').props.onChange(0.6);
  assert.equal(app.plan().props.layout.bays[1].minimumWidth, 0.6);
  app.button('Reset all').props.onClick();
  assert.ok(app.plan().props.layout.bays.every(b => b.minimumWidth === 0.6));
});

test('automatic boundaries follow each bay without rendering aisle guides or a manual offset control', () => {
  const app = appHarness();
  app.field('width').props.onChange(3.2);
  app.plan().props.onSection(2); app.select('transverse'); app.field('seatsPerRow').props.onChange(2);
  app.plan().props.onSection(3); app.select('transverse'); app.field('seatsPerRow').props.onChange(3);
  const plan = app.plan(), nodes = all(plan.type(plan.props));
  const rects = nodes.filter(n => n.props?.className === 'section-hit');
  assert.equal(rects[2].props.y + rects[2].props.height, plan.props.layout.bays[1].center);
  assert.equal(rects[3].props.y, plan.props.layout.bays[1].center);
  assert.notEqual(rects[3].props.y, rects[1].props.y);
  assert.equal(nodes.filter(n => n.props?.className === 'aisle-guide').length, 0);
  assert.equal(app.render().filter(n => n.props?.name === 'aisleOffset').length, 0);
});

test('copying seating and resizing preserve the global aisle width', () => {
  const app = appHarness();
  app.plan().props.onSection(2); app.field('aisleWidth').props.onChange(0.9);
  app.plan().props.onSection(0); app.select('empty'); app.button('Copy to all').props.onClick();
  assert.equal(app.plan().props.layout.bays[1].minimumWidth, 0.9);
  assert.equal(app.plan().props.layout.bays[0].minimumWidth, 0.9);
  app.field('doorCount').props.onChange(5);
  assert.equal(app.plan().props.layout.bays[1].minimumWidth, 0.9);
  assert.equal(app.plan().props.layout.bays[5].minimumWidth, 0.9);
  app.field('doorCount').props.onChange(2);
  assert.equal(app.plan().props.layout.bays[1].minimumWidth, 0.9);
});

test('global aisle slider clamps when car or seat widths change', () => {
  const app = appHarness();
  app.field('aisleWidth').props.onChange(1.2);
  app.field('width').props.onChange(2.2);
  app.field('seatWidth').props.onChange(0.6);
  const p = app.plan().props;
  assert.equal(p.config.aisleWidth, 0.8);
  assert.equal(app.field('aisleWidth').props.max, 0.8);
  assert.ok(p.layout.bays.every(b => b.minimumWidth === 0.8));
});

// Exercise the numeric editor with persistent hooks, including prop changes
// from sliders or dependent limits. No DOM layout is simulated here.
function numberHarness(field) {
  const component = all(field.type(field.props)).find(n => n.type?.name === 'NumberEntry');
  assert.ok(component);
  let props = {...component.props}, cursor = 0, changed = false, effects = [], rendered;
  const states = [], deps = [];
  const dispatcher = {
    useState(initial) {
      const i = cursor++;
      if (!(i in states)) states[i] = typeof initial === 'function' ? initial() : initial;
      return [states[i], value => {
        const next = typeof value === 'function' ? value(states[i]) : value;
        changed ||= !Object.is(states[i], next); states[i] = next;
      }];
    },
    useEffect(effect, nextDeps) {
      const i = cursor++;
      if (!deps[i] || nextDeps.some((value, j) => !Object.is(value, deps[i][j]))) effects.push(effect);
      deps[i] = nextDeps;
    },
  };
  function render(patch = {}) {
    props = {...props, ...patch}; let result;
    const before = internals.ReactCurrentDispatcher.current;
    internals.ReactCurrentDispatcher.current = dispatcher;
    try {
      do {
        changed = false; cursor = 0; effects = [];
        result = component.type(props);
        effects.forEach(effect => effect());
      } while (changed);
    } finally {internals.ReactCurrentDispatcher.current = before;}
    rendered = all(result);
    return rendered.find(n => n.type === Input).props;
  }
  return {
    render,
    button: direction => {
      render();
      return rendered.find(n => n.props?.['aria-label']?.startsWith(direction > 0 ? 'Increase ' : 'Decrease ')).props;
    },
    step: (direction, modifiers = {}) => {
      render();
      rendered.find(n => n.props?.['aria-label']?.startsWith(direction > 0 ? 'Increase ' : 'Decrease ')).props.onClick(modifiers);
      return render();
    },
    type: value => {render().onInput({currentTarget: {value}}); return render();},
    blur: () => {const p = render(); p.onBlur({currentTarget: {value: p.value}}); return render();},
  };
}

test('number steppers and arrow keys apply decimal steps, clamp limits and handle editable drafts', () => {
  const app = appHarness(), editor = numberHarness(app.field('width'));
  const sync = () => editor.render({value: app.field('width').props.value});
  for (let i = 0; i < 4; i++) {sync(); editor.step(1);}
  assert.equal(app.plan().props.config.width, 3);
  sync(); editor.step(-1);
  assert.equal(app.plan().props.config.width, 2.95);
  sync(); editor.type('3.23'); editor.step(1);
  assert.equal(app.plan().props.config.width, 3.3);
  sync(); editor.type(''); editor.step(-1);
  assert.equal(app.plan().props.config.width, 3.25);
  app.field('width').props.onChange(3.6); sync();
  assert.equal(editor.button(1).disabled, true);
  assert.equal(editor.button(-1).disabled, false);
  let prevented = false;
  editor.render().onKeyDown({key: 'ArrowUp', preventDefault() {prevented = true;}});
  assert.equal(prevented, true);
  assert.equal(app.plan().props.config.width, 3.6);
  editor.render().onKeyDown({key: 'ArrowDown', preventDefault() {}});
  assert.equal(app.plan().props.config.width, 3.55);
  app.field('width').props.onChange(2.2); sync();
  assert.equal(editor.button(-1).disabled, true);
  editor.render().onKeyDown({key: 'ArrowDown', preventDefault() {}});
  assert.equal(app.plan().props.config.width, 2.2);
  assert.equal(editor.render().role, 'spinbutton');
  assert.equal(editor.button(1)['aria-controls'], editor.render().id);
});

test('Shift uses coarse increments for buttons and numeric keys, with optional fallback to the fine step', () => {
  const app = appHarness(), editor = numberHarness(app.field('width'));
  const sync = () => editor.render({value: app.field('width').props.value});
  editor.step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.width, 3.05);
  sync(); editor.step(1);
  assert.equal(app.plan().props.config.width, 3.1);
  sync(); editor.render().onKeyDown({key: 'ArrowDown', shiftKey: true, preventDefault() {}});
  assert.equal(app.plan().props.config.width, 2.85);
  sync(); editor.type('2.87'); editor.step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.width, 3.1);
  sync(); editor.render({coarseStep: undefined});
  editor.step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.width, 3.15);
  sync(); editor.render({disabled: true}); editor.step(-1, {shiftKey: true});
  assert.equal(app.plan().props.config.width, 3.15);
  numberHarness(app.field('length')).step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.length, 21);
  numberHarness(app.field('doorCount')).step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.doorCount, 5);
});

test('coarse steps respect dynamic limits and apply to section fields in super-compact mode', () => {
  const app = appHarness();
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(true);
  app.field('endLength').props.onChange(1.3);
  const editor = numberHarness(app.field('endLength'));
  editor.step(1, {shiftKey: true});
  assert.equal(app.plan().props.config.endLength, 1.4);
  app.field('doorOffset').props.onChange(0.5);
  const field = app.field('endLength');
  editor.render(all(field.type(field.props)).find(n => n.type?.name === 'NumberEntry').props);
  assert.equal(editor.button(1).disabled, true);
  editor.render().onKeyDown({key: 'ArrowUp', shiftKey: true, preventDefault() {}});
  assert.equal(app.plan().props.config.endLength, 0.4);
  app.select('occupied');
  numberHarness(app.field('occupiedWidth')).step(1, {shiftKey: true});
  assert.equal(app.plan().props.layout.sections[0].config.occupiedWidth, 1.05);
  assert.equal(app.plan().props.layout.sections[1].config.occupiedWidth, 0.8);
});

test('Shift arrow keys use coarse steps on sliders while preserving the regular step', () => {
  const app = appHarness();
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(false);
  function key(key, shiftKey) {
    const field = app.field('width');
    const slider = all(field.type(field.props)).find(n => n.type === Slider);
    assert.equal(slider.props.step, 0.05);
    let prevented = false;
    slider.props.onKeyDown({key, shiftKey, preventDefault() {prevented = true;}});
    return prevented;
  }
  assert.equal(key('ArrowRight', true), true);
  assert.equal(app.plan().props.config.width, 3.05);
  assert.equal(key('ArrowLeft', true), true);
  assert.equal(app.plan().props.config.width, 2.8);
  assert.equal(key('ArrowRight', false), false);
  assert.equal(key('Home', true), false);
  app.field('width').props.onChange(3.6);
  key('ArrowUp', true);
  assert.equal(app.plan().props.config.width, 3.6);
});

test('steppers work for integer and section settings in compact mode and follow dynamic bounds', () => {
  const app = appHarness();
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(true);
  numberHarness(app.field('doorCount')).step(1);
  assert.equal(app.plan().props.config.doorCount, 4);
  assert.equal(app.plan().props.layout.sections.length, 10);
  app.select('occupied'); numberHarness(app.field('occupiedWidth')).step(1);
  assert.equal(app.plan().props.layout.sections[0].config.occupiedWidth, 0.85);
  assert.equal(app.plan().props.layout.sections[1].config.occupiedWidth, 0.8);
  app.select('transverse');
  app.field('width').props.onChange(2.2);
  app.field('seatWidth').props.onChange(0.6);
  const editor = numberHarness(app.field('seatsPerRow'));
  assert.equal(editor.render().disabled, true);
  assert.equal(editor.button(1).disabled, true);
  assert.equal(editor.button(-1).disabled, true);
  app.field('width').props.onChange(3.6);
  const field = app.field('seatsPerRow');
  // A newly enabled field receives the updated limit and applied value.
  const entry = all(field.type(field.props)).find(n => n.type?.name === 'NumberEntry');
  editor.render(entry.props);
  assert.equal(editor.button(1).disabled, false);
  editor.step(1);
  assert.equal(app.plan().props.layout.sections[0].config.seatsPerRow, 2);
});

test('typed values allow intermediate drafts and apply using the same range and step as sliders', () => {
  const app = appHarness();
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(false);
  const editor = numberHarness(app.field('length'));
  editor.type(''); assert.equal(app.plan().props.config.length, 20);
  editor.type('21.27'); assert.equal(app.plan().props.config.length, 20);
  editor.blur(); assert.equal(app.plan().props.config.length, 21.3);
  const field = app.field('length');
  const slider = all(field.type(field.props)).find(n => n.props?.id === 'length');
  assert.equal(slider.props.value[0], 21.3);
  for (const key of ['min', 'max', 'step']) assert.equal(editor.render()[key], slider.props[key]);
  editor.type('999'); editor.blur(); assert.equal(app.plan().props.config.length, 30);
  editor.type('-10'); editor.blur(); assert.equal(app.plan().props.config.length, 12);
});

test('blank and invalid typed entries revert; Escape cancels a draft and Enter commits directly', () => {
  const app = appHarness(); const editor = numberHarness(app.field('width'));
  for (const value of ['', 'NaN', 'Infinity', 'invalid']) {
    editor.type(value); assert.equal(editor.blur().value, '2.8');
    assert.equal(app.plan().props.config.width, 2.8);
  }
  editor.type('3.23');
  editor.render().onKeyDown({key: 'Escape', preventDefault() {}});
  assert.equal(editor.render().value, '2.8');
  editor.blur(); assert.equal(app.plan().props.config.width, 2.8);
  editor.type('3.23'); let prevented = false;
  editor.render().onKeyDown({key: 'Enter', preventDefault() {prevented = true;}, currentTarget: {value: editor.render().value}});
  assert.ok(prevented);
  assert.equal(app.plan().props.config.width, 3.25);
});

test('number inputs follow slider updates, resets and changing dependent limits', () => {
  const app = appHarness(); const editor = numberHarness(app.field('aisleWidth'));
  editor.type('1.1');
  app.field('aisleWidth').props.onChange(0.9);
  assert.equal(editor.render({value: app.field('aisleWidth').props.value}).value, '0.9');
  app.field('width').props.onChange(2.2); app.field('seatWidth').props.onChange(0.6);
  const field = app.field('aisleWidth');
  assert.equal(editor.render({value: field.props.value, max: field.props.max}).value, '0.8');
  editor.type('1.2'); assert.equal(editor.blur().value, '0.8');
  app.button('Reset all').props.onClick();
  assert.equal(editor.render({value: app.field('aisleWidth').props.value, max: app.field('aisleWidth').props.max}).value, '0.6');
});

test('typed seat counts are integers, stay within layout limits and edit only the selected side', () => {
  const app = appHarness(); app.select('transverse');
  const editor = numberHarness(app.field('seatsPerRow'));
  editor.type('1.4'); editor.blur();
  assert.equal(app.plan().props.layout.sections[0].config.seatsPerRow, 1);
  assert.equal(app.plan().props.layout.sections[1].config.seatsPerRow, 2);
  editor.type('9'); editor.blur();
  assert.equal(app.plan().props.layout.sections[0].config.seatsPerRow, app.field('seatsPerRow').props.max);
  const beforeKey = app.field('seatsPerRow').key;
  app.plan().props.onSection(1); app.select('box');
  assert.notEqual(app.field('seatsPerRow').key, beforeKey); // Discard drafts when selecting a different section.
});

test('occupied width supports typed edits, copying and independent retained values', () => {
  const app = appHarness(); app.select('occupied');
  assert.equal(app.field('occupiedWidth').props.value, 0.8);
  const before = app.plan().props.layout;
  const editor = numberHarness(app.field('occupiedWidth'));
  editor.type('1.1'); editor.blur();
  let layout = app.plan().props.layout;
  assert.equal(layout.sections[0].config.occupiedWidth, 1.1);
  assert.equal(layout.sections[0].occupied[0].height, 1.1);
  assert.ok(Math.abs(before.standingArea - layout.standingArea - layout.sections[0].length * 0.3) < 1e-7);
  assert.equal(layout.sections[1].config.type, 'longitudinal');
  app.field('occupiedWidth').props.onChange(0.7);
  app.button('Copy to other side').props.onClick();
  layout = app.plan().props.layout;
  assert.equal(layout.sections[1].config.type, 'occupied');
  assert.equal(layout.sections[1].config.occupiedWidth, 0.7);
  app.button('Copy to all').props.onClick();
  assert.ok(app.plan().props.layout.sections.every(s => s.config.type === 'occupied' && s.config.occupiedWidth === 0.7));
  app.field('occupiedWidth').props.onChange(0.8);
  assert.equal(app.plan().props.layout.sections[0].config.occupiedWidth, 0.8);
  assert.equal(app.plan().props.layout.sections[1].config.occupiedWidth, 0.7);
  const oldKey = app.field('occupiedWidth').key;
  app.plan().props.onSection(1); assert.notEqual(app.field('occupiedWidth').key, oldKey);
  app.select('longitudinal');
  assert.equal(app.plan().props.layout.sections[1].config.occupiedWidth, 0.7);
  app.button('Reset all').props.onClick();
  assert.ok(app.plan().props.layout.sections.every(s => s.config.occupiedWidth === 0.8));
});

test('typed occupied width clamps to the opposite layout and updates after resizing', () => {
  const app = appHarness(); app.select('occupied');
  const editor = numberHarness(app.field('occupiedWidth'));
  editor.type('999'); editor.blur();
  let p = app.plan().props;
  assert.equal(p.layout.sections[0].config.occupiedWidth, app.field('occupiedWidth').props.max);
  assert.ok(p.layout.bays[0].width >= p.config.aisleWidth - 1e-7);
  app.field('width').props.onChange(2.2);
  p = app.plan().props;
  assert.ok(p.layout.sections[0].config.occupiedWidth <= app.field('occupiedWidth').props.max);
  assert.ok(p.layout.bays[0].width >= p.config.aisleWidth - 1e-7);
});

test('standing density accepts slider and typed values, updates statistics and resets', () => {
  const app = appHarness(); const initial = app.plan().props.layout;
  const stat = name => app.find(n => n.props?.['data-testid'] === `stat-${name}`).props.children;
  assert.equal(stat('standing-passengers'), 114);
  assert.equal(stat('total-passengers'), 182);
  app.field('standingDensity').props.onChange(6);
  assert.equal(stat('standing-passengers'), Math.floor(initial.standingArea * 6));
  assert.equal(stat('total-passengers'), initial.seats + Math.floor(initial.standingArea * 6));
  const editor = numberHarness(app.field('standingDensity'));
  editor.type('5'); editor.blur();
  assert.equal(app.plan().props.config.standingDensity, 5);
  assert.equal(stat('standing-passengers'), 142);
  assert.equal(stat('total-passengers'), 210);
  assert.deepEqual(app.plan().props.layout.sections, initial.sections);
  app.find(n => n.props?.id === 'standing-allowed').props.onChange(false);
  assert.equal(stat('standing-passengers'), 0);
  assert.equal(stat('total-passengers'), initial.seats);
  app.field('standingDensity').props.onChange(4);
  assert.equal(app.plan().props.config.standingDensity, 4);
  app.field('standingDensity').props.onChange(0);
  app.button('Reset all').props.onClick();
  assert.equal(app.plan().props.config.standingDensity, 4);
  assert.equal(stat('total-passengers'), 182);
});

function presetStorage(t, unavailable = false) {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  t.after(() => {if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete globalThis.localStorage;});
  const data = new Map();
  Object.defineProperty(globalThis, 'localStorage', {configurable: true, value: {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => {if (unavailable) throw Error('Quota exceeded'); data.set(key, value);},
  }});
}

test('named presets save snapshots, replace the same name, survive refresh and load atomically', t => {
  presetStorage(t);
  const app = appHarness();
  app.find(n => n.props?.id === 'preset-name').props.onChange({target: {value: 'Custom train'}});
  app.field('doorCount').props.onChange(5);
  app.plan().props.onSection(11); app.select('occupied'); app.field('occupiedWidth').props.onChange(0.65);
  app.find(n => n.props?.id === 'standing-allowed').props.onChange(false);
  const original = app.plan().props.layout;
  app.button('Save preset').props.onClick();
  app.button('Reset all').props.onClick();
  app.plan().props.onSection(2); app.button('Copy from another section').props.onClick();
  app.button('Load preset').props.onClick();
  assert.equal(app.plan().props.selected, 0); assert.equal(app.plan().props.copyMode, false);
  assert.deepEqual(app.plan().props.layout, original);
  assert.equal(app.find(n => n.props?.id === 'standing-allowed').props.checked, false);
  app.field('length').props.onChange(24); app.button('Save preset').props.onClick();
  assert.equal(app.find(n => n.props?.id === 'saved-presets').props.options.length, 1);
  const refreshed = appHarness();
  refreshed.find(n => n.props?.id === 'saved-presets').props.onValueChange('Custom train');
  refreshed.button('Load preset').props.onClick();
  assert.equal(refreshed.plan().props.config.length, 24);
  assert.equal(refreshed.plan().props.layout.sections[11].config.occupiedWidth, 0.65);
});

test('JSON file imports reject bad data without changing the design and report adjustments', async () => {
  const app = appHarness(); app.field('length').props.onChange(22);
  const before = app.plan().props.layout;
  const input = {files: [{text: async () => '{bad JSON'}], value: 'bad.json'};
  await app.find(n => n.props?.id === 'preset-file').props.onChange({currentTarget: input});
  assert.deepEqual(app.plan().props.layout, before); assert.equal(input.value, '');
  assert.match(app.find(n => n.props?.role === 'alert').props.children, /Invalid JSON/);
  const revision = app.render()[0].key;
  input.files = [{text: async () => JSON.stringify({name: 'Imported', config: {length: 99, doorCount: 2}, options: {showStanding: false}})}];
  await app.find(n => n.props?.id === 'preset-file').props.onChange({currentTarget: input});
  assert.equal(app.plan().props.config.length, 30);
  assert.equal(app.plan().props.layout.sections.length, 6);
  assert.equal(app.plan().props.showStanding, false);
  assert.equal(app.find(n => n.props?.id === 'preset-name').props.value, 'Imported');
  assert.notEqual(app.render()[0].key, revision);
  assert.match(app.find(n => n.props?.className === 'preset-status help').props.children, /adjusted/);
  assert.equal(app.button('Import JSON').props.disabled, false);
});

test('unavailable browser storage keeps saved presets usable for the current session', t => {
  presetStorage(t, true);
  const app = appHarness(); app.field('length').props.onChange(24);
  app.button('Save preset').props.onClick();
  assert.match(app.find(n => n.props?.className === 'preset-status help').props.children, /for this session/);
  app.button('Reset all').props.onClick(); app.button('Load preset').props.onClick();
  assert.equal(app.plan().props.config.length, 24);
});

test('end area controls support typed lengths, dynamic door limits and resets', () => {
  const app = appHarness();
  const editor = numberHarness(app.field('endLength'));
  editor.type('1.1'); editor.blur();
  assert.equal(app.plan().props.config.endLength, 1.1);
  assert.ok(app.plan().props.layout.endAreas.every(r => r.width === 1.1));
  assert.equal(app.render().filter(n => n.props?.name === 'endLength').length, 1);
  assert.equal(app.render().filter(n => n.props?.name === 'gangwayWidth').length, 1);
  app.field('doorOffset').props.onChange(0.5);
  assert.equal(app.field('endLength').props.max, 0.4);
  assert.equal(app.plan().props.config.endLength, 0.4);
  assert.ok(app.plan().props.layout.endAreas.every(r => Math.abs(r.width - 0.4) < 1e-7));
  app.field('gangwayWidth').props.onChange(2.4);
  app.field('width').props.onChange(2.2);
  assert.equal(app.plan().props.config.gangwayWidth, 2);
  app.button('Reset all').props.onClick();
  assert.equal(app.plan().props.layout.fixedOccupied.length, 0);
  assert.equal(app.plan().props.config.endLength, 0);
});

test('fixed end regions are outside all click targets and gangway toggles only affect the graphic', () => {
  const app = appHarness();
  app.field('endLength').props.onChange(1);
  const before = app.plan().props.layout;
  let plan = app.plan(), nodes = all(plan.type(plan.props));
  const fixed = nodes.find(n => n.props?.className === 'fixed-end');
  assert.equal(fixed.props.onClick, undefined); assert.equal(fixed.props.tabIndex, undefined);
  assert.equal(nodes.filter(n => n.props?.className === 'gangway').length, 0);
  app.find(n => n.props?.id === 'show-gangways').props.onChange(true);
  plan = app.plan(); nodes = all(plan.type(plan.props));
  assert.equal(nodes.filter(n => n.props?.className === 'gangway').length, 2);
  assert.deepEqual(plan.props.layout, before);
  app.find(n => n.props?.id === 'show-gangways').props.onChange(false);
  plan = app.plan(); nodes = all(plan.type(plan.props));
  assert.equal(nodes.filter(n => n.props?.className === 'gangway').length, 0);
  const mask = nodes.find(n => n.type === 'mask');
  assert.equal(all(mask).filter(n => n.type === 'rect' && n.props.fill === 'black').length,
    plan.props.layout.sections.flatMap(s => s.occupied).length + plan.props.layout.fixedOccupied.length);
});

test('end settings and the shared gangway toggle survive preset save and load', t => {
  presetStorage(t);
  const app = appHarness();
  app.field('endLength').props.onChange(1);
  app.field('gangwayWidth').props.onChange(1.5);
  app.find(n => n.props?.id === 'show-gangways').props.onChange(true);
  const before = app.plan().props;
  app.button('Save preset').props.onClick(); app.button('Reset all').props.onClick(); app.button('Load preset').props.onClick();
  const after = app.plan().props;
  assert.deepEqual(after.config, before.config); assert.deepEqual(after.layout, before.layout);
  assert.deepEqual(after.gangways, [true, true]);
});

test('end side strips cannot be selected while the central passage remains clear', () => {
  const app = appHarness();
  app.field('endLength').props.onChange(1.4);
  const plan = app.plan(), nodes = all(plan.type(plan.props));
  assert.equal(plan.props.layout.fixedOccupied.length, 4);
  // At the maximum end length, the end region fills the entire first/last
  // bay, so even its clear passage must have no seating-section target.
  for (const section of [0, 1, 6, 7].map(i => plan.props.layout.sections[i])) {
    assert.equal(section.hitAreas.length, 0);
    assert.equal(section.seats.length, 0);
  }
  for (const block of plan.props.layout.fixedOccupied) {
    const passage = plan.props.layout.endAreas[block.index];
    assert.ok(block.y + block.height <= passage.y + 1e-7 || block.y >= passage.y + passage.height - 1e-7);
  }
  for (const fixed of nodes.filter(n => n.props?.className === 'fixed-end')) {
    assert.equal(fixed.props.onClick, undefined); assert.equal(fixed.props.tabIndex, undefined);
  }
});

test('configuration panels collapse independently and retain designs and view preferences', t => {
  presetStorage(t);
  const app = appHarness();
  const ids = ['dimensions', 'doors', 'section', 'seats-standing', 'ends'];
  const toggle = id => app.find(n => n.props?.id === `config-${id}-toggle`);
  const content = id => app.find(n => n.props?.id === `config-${id}`);
  const initial = app.plan().props.layout;
  app.button('Save preset').props.onClick();
  for (const id of ids) {
    assert.equal(toggle(id).props['aria-expanded'], true);
    assert.equal(toggle(id).props['aria-controls'], content(id).props.id);
    toggle(id).props.onClick();
    assert.equal(toggle(id).props['aria-expanded'], false);
    assert.equal(content(id).props.hidden, true);
    assert.deepEqual(app.plan().props.layout, initial);
  }
  toggle('dimensions').props.onClick();
  assert.equal(content('dimensions').props.hidden, false);
  assert.equal(content('doors').props.hidden, true);
  app.field('width').props.onChange(3.2);
  assert.equal(app.plan().props.config.width, 3.2);
  app.plan().props.onSection(3);
  assert.equal(toggle('section').props['aria-label'], 'Expand Section B2');
  assert.equal(content('section').props.hidden, true);
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(true);
  assert.equal(content('ends').props.hidden, true);
  app.button('Load preset').props.onClick();
  assert.equal(content('dimensions').props.hidden, false);
  assert.equal(content('section').props.hidden, true);
  assert.deepEqual(app.plan().props.layout, initial);
  app.button('Reset all').props.onClick();
  assert.equal(content('dimensions').props.hidden, false);
  assert.equal(content('doors').props.hidden, true);
  assert.equal(content('ends').props.hidden, true);
  assert.deepEqual(app.plan().props.layout, initial);
});

test('blueprint targets exclude the whole end region and gangways remain centered', () => {
  const app = appHarness();
  app.field('width').props.onChange(3.2);
  app.field('endLength').props.onChange(0.5);
  app.select('transverse');
  app.plan().props.onSection(1);
  app.select('transverse');
  app.field('seatsPerRow').props.onChange(3);
  app.find(n => n.props?.id === 'show-gangways').props.onChange(true);
  const plan = app.plan(), nodes = all(plan.type(plan.props));
  assert.notEqual(plan.props.layout.bays[0].center, plan.props.config.width / 2);
  for (const target of nodes.filter(n => n.props?.className === 'section-hit')) {
    assert.ok(target.props.x >= 0.6 - 1e-7);
    assert.ok(target.props.x + target.props.width <= plan.props.config.length - 0.6 + 1e-7);
  }
  for (const end of plan.props.layout.endAreas) assert.equal(end.center, plan.props.config.width / 2);
});

test('native typing reaches the real bundled input and updates geometry without blur', () => {
  const app = appHarness();
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(false);
  const editor = numberHarness(app.field('width'));
  // Include the bundled Input wrapper so tests cover actual forwarded native
  // input events, not just calling the field's numeric callback directly.
  const hostInput = () => all(Input.render(editor.render(), null)).find(n => n.type === 'input').props;
  assert.equal(hostInput().type, 'text');
  assert.equal(hostInput().inputMode, 'decimal');
  hostInput().onInput({currentTarget: {value: '3.1'}});
  assert.equal(app.plan().props.config.width, 3.1);
  assert.equal(app.plan().props.layout.innerWidth, 2.9);
  editor.render({value: 3.1});
  hostInput().onInput({currentTarget: {value: '3.'}});
  assert.equal(app.plan().props.config.width, 3);
  assert.equal(editor.render({value: 3}).value, '3.'); // No forced rewrite while typing a decimal.
  hostInput().onInput({currentTarget: {value: '3.25'}});
  assert.equal(app.plan().props.config.width, 3.25);
  const field = app.field('width');
  assert.equal(all(field.type(field.props)).find(n => n.type === Slider).props.value[0], 3.25);
});

test('super-compact mode removes every slider but keeps typed controls and the global reset', () => {
  const app = appHarness(), before = app.plan().props.layout;
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(true);
  assert.equal(app.render()[0].props.className, 'super-compact');
  assert.deepEqual(app.plan().props.layout, before);
  for (const type of ['longitudinal', 'occupied', 'transverse', 'box', 'empty']) {
    app.select(type);
    const fields = app.render().filter(n => n.type?.name === 'Field');
    assert.ok(fields.length > 0);
    for (const field of fields) {
      const nodes = all(field.type(field.props));
      assert.equal(nodes.filter(n => n.type === Slider).length, 0);
      assert.equal(nodes.filter(n => n.props?.className === 'range-labels').length, 0);
      assert.ok(nodes.some(n => n.type?.name === 'NumberEntry'));
      assert.equal(nodes.some(n => n.props?.['aria-label']?.startsWith('Reset ')), false);
    }
  }
  numberHarness(app.field('length')).type('24');
  assert.equal(app.plan().props.config.length, 24);
  app.button('Reset all').props.onClick();
  assert.equal(app.render()[0].props.className, 'super-compact');
  assert.equal(app.plan().props.config.length, 20);
  app.find(n => n.props?.id === 'super-compact').props.onCheckedChange(false);
  for (const field of app.render().filter(n => n.type?.name === 'Field')) {
    assert.equal(all(field.type(field.props)).filter(n => n.type === Slider).length, 1);
  }
});
