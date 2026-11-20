const mappings = {'react':'react.js','react-dom':'react-dom.js','react/jsx-runtime':'jsx-runtime.js','react-dom/client':'client.js'};
export async function resolve(specifier, context, next) {
  if (mappings[specifier]) return {url:new URL('../vendor/'+mappings[specifier],import.meta.url).href,shortCircuit:true};
  return next(specifier,context);
}
