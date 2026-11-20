import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import React from 'react';
import * as UI from '../src/index.js';
const h = React.createElement;
// Render component functions with a hook dispatcher. This checks dependency
// closure and host markup without a DOM; it does not simulate layout or effects.
function render(element) {
  if(element == null || typeof element !== 'object') return element;
  if(Array.isArray(element)) return element.map(render);
  const {type,props,ref} = element;
  if(typeof type === 'string') return {...element,props:{...props,children:render(props.children)}};
  if(type === Symbol.for('react.fragment')) return render(props.children);
  if(type?.$$typeof === Symbol.for('react.provider')) {
    const ctx=type._context, before=ctx._currentValue;ctx._currentValue=props.value;
    try{return render(props.children)}finally{ctx._currentValue=before;}
  }
  if(type?.$$typeof === Symbol.for('react.context')) return render(props.children(type._currentValue));
  if(type?.$$typeof === Symbol.for('react.memo')) return render(h(type.type,props));
  if(type?.$$typeof === Symbol.for('react.forward_ref')) return render(type.render(props,ref));
  if(typeof type === 'function') return render(type(props));
  throw new Error(`Unsupported element ${String(type)}`);
}
let id=0;
const dispatcher = {
  useState: initial=>[typeof initial==='function'?initial():initial,()=>{}],
  useReducer: (reducer,initial,init)=>[init?init(initial):initial,()=>{}],
  useRef: current=>({current}),useMemo: fn=>fn(),useCallback:fn=>fn,
  useEffect:()=>{},useLayoutEffect:()=>{},useInsertionEffect:()=>{},useImperativeHandle:()=>{},
  useContext:ctx=>ctx._currentValue,useId:()=>`test-${++id}`,
  useSyncExternalStore:(subscribe,snapshot)=>snapshot(),useDebugValue:()=>{}
};
function host(element) {
  const internals=React.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED;
  const before=internals.ReactCurrentDispatcher.current;
  internals.ReactCurrentDispatcher.current=dispatcher;
  try{return render(element)}finally{internals.ReactCurrentDispatcher.current=before;}
}
function all(node) {return !node||typeof node!=='object'?[]:Array.isArray(node)?node.flatMap(all):[node,...all(node.props?.children)];}
test('all API exports can render without game services',()=>{
  for(const [name,Component] of Object.entries(UI.components)) {
    const props=name==='SubwayButton'||name==='MainMenuButton'?{text:name,onClick:()=>{}}:{};
    let element=h(Component,props);
    if(name.startsWith('Tooltip') && name!=='TooltipProvider') {
      if(name!=='Tooltip') element=h(UI.Tooltip,null,element);
      element=h(UI.TooltipProvider,null,element);
    }
    assert.doesNotThrow(()=>host(element),name);
  }
  assert.equal(Object.keys(UI.components).length,18);
});
test('Button variants, callback, Slot and disabled forwarding',()=>{
  let clicks=0;
  const button=host(h(UI.Button,{variant:'destructive',size:'sm',disabled:true,onClick:()=>clicks++},'Delete'));
  assert.equal(button.type,'button');assert.equal(button.props.disabled,true);
  assert.match(button.props.className,/bg-destructive/);button.props.onClick({});assert.equal(clicks,1);
  assert.equal(host(h(UI.Button,{asChild:true},h('a',{href:'#demo'},'Link'))).type,'a');
});
test('Input affixes, label association and input ref remain intact',()=>{
  const ref={current:null};
  const nodes=all(host(h(UI.Input,{id:'fare',prefix:'$',suffix:'per trip',value:'2.50',readOnly:true,ref})));
  const input=nodes.find(x=>x.type==='input');assert.equal(input.props.id,'fare');assert.equal(input.ref,ref);
  assert.equal(input.props.value,'2.50');assert.equal(nodes.filter(x=>x.type==='span').length,2);
  assert.equal(host(h(UI.Label,{htmlFor:'fare'},'Fare')).props.htmlFor,'fare');
});
test('Slider emits API array values and commits on keyboard/blur',()=>{
  const changes=[], commits=[];
  const input=host(h(UI.Slider,{value:[25],min:0,max:100,onValueChange:v=>changes.push(v),onValueCommit:v=>commits.push(v)}));
  assert.equal(input.props.type,'range');
  input.props.onChange({target:{value:'60'}});input.props.onKeyUp({currentTarget:{value:'60'}});input.props.onBlur({currentTarget:{value:'60'}});
  assert.deepEqual(changes,[[60]]);assert.deepEqual(commits,[[60]]);
});
test('Progress reports value to assistive technology',()=>{
  const progress=host(h(UI.Progress,{value:35,'aria-label':'Allocation'}));
  assert.equal(progress.props.role,'progressbar');assert.equal(progress.props['aria-valuenow'],35);
  assert.match(progress.props.children.props.style.transform,/-65%/);
});
test('Switch preserves controlled checked and disabled state',()=>{
  const nodes=all(host(h(UI.Switch,{checked:true,disabled:true,'aria-label':'Service'})));
  const control=nodes.find(n=>n.props?.role==='switch');
  assert.equal(control.props['aria-checked'],true);assert.equal(control.props.disabled,true);
});
test('Sign buttons support native keyboard focus and preserve arrow',()=>{
  let clicks=0;const button=host(h(UI.MainMenuButton,{text:'Build',onClick:()=>clicks++}));
  assert.equal(button.type,'button');assert.equal(button.props.type,'button');
  button.props.onClick();assert.equal(clicks,1);
  assert.ok(all(button).find(x=>x.type==='svg'));
});
test('game CSS is preserved except optional remote font imports',()=>{
  const manifest=JSON.parse(fs.readFileSync('src/manifest.json','utf8'));
  const sha256=data=>createHash('sha256').update(data).digest('hex');
  const css=fs.readFileSync('styles/game.css','utf8');
  assert.equal(sha256(css),manifest.sha256.exportedStylesheet);
  for(const [name,hash] of Object.entries(manifest.sha256.fonts)) assert.equal(sha256(fs.readFileSync('fonts/tex-gyre/'+name)),hash);
  for(const m of css.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)) assert.ok(fs.existsSync(path.resolve('styles',m[1])),m[1]);
  assert.match(css,/\.dark\s*\{/);assert.match(css,/--primary: 0 0% 9%/);
});
