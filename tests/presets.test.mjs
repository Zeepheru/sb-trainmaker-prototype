import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {DEFAULTS, DEFAULT_SECTION, DEFAULT_OPTIONS} from '../src/config.ts';
import {calculate} from '../src/model.ts';
import {validatePreset, parsePreset, serializePreset, presetFilename, readPresetLibrary, writePresetLibrary} from '../src/presets.ts';

test('asymmetric layouts, global settings and options survive a JSON round trip', () => {
  const config = {...DEFAULTS, width: 3.2, doorCount: 4, standingDensity: 5};
  const sections = Array.from({length:10}, (_, i) => ({...DEFAULT_SECTION, type:'transverse', seatsPerRow:i%2?3:2}));
  sections[0] = {...DEFAULT_SECTION, type:'occupied', occupiedWidth:0.65};
  const original = {version:1, name:'My custom train', config, sections, options:{...DEFAULT_OPTIONS,standingAllowed:false,showStanding:false}};
  const saved = serializePreset(original), {preset,adjusted} = parsePreset(saved);
  assert.equal(adjusted, false);
  assert.deepEqual(preset, original);
  assert.deepEqual(calculate(preset.config, preset.sections, preset.options.standingAllowed), calculate(config, sections, false));
  assert.equal(serializePreset(preset), saved);
});
test('minimal hand-written presets fill defaults and discard derived or unknown properties', () => {
  const {preset} = parsePreset('{"name":"Short","config":{"length":14,"unknown":123},"seats":999}');
  assert.equal(preset.config.length,14); assert.equal(preset.sections.length,8);
  assert.deepEqual(preset.options, DEFAULT_OPTIONS);
  assert.ok(preset.sections.every(s=>s.type==='longitudinal'));
  assert.equal(preset.config.unknown,undefined); assert.equal(preset.seats,undefined);
});
test('out-of-range numbers and conflicting layouts are adjusted before use', () => {
  const input = {config:{width:2.2,aisleWidth:99}, sections:Array.from({length:8},()=>({type:'transverse',seatsPerRow:3}))};
  const {preset,adjusted}=validatePreset(input);
  assert.equal(adjusted,true); assert.ok(preset.config.aisleWidth<99);
  const r=calculate(preset.config,preset.sections);
  assert.ok(r.bays.every(b=>b.width>=preset.config.aisleWidth-1e-7));
  assert.equal(input.config.aisleWidth,99); assert.equal(input.sections[0].seatsPerRow,3);
});
test('malformed JSON, invalid versions, unknown types and wrong shapes are rejected', () => {
  assert.throws(()=>parsePreset('{'), /Invalid JSON/);
  for(const raw of [null, [], {}, {version:2,config:{}}, {config:{length:'20'}}, {config:{width:Infinity}}, {config:{},options:{standingAllowed:0}}, {config:{},sections:[]}, {config:{},sections:Array(8).fill(null)}, {config:{},sections:Array(8).fill({type:'unknown'})}]) {
    assert.throws(()=>validatePreset(raw));
  }
});
test('example JSON imports without adjustments and uses a safe download filename', async () => {
  const {preset,adjusted}=parsePreset(await fs.readFile(new URL('../presets/metro-2-3.json',import.meta.url),'utf8'));
  assert.equal(adjusted,false); assert.equal(preset.sections[1].seatsPerRow,3);
  assert.equal(presetFilename('../My train / config'), 'My-train-config.json');
});
test('preset library survives storage round trips and handles inaccessible or invalid storage', t => {
  const before=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  t.after(()=>{if(before) Object.defineProperty(globalThis,'localStorage',before); else delete globalThis.localStorage;});
  let stored=null;
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>stored,setItem:(_key,value)=>{stored=value;}}});
  const preset=validatePreset({name:'Saved',config:{}}).preset;
  assert.equal(writePresetLibrary([preset]),true); assert.deepEqual(readPresetLibrary(),[preset]);
  stored='bad JSON'; assert.deepEqual(readPresetLibrary(),[]);
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('Blocked');}});
  assert.equal(writePresetLibrary([preset]),false); assert.deepEqual(readPresetLibrary(),[]);
});

test('shared end settings round trip and missing settings use defaults', () => {
  const older = validatePreset({name:'Older train',config:{}}).preset;
  assert.equal(older.config.endLength,0); assert.equal(older.options.showGangways,false);
  const {preset,adjusted} = parsePreset(serializePreset({...older,
    config:{...older.config,endLength:1.2,gangwayWidth:1.5},
    options:{...older.options,showGangways:true},
  }));
  assert.equal(adjusted,false);
  assert.equal(preset.config.endLength,1.2); assert.equal(preset.config.gangwayWidth,1.5);
  assert.equal(preset.options.showGangways,true);
  assert.throws(()=>validatePreset({...older,options:{showGangways:'yes'}}),/must be true or false/);
});

test('independent-end presets migrate using end 1 with fallback to end 2 and explicit shared values win', () => {
  const old = {config:{end1Length:1.2,end2Length:0.4,end1GangwayWidth:1.5,end2GangwayWidth:0.5}, options:{end1Gangway:true,end2Gangway:false}};
  const migrated = validatePreset(old);
  assert.equal(migrated.adjusted,true);
  assert.equal(migrated.preset.config.endLength,1.2);
  assert.equal(migrated.preset.config.gangwayWidth,1.5);
  assert.equal(migrated.preset.options.showGangways,true);
  assert.equal(migrated.preset.config.end1Length,undefined);
  const fallback = validatePreset({config:{end2Length:0.7},options:{end2Gangway:true}}).preset;
  assert.equal(fallback.config.endLength,0.7); assert.equal(fallback.options.showGangways,true);
  const shared = validatePreset({...old,config:{...old.config,endLength:0.5,gangwayWidth:1},options:{...old.options,showGangways:false}}).preset;
  assert.equal(shared.config.endLength,0.5); assert.equal(shared.config.gangwayWidth,1);
  assert.equal(shared.options.showGangways,false);
});
