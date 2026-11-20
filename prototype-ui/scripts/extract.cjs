// Run: node --expose-internals scripts/extract.cjs
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const acorn = require('internal/deps/acorn/acorn/dist/acorn');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root, '../index-Da91s8LW.js'), 'utf8');
const ast = acorn.parse(source, {ecmaVersion: 'latest', sourceType: 'module'});
const declarations = new Map();
function bindings(n, out = new Set()) {
  if (!n) return out;
  if (n.type === 'Identifier') out.add(n.name);
  else if (n.type === 'RestElement') bindings(n.argument, out);
  else if (n.type === 'AssignmentPattern') bindings(n.left, out);
  else if (n.type === 'ArrayPattern') n.elements.forEach(x => bindings(x, out));
  else if (n.type === 'ObjectPattern') n.properties.forEach(x => bindings(x.value || x.argument, out));
  return out;
}
for (const n of ast.body) {
  if (n.type === 'VariableDeclaration') for (const d of n.declarations) for (const name of bindings(d.id)) declarations.set(name, {node: d, text: `${n.kind} ${source.slice(d.start, d.end)};`});
  if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') declarations.set(n.id.name, {node: n, text: source.slice(n.start, n.end)});
}
function children(n, cb) {
  for (const [key,v] of Object.entries(n)) {
    if (key === 'start' || key === 'end') continue;
    if (Array.isArray(v)) v.forEach(x => { if (x?.type) cb(x, key); });
    else if (v?.type) cb(v, key);
  }
}
function references(node) {
  const refs = new Set();
  function collect(n, scope, first = false) {
    if (n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration') {if(n.id) scope.add(n.id.name); if(!first) return;}
    if (!first && /FunctionExpression|ArrowFunctionExpression/.test(n.type)) return;
    if (n.type === 'VariableDeclarator') bindings(n.id, scope);
    if (n.type === 'CatchClause') bindings(n.param, scope);
    children(n,x=>collect(x,scope));
  }
  function walk(n, scopes, parent, key, first = false) {
    if (/Function/.test(n.type)) {
      const local = new Set();
      if(n.id) local.add(n.id.name);
      n.params?.forEach(p=>bindings(p,local));
      if(n.body) collect(n.body,local,true);
      scopes = [...scopes,local];
    }
    if (n.type === 'Identifier') {
      const property = (parent?.type === 'MemberExpression' && key === 'property' && !parent.computed) || ((parent?.type === 'Property' || parent?.type === 'MethodDefinition') && key === 'key' && !parent.computed && !parent.shorthand);
      if (!property && !scopes.some(s=>s.has(n.name))) refs.add(n.name);
    }
    children(n,(x,k)=>walk(x,scopes,n,k));
  }
  const top = new Set(); collect(node,top,true); walk(node,[top]);
  return refs;
}
const api = ['Button','Card','CardContent','CardDescription','CardHeader','CardTitle','Progress','Slider','Switch','Label','Input','Badge','Tooltip','TooltipContent','TooltipProvider','TooltipTrigger','SubwayButton','MainMenuButton'];
const roots = api.filter(x => x !== 'MainMenuButton').map(x => x === 'Label' ? 'Label$1' : x);
const external = new Set(['reactExports','React','jsxRuntimeExports','reactDomExports','useUISounds','useFocusable']);
function closure(names, excluded = external) {
  const seen = new Set();
  function add(name) {
    if(seen.has(name) || excluded.has(name)) return;
    const d = declarations.get(name);
    if(!d) return;
    seen.add(name);
    for(const dep of references(d.node)) add(dep);
  }
  names.forEach(add);
  return [...seen].map(n => declarations.get(n)).sort((a,b)=>a.node.start-b.node.start);
}
const parts = closure([...roots, 'cn$1', 'buttonVariants', 'badgeVariants', 'TooltipPortal']);
const rotation = ast.body.find(n => n.type === 'ExpressionStatement' && source.slice(n.start,n.end).endsWith(')(_0x24be, 591748);'));
const context = {};
vm.runInNewContext([declarations.get('_0x24be').text, declarations.get('_0x571b').text, source.slice(rotation.start,rotation.end), 'result = _0x571b(1053)'].join('\n'), context, {timeout:1000});
let code = parts.map(x=>x.text).join('\n');
code = code.replace('className: cn$1("relative h-4', 'value,\n    className: cn$1("relative h-4');
const subwayStart = code.indexOf('function SubwayButton(');
code = code.slice(0,subwayStart) + code.slice(subwayStart).replace('onClick();', 'onClick?.();').replace('"div",\n    {\n      className: cn$1(', '"button",\n    {\n      type: "button",\n      className: cn$1(');
const header = `// Extracted from Subway Builder 1.7.22. See PROVENANCE.md.\nimport * as reactExports from 'react';\nimport React from 'react';\nimport * as jsxRuntimeExports from 'react/jsx-runtime';\nimport * as reactDomExports from 'react-dom';\nconst noop = () => {};\nconst useUISounds = () => ({playClick: noop, playHover: noop});\nconst useFocusable = () => ({ref: undefined, focused: false});\n`;
const footer = `\nconst MainMenuButton = ({text, onClick, arrowBearing = 45}) => jsxRuntimeExports.jsx(SubwayButton, {text, onClick, size:'lg', arrowBearing, reverseArrow:true, className:${JSON.stringify(context.result)}});\nconst components = {${api.map(x=>x==='Label'?'Label: Label$1':x).join(', ')}};\nexport {${api.map(x=>x==='Label'?'Label$1 as Label':x).join(', ')}, TooltipPortal, cn$1 as cn, buttonVariants, badgeVariants, components};\n`;
fs.writeFileSync(path.join(root,'src/index.js'), header+code+footer);
fs.mkdirSync(path.join(root,'vendor'),{recursive:true});
const runtime = closure(['React','jsxRuntimeExports','reactDomExports','clientExports'], new Set());
fs.writeFileSync(path.join(root,'vendor/runtime.js'), '// React runtime from supplied game. See THIRD_PARTY_NOTICES.txt for original notices.\n'+runtime.map(x=>x.text).join('\n')+'\nexport {React, reactExports, jsxRuntimeExports, reactDomExports, clientExports};\n');
fs.writeFileSync(path.join(root,'src/manifest.json'),JSON.stringify({source:'index-Da91s8LW.js',api:'SubwayBuilderAPI.components',components:api,mainMenuClass:context.result,extractedDeclarations:parts.length},null,2)+'\n');
console.log(`Extracted ${api.length} API components (${parts.length} declarations); runtime ${runtime.length} declarations. MainMenuButton: ${context.result}`);
