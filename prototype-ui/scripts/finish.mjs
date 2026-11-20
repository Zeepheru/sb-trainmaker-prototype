import fs from 'node:fs';
import path from 'node:path';
import {reactExports, reactDomExports} from '../vendor/runtime.js';
for (const [name, binding, values] of [['react','reactExports',reactExports],['react-dom','reactDomExports',reactDomExports]]) {
  fs.writeFileSync(`vendor/${name}.js`, `import {${binding}} from './runtime.js';\nexport default ${binding};\nexport const {${Object.keys(values).join(', ')}} = ${binding};\n`);
}
fs.writeFileSync('vendor/jsx-runtime.js', "import {jsxRuntimeExports} from './runtime.js';\nexport const {jsx, jsxs, Fragment} = jsxRuntimeExports;\n");
fs.writeFileSync('vendor/client.js', "import {clientExports} from './runtime.js';\nexport const {createRoot, hydrateRoot} = clientExports;\n");
fs.cpSync('../fonts','fonts',{recursive:true});
const css = fs.readFileSync('../main-B7bdCFTl.css','utf8');
// Keep font requests optional: the default stylesheet works without network access.
fs.writeFileSync('styles/game.css', css.replace(/@import url\('https:\/\/fonts\.googleapis\.com[^;]+;/g,''));
fs.writeFileSync('styles/google-fonts.css', css.match(/@import url\('https:\/\/fonts\.googleapis\.com[^;]+;/g).join('\n')+'\n');
// Extract exact theme declarations for users who only need design tokens.
const themes = [...css.matchAll(/([^{}]+)\{([^{}]*--background:[^{}]*)\}/g)].filter(m => [':root','.dark'].includes(m[1].trim()));
fs.writeFileSync('styles/tokens.css', themes.map(m=>m[0]).join('\n'));
const {createHash} = await import('node:crypto');
const sha256 = data => createHash('sha256').update(data).digest('hex');
const manifest = JSON.parse(fs.readFileSync('src/manifest.json','utf8'));
manifest.sha256 = {
  source: sha256(fs.readFileSync('../index-Da91s8LW.js')),
  originalStylesheet: sha256(fs.readFileSync('../main-B7bdCFTl.css')),
  exportedStylesheet: sha256(fs.readFileSync('styles/game.css')),
  fonts: Object.fromEntries(fs.readdirSync('fonts/tex-gyre').map(name=>[name,sha256(fs.readFileSync('fonts/tex-gyre/'+name))]))
};
fs.writeFileSync('src/manifest.json',JSON.stringify(manifest,null,2)+'\n');
const source=fs.readFileSync('../index-Da91s8LW.js','utf8');
const notices=[...source.matchAll(/\/\*\*[\s\S]*?\*\//g)].map(m=>m[0]).filter(s=>s.includes('@license'));
fs.writeFileSync('THIRD_PARTY_NOTICES.txt','Notices copied from the supplied index bundle. Upstream LICENSE files were not supplied. No new license is assigned to game code or fonts.\n\n'+[...new Set(notices)].join('\n\n')+'\n');
