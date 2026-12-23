/** Transpiles pasted JSX/TSX (Sucrase, lazy-loaded) into JS for the sandboxed iframe. */
export async function transpileReact(source: string): Promise<string> {
  const { transform } = await import('sucrase');
  let code = source
    .replace(/^\s*import[\s\S]*?from\s*['"][^'"]*['"];?/gm, '')
    .replace(/^\s*import\s*['"][^'"]*['"];?/gm, '')
    .replace(/^\s*import\s+type[\s\S]*?;$/gm, '');
  let component = '';
  const defFn = code.match(/export\s+default\s+function\s+([A-Za-z_$][\w$]*)/);
  const defName = code.match(/export\s+default\s+([A-Za-z_$][\w$]*)\s*;?/);
  if (defFn) { component = defFn[1]; code = code.replace(/export\s+default\s+function/, 'function'); }
  else if (defName) { component = defName[1]; code = code.replace(defName[0], ''); }
  code = code.replace(/^\s*export\s+(?=(function|const|let|var|class|interface|type)\b)/gm, '');
  if (!component) {
    const fn = code.match(/(?:function|const|let)\s+([A-Z][\w$]*)\s*(?:=|\()/);
    component = fn?.[1] ?? '';
  }
  const trimmed = code.trim();
  const isBareJsx = trimmed.startsWith('<');
  const wrapped = isBareJsx ? `const __Preview = () => (${trimmed.replace(/;$/, '')});` : code;
  const name = isBareJsx ? '__Preview' : component;
  if (!name) throw new Error('لم يتم العثور على مكوّن React لعرضه — صدّر مكوّنًا افتراضيًا أو الصق JSX مباشرة.');
  const out = transform(wrapped, { transforms: ['typescript', 'jsx'], jsxPragma: 'h', jsxFragmentPragma: 'Fragment', production: true }).code;
  return `${out}\n;renderPreview(${name});`;
}

/** Tiny element renderer + hook stubs executed only inside the sandboxed iframe. */
export const REACT_RUNTIME = `
const Fragment = Symbol('Fragment');
function append(parent, child){
  if(child==null||child===false||child===true) return;
  if(Array.isArray(child)){ child.forEach(c=>append(parent,c)); return; }
  parent.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
}
function h(type, props, ...children){
  props = props || {};
  if(type===Fragment){ const f=document.createDocumentFragment(); children.forEach(c=>append(f,c)); return f; }
  if(typeof type==='function'){
    try{ if(children.length) props.children=children.length<=1?children[0]:children; return type(props); }
    catch(e){ const d=document.createElement('div'); d.textContent='⚠ '+(type.name||'Component')+': '+e.message; return d; }
  }
  const el=document.createElement(type);
  for(const [k,v] of Object.entries(props)){
    if(v==null||v===false||k==='key'||k==='ref'||k==='__self'||k==='__source') continue;
    if(k==='className'||k==='class') el.className=String(v);
    else if(k==='htmlFor') el.setAttribute('for',String(v));
    else if(k==='style'&&typeof v==='object'){ for(const [sk,sv] of Object.entries(v)){ if(sv==null) continue;
      const prop=sk.startsWith('--')?sk:sk.replace(/[A-Z]/g,m=>'-'+m.toLowerCase());
      el.style.setProperty(prop, typeof sv==='number'&&!/^(z-index|opacity|font-weight|line-height|flex|order)$/.test(prop)?sv+'px':String(sv)); } }
    else if(k==='dangerouslySetInnerHTML'&&v&&v.__html!=null) el.innerHTML=String(v.__html);
    else if(/^on[A-Z]/.test(k)) continue;
    else if(v===true) el.setAttribute(k.toLowerCase(),'');
    else el.setAttribute(k==='readOnly'?'readonly':k, String(v));
  }
  children.forEach(c=>append(el,c));
  return el;
}
const useState=(init)=>[typeof init==='function'?init():init,()=>{}];
const useRef=(init)=>({current:init??null});
const useMemo=(fn)=>fn(); const useCallback=(fn)=>fn;
const useEffect=()=>{}; const useLayoutEffect=()=>{}; const useContext=()=>({}); const useReducer=(r,init)=>[init,()=>{}];
const useId=()=>'preview-id'; const memo=(c)=>c; const forwardRef=(fn)=>(props)=>fn(props,null);
const React={createElement:h,Fragment,useState,useRef,useMemo,useCallback,useEffect,useLayoutEffect,useContext,useReducer,useId,memo,forwardRef};
function sampleValue(key){
  if(/price|amount|total|count|quantity|age|number/i.test(key)) return 1500;
  if(/^(is|has|open|active|visible|disabled|checked|loading)/.test(key)) return true;
  if(/items|list|options|data/i.test(key)) return [];
  if(/src|image|url|href/i.test(key)) return '';
  return 'نص تجريبي';
}
function renderPreview(Component){
  const root=document.getElementById('root');
  const props=new Proxy({children:'محتوى تجريبي'},{get:(t,k)=>k in t?t[k]:sampleValue(String(k))});
  try{ append(root, h(Component,props)); }
  catch(e){ root.textContent='⚠ خطأ أثناء العرض: '+e.message; }
}
window.addEventListener('error',e=>{ const r=document.getElementById('root');
  if(r&&!r.childNodes.length) r.textContent='⚠ خطأ أثناء العرض: '+e.message; });
`;
