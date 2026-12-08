/* Local presentation catalogue for the legacy and premium interfaces.
 * Only text nodes and accessibility attributes are translated. Identifiers,
 * option values, form inputs, portfolio keys and source datasets are untouched.
 * No external translation service and no HTML insertion from translations.
 */
(() => {
  'use strict';
  const SUPPORTED = ['es-PE', 'en-US', 'ar-EG', 'ja-JP', 'qu-PE'];
  const attrs = ['aria-label', 'aria-description', 'title', 'placeholder', 'alt', 'aria-valuetext', 'data-label'];
  const ignored = 'script,style,code,pre,kbd,textarea,[contenteditable="true"],[translate="no"],[data-i18n-ignore]';
  const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();
  const escapeRE = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exact = new Map(), aliases = new Map(), patterns = [];
  const nodeState = new WeakMap(), attrState = new WeakMap();
  let ready = false, observer, scheduled = false, working = false, lastLocale = '', cache = new Map(), pending = new Set();
  let catalogPromise;
  const language = () => window.I18N?.state().locale || 'es-PE';
  const state = () => window.I18N?.state() || {locale:'es-PE',pseudo:false};

  function add(source, translations) {
    source = norm(source); if (!source) return;
    const row = {'es-PE':source, ...translations};
    exact.set(source, row);
    for (const value of Object.values(row)) if (typeof value === 'string' && !/[{}]/.test(value)) {
      const key = norm(value); if (!aliases.has(key)) aliases.set(key, source);
    }
  }
  function compile() {
    patterns.length = 0;
    for (const [source, row] of exact) {
      const tokens = [...source.matchAll(/(?<!%)\{([A-Za-z][\w]*)\}/g)];
      if (!tokens.length) continue;
      let at = 0, expression = '^', literals = [], names = [];
      for (const token of tokens) {
        const literal = source.slice(at, token.index); literals.push(literal);
        const count = /^(n|qty)$/.test(token[1]) || (source === '{v0} de {v1} activos');
        expression += escapeRE(literal) + (count ? '([0-9\\u0660-\\u0669\\u06f0-\\u06f9][0-9\\u0660-\\u0669\\u06f0-\\u06f9., \\u00a0]*)' : '(.*?)'); names.push(token[1]); at = token.index + token[0].length;
      }
      const tail = source.slice(at); literals.push(tail); expression += escapeRE(tail) + '$';
      const length = literals.reduce((n,s)=>n+s.length,0);
      if (length < 5) continue; // Do not match arbitrary numbers or asset symbols.
      patterns.push({source,row,names,re:new RegExp(expression,'u'),length,anchor:literals.sort((a,b)=>b.length-a.length)[0]});
    }
    patterns.sort((a,b)=>b.length-a.length);
    cache.clear();
  }
  function dictionaryRows(dictionaries) {
    const spanish = dictionaries['es-PE'] || {};
    for (const [key, source] of Object.entries(spanish)) {
      if (typeof source === 'string') {
        const row = {}; for (const loc of SUPPORTED) if (typeof dictionaries[loc]?.[key] === 'string') row[loc]=dictionaries[loc][key];
        add(source,row);
      } else if (source && typeof source === 'object') {
        for (const category of ['one','other']) if (source[category]) {
          const row = {}; for (const loc of SUPPORTED) {
            const entry=dictionaries[loc]?.[key]; if (entry&&typeof entry==='object') row[loc]=entry[category]||entry.other;
          }
          add(source[category],row);
        }
      }
    }
  }
  async function init(dictionaries={}) {
    if (catalogPromise) return catalogPromise;
    catalogPromise = (async () => {
      const response = await fetch('locales/ui.json');
      if (!response.ok) throw new Error('UI locale catalogue: HTTP '+response.status);
      const catalogue = await response.json();
      dictionaryRows(dictionaries);
      for (const entry of catalogue.entries) add(entry.source,entry.translations);
      compile(); ready=true;
      observer = new MutationObserver(records => {
        if (working) return;
        for (const record of records) {
          if (record.type==='childList') record.addedNodes.forEach(n=>pending.add(n));
          else pending.add(record.target);
        }
        if (!scheduled) { scheduled=true; queueMicrotask(flush); }
      });
      observe(); apply();
      window.addEventListener('i18nchange',()=>{cache.clear();apply();});
      return true;
    })();
    return catalogPromise;
  }
  function observe() {
    observer?.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  }
  function core(input, locale, depth=0) {
    const direct = exact.get(input) || exact.get(aliases.get(input));
    if (direct) return {text:direct[locale] ?? direct['es-PE'], matched:true};
    if (depth>5) return {text:input,matched:false};
    for (const pattern of patterns) {
      if (!input.includes(pattern.anchor)) continue;
      const match = pattern.re.exec(input); if (!match) continue;
      const values={}; pattern.names.forEach((name,i)=>values[name]=core(match[i+1],locale,depth+1).text);
      return {text:(pattern.row[locale]??pattern.source).replace(/\{([A-Za-z][\w]*)\}/g,(token,key)=>values[key]??token),matched:true};
    }
    // Renderers sometimes join independent messages or metadata. Translate each
    // semantic segment, rather than replacing substrings inside proper names.
    const parts=input.split(/(\s+[\u00b7\u2022]\s+|\.\s+|;\s+|\n+)/);
    if(parts.length>1){let matched=false;const result=parts.map((part,i)=>{if(i%2)return part;const r=core(part,locale,depth+1);matched ||= r.matched;return r.text;}).join('');return {text:result,matched};}
    // Whole-label case variants, not substring translation.
    if(input.length>3 && input===input.toUpperCase()){
      const key=[...exact.keys()].find(k=>k.toUpperCase()===input);
      if(key){const row=exact.get(key);return {text:(row[locale]??key).toLocaleUpperCase(locale),matched:true};}
    }
    return {text:input,matched:false};
  }
  function text(value, variables) {
    const original=String(value??'');
    if(!ready) return variables?original.replace(/\{(\w+)\}/g,(m,k)=>variables[k]??m):original;
    const locale=language(), key=norm(original);
    if(!key||!/[\p{L}]/u.test(key))return original;
    const signature=locale+'|'+String(state().pseudo);
    if(lastLocale!==signature){cache.clear();lastLocale=signature;}
    let result=cache.get(key);
    if(!result){result=core(key,locale);if(cache.size>10000)cache.clear();cache.set(key,result);}
    let translated=result.text;
    if(variables)translated=translated.replace(/\{(\w+)\}/g,(m,k)=>variables[k]===undefined?m:String(variables[k]));
    if(state().pseudo&&result.matched)translated=I18N.pseudoloc(translated);
    return original.match(/^\s*/)[0]+translated+original.match(/\s*$/)[0];
  }
  function translateNode(node) {
    const parent=node.parentElement;
    if(!parent||parent.closest(ignored)||parent.closest('[data-i18n]'))return;
    const current=node.nodeValue;
    if(!current||!/[\p{L}]/u.test(current))return;
    // An option without a value inherits its label. Freeze the original value
    // before translating it so filtering still uses the original dataset key.
    const option=parent.closest('option');
    if(option&&!option.hasAttribute('value'))option.setAttribute('value',option.value);
    const previous=nodeState.get(node);
    const source=previous&&current===previous.rendered?previous.source:current;
    const translated=text(source);
    if(current!==translated)node.nodeValue=translated;
    nodeState.set(node,{source,rendered:translated});
  }
  function translateAttributes(el) {
    if(el.nodeType!==1||el.closest(ignored))return;
    let saved=attrState.get(el);if(!saved){saved={};attrState.set(el,saved);}
    for(const attr of attrs){
      const keyAttr={'aria-label':'data-i18n-aria','title':'data-i18n-title','placeholder':'data-i18n-placeholder'}[attr];
      if(keyAttr&&el.hasAttribute(keyAttr))continue;
      if(!el.hasAttribute(attr))continue;
      const current=el.getAttribute(attr),previous=saved[attr];
      const source=previous&&current===previous.rendered?previous.source:current;
      const translated=text(source);if(current!==translated)el.setAttribute(attr,translated);
      saved[attr]={source,rendered:translated};
    }
  }
  function walk(root) {
    if(!root||(!root.isConnected&&root.nodeType!==11))return;
    if(root.nodeType===3){translateNode(root);return;}
    if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
    if(root.nodeType===1){if(root.closest(ignored))return;translateAttributes(root);}
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
    let node;while((node=walker.nextNode())){if(node.nodeType===3)translateNode(node);else translateAttributes(node);}
  }
  function apply(root=document) {
    if(!ready||working)return;
    working=true;
    try{walk(root);}finally{working=false;}
  }
  function flush() {
    scheduled=false;if(!ready)return;
    const nodes=[...pending];pending.clear();working=true;
    try{for(const node of nodes)walk(node);}finally{working=false;}
  }
  function html(value) {
    if(!ready||typeof value!=='string')return value;
    const template=document.createElement('template');template.innerHTML=value;
    const walker=document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT);let node;
    while((node=walker.nextNode()))node.nodeValue=text(node.nodeValue);
    return template.innerHTML;
  }
  function plot(traces,layout) {
    if(!ready)return;
    const display=value=>typeof value==='string'?(value.includes('<')?html(value):text(value)):value;
    for(const trace of traces){
      for(const key of ['name','hovertemplate'])if(typeof trace[key]==='string')trace[key]=display(trace[key]);
      if(Array.isArray(trace.labels))trace.labels=trace.labels.map(display);
      if(Array.isArray(trace.text))trace.text=trace.text.map(display);
      else if(typeof trace.text==='string')trace.text=display(trace.text);
      if(trace.marker?.colorbar?.title?.text)trace.marker.colorbar.title.text=display(trace.marker.colorbar.title.text);
    }
    for(const key of ['xaxis','xaxis2','yaxis','yaxis2']){const axis=layout[key];if(!axis)continue;if(axis.title?.text)axis.title.text=display(axis.title.text);else if(typeof axis.title==='string')axis.title=display(axis.title);if(Array.isArray(axis.ticktext))axis.ticktext=axis.ticktext.map(display);}
    for(const annotation of layout.annotations||[])if(annotation.text)annotation.text=display(annotation.text);
    const parts=new Intl.NumberFormat(language()).formatToParts(1234.5);
    layout.separators=(parts.find(p=>p.type==='decimal')?.value||'.')+(parts.find(p=>p.type==='group')?.value||',');
  }
  function source(node){return nodeState.get(node)?.source||node.textContent||'';}
  function audit(root=document){
    const unknown=new Set(),walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let node;
    while((node=walker.nextNode())){const parent=node.parentElement;if(!parent||parent.closest(ignored)||parent.closest('[data-i18n]'))continue;
      const value=norm(source(node));if(value.length>2&&/[\p{L}]/u.test(value)&&!core(value,'en-US').matched)unknown.add(value);}
    return [...unknown];
  }
  window.I18NUI={init,text,html,apply,plot,source,audit,get ready(){return ready;},get count(){return exact.size;}};
})();
