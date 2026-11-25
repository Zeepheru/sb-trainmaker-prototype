import test from 'node:test';
import assert from 'node:assert/strict';
import { initialDesign, normalizeDesign, calculateCar, setStatistics, editGlobal, editCarType } from '../src/train-model.ts';
import { editBogies, bogieEnvelope, placementLimits, setCarPositions } from '../src/bogies.ts';
import { validatePreset, parsePreset, serializePreset } from '../src/presets.ts';
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6, `${a} != ${b}`);
const report = d => setStatistics(d).bogies;
function consist(lengths=[20,20]) {
  const d=initialDesign();
  d.globals.maxHeight=7;
  d.carTypes=lengths.map((length,i)=>({...structuredClone(d.carTypes[0]),id:`type-${i+1}`,length}));
  d.cars=lengths.map((_,i)=>({id:`car-${i+1}`,typeId:`type-${i+1}`,reversed:false}));
  return normalizeDesign(d);
}
test('standard bogies use physical ends, shared center distances and explicit clearance envelopes',()=>{
  let d=consist([15,25]);
  assert.equal(report(d).errors.length,0);
  const env = bogieEnvelope(d.bogies);
  close(env.width, 2.975);
  close(env.height, 0.715);
  let cars=setCarPositions(d), bogies=report(d).bogies;
  close(bogies[0].x,cars[0].start+2.5);
  close(bogies[1].x,cars[0].start+cars[0].length-2.5);
  d=normalizeDesign(editBogies(d,{alignment:'centers'}));
  close(d.bogies.centerDistance,14.7-5);
  bogies=report(d).bogies;
  close(bogies[1].x-bogies[0].x,d.bogies.centerDistance);
  close(bogies[3].x-bogies[2].x,d.bogies.centerDistance);
  d=normalizeDesign(editBogies(d,{alignment:'offset'}));
  close(d.bogies.offset,placementLimits(d).standard.max);
  assert.equal(report(d).errors.length,0);
  assert.deepEqual(normalizeDesign(d),d,'fine-grained feasible endpoints remain stable');
});
test('Jacobs bogies are centered in set gaps, counted on both cars and independent of reversal',()=>{
  let d=consist([18,24,16]);
  d=normalizeDesign(editBogies(d,{mode:'jacobs',articulatedAxles:1}));
  const cars=setCarPositions(d), r=report(d);
  assert.equal(r.bogies.length,4);
  close(r.bogies[1].x,cars[0].slotEnd);
  close(r.bogies[2].x,cars[1].slotEnd);
  assert.equal(r.bogies[1].axles,1);
  assert.equal(r.bogies[0].axles,2);
  assert.equal(r.errors.length,0);
  d.cars[1].reversed=true;
  assert.deepEqual(report(d).bogies,r.bogies);
  d.bogies.articulatedAxles=2;
  assert.equal(editBogies(d,{axles:1}),d);
  d.cars=d.cars.slice(0,1);
  d=normalizeDesign(d);
  assert.equal(d.bogies.mode,'standard');
});
test('equal distribution retains invalid geometry, detects overlap and clamps counts after removing cars',()=>{
  let d=consist([6,6]);
  d=normalizeDesign(editBogies(d,{mode:'equal',count:4}));
  const r=report(d), positions=r.bogies.map(b=>b.x);
  close(positions[1]-positions[0],positions[2]-positions[1]);
  assert.ok(r.errors.some(e=>e.includes('overlaps')));
  assert.ok(r.errors.some(e=>e.includes('more than two')));
  assert.ok(r.bogies.every(b=>b.errors.length>0));
  d.cars.pop(); d=normalizeDesign(d);
  assert.equal(d.bogies.count,2);
});
test('small cars preserve impossible offset ranges as editable invalid drafts',()=>{
  let d=consist([3]);
  const old=d.bogies.offset;
  assert.ok(placementLimits(d).standard.max<placementLimits(d).standard.min);
  assert.equal(d.bogies.offset,old);
  d=normalizeDesign(editBogies(d,{offset:1.3}));
  assert.equal(d.bogies.offset,1.3);
  assert.ok(report(d).errors.length>0);
  const saved=validatePreset({version:2,name:'Invalid draft',design:d}).preset;
  assert.equal(saved.invalid,true);
  const loaded=parsePreset(serializePreset(saved)).preset;
  assert.deepEqual(loaded,saved);
});
test('floor and stair clearance errors preserve placement and only flag affected bogies',()=>{
  let d=consist([20,20]);
  d=editCarType(d,'type-1',{mode:'low'});
  const r=report(d);
  assert.ok(r.bogies.slice(0,2).some(b=>b.errors.some(e=>e.includes('mid-floor')||e.includes('stair'))));
  assert.ok(r.bogies.slice(2).every(b=>b.errors.length===0));
  d=editCarType(d,'type-1',{mode:'double-uniform'});
  assert.equal(report(d).errors.length,0,'lower decks at mid-floor elevation support wheels');
  const centers=report(d).bogies.map(b=>b.x);
  d=editGlobal(d,'midFloorHeight',0.7);
  assert.deepEqual(report(d).bogies.map(b=>b.x),centers);
  assert.ok(report(d).errors.some(e=>e.includes('underside')));
});
test('zero-length end mid decks move end areas and gangways to lower decks',()=>{
  for(const mode of ['low','double','double-two']) {
    let d=consist([30]);
    d=editCarType(d,'type-1',{mode,symmetric:false,offsets:mode==='double-two'?[0,12,0,12]:[0,0,0,0]});
    const l=calculateCar(d.globals,d.carTypes[0]);
    assert.ok(l.ends.every(e=>e.level==='lower'));
    assert.ok(l.ends.every(e=>e.gangway));
    assert.deepEqual(normalizeDesign(d),d);
  }
});
function lowFloorCovered() {
  let d=editGlobal(initialDesign(),'uniformLowFloor',true);
  d=editCarType(d,'type-1',{doors:{'lower-0':{count:0,front:1,rear:1}}});
  for(const s of calculateCar(d.globals,d.carTypes[0]).sections)
    d.carTypes[0].sections[s.key]={type:'occupied',occupiedWidth:1,seatsPerRow:2,direction:'left'};
  return normalizeDesign(d);
}
test('uniform low floor requires full housing coverage; width conflicts are separate frontal errors',()=>{
  let d=lowFloorCovered();
  assert.equal(report(d).errors.length,0);
  const layout=calculateCar(d.globals,d.carTypes[0]);
  assert.ok(layout.decks.every(deck=>deck.elevation===d.globals.lowerFloorHeight));
  const key=Object.keys(d.carTypes[0].sections)[0];
  d.carTypes[0].sections[key].type='longitudinal';
  d=normalizeDesign(d);
  assert.ok(report(d).errors.some(e=>e.includes('coverage')));
  d=lowFloorCovered();
  d=editGlobal(d,'gauge',600);
  assert.equal(report(d).aisleError,true);
  assert.ok(report(d).bogies.every(b=>b.errors.length===0),'aisle width errors highlight the frontal housings');
});
test('low floor toggle caps diameter and returns to a uniform deck above the wheels',()=>{
  let d=consist([20,20]);
  d=normalizeDesign(editBogies(d,{diameter:1100}));
  d=editGlobal(d,'uniformLowFloor',true);
  assert.equal(d.bogies.diameter,800);
  assert.ok(d.carTypes.every(t=>t.mode==='uniform'));
  d=editGlobal(d,'lowerFloorHeight',1);
  assert.equal(d.globals.lowerFloorHeight,1);
  d=editGlobal(d,'uniformLowFloor',false);
  assert.ok(d.globals.midFloorHeight-0.1>=1.1*d.bogies.diameter/1000-1e-7);
  assert.ok(d.carTypes.every(t=>t.mode==='uniform'));
});
test('type overlays union actual occurrences, mirror local coordinates and exclude unused types',()=>{
  let d=consist([20]);
  d.cars.push({id:'second',typeId:'type-1',reversed:true});
  d.carTypes.push({...structuredClone(d.carTypes[0]),id:'unused'});
  d=normalizeDesign(d);
  d=normalizeDesign(editBogies(d,{mode:'equal',count:3,rearOverride:true,rearOffset:5}));
  assert.equal(d.bogies.rearOffset,5);
  const r=report(d), cars=setCarPositions(d), limits=r.typeEnvelopes['type-1'];
  assert.deepEqual(r.typeEnvelopes.unused,[]);
  for(const car of cars) for(const b of r.bogies) {
    const a=Math.max(car.start,b.x-b.width/2), z=Math.min(car.start+car.length,b.x+b.width/2);
    if(z<=a)continue;
    const local=car.reversed?car.length-(z-car.start):a-car.start;
    assert.ok(limits.some(l=>l.x<=local+1e-6&&l.x+l.width>=local+z-a-1e-6));
  }
});

test('rear overrides inherit once and preserve their saved value while disabled',()=>{
  let d=consist();
  d=normalizeDesign(editBogies(d,{frontOffset:3}));
  d=normalizeDesign(editBogies(d,{rearOverride:true}));
  assert.equal(d.bogies.rearOffset,3);
  d=normalizeDesign(editBogies(d,{rearOffset:4}));
  d=normalizeDesign(editBogies(d,{rearOverride:false,frontOffset:2.5}));
  d=normalizeDesign(editBogies(d,{rearOverride:true}));
  assert.equal(d.bogies.rearOffset,4);
});

test('per-instance footprints keep errors local and reverse into canonical type coordinates',()=>{
  let d=consist([20]);
  Object.assign(d.carTypes[0],{mode:'low',offsets:[5,5,2,2]});
  d.cars.push({id:'second',typeId:'type-1',reversed:true});
  d=normalizeDesign(d);
  d=normalizeDesign(editBogies(d,{mode:'equal',count:2,frontOffset:8,rearOverride:true,rearOffset:2.5}));
  const r=report(d);
  assert.equal(r.carEnvelopes['car-1'].length,1);
  assert.equal(r.carEnvelopes.second.length,1);
  assert.equal(r.carEnvelopes['car-1'][0].invalid,true);
  assert.equal(r.carEnvelopes.second[0].invalid,false);
  close(r.carEnvelopes.second[0].x,2.5-r.bogies[1].width/2);
  assert.ok(r.typeEnvelopes['type-1'].some(e=>e.invalid));
});

test('small seating remainders bridge wheel-housing coverage beside cab and occupied ends',()=>{
  for(const kind of ['cab','occupied']) {
    let d=editGlobal(initialDesign(),'uniformLowFloor',true);
    d=editCarType(d,'type-1',{doors:{'lower-0':{count:0,front:1,rear:1}},
      ends:d.carTypes[0].ends.map(e=>({...e,kind,length:1.3}))});
    for(const section of calculateCar(d.globals,d.carTypes[0]).sections)
      d.carTypes[0].sections[section.key]={type:'transverse',seatsPerRow:2,occupiedWidth:1,direction:'right'};
    d=normalizeDesign(d);
    assert.deepEqual(report(d).errors,[],kind);
    d=editCarType(d,'type-1',{ends:d.carTypes[0].ends.map(e=>({...e,length:1.2}))});
    assert.ok(report(d).errors.some(e=>e.includes('coverage')),kind);
  }
});
