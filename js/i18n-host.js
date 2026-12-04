/* The persistent voice/camera host shares locale with its same-origin app frame. */
(() => {
  'use strict';
  const locales=['es-PE','en-US','ar-EG','ja-JP','qu-PE'];
  function read(key){try{const value=localStorage.getItem(key);try{return JSON.parse(value);}catch{return value;}}catch{return null;}}
  function sync(){
    const saved=read('eia_locale')||read('eia_lang')||'es-PE';
    const locale=locales.includes(saved)?saved:'es-PE';
    const storedTz=read('eia_tz');const tz=['America/Lima','America/New_York','Africa/Cairo','Asia/Tokyo','UTC'].includes(storedTz)?storedTz:'America/Lima';
    const before=JSON.stringify(I18N.state());
    I18N.set({locale,tz,pseudo:['1',1,true].includes(read('eia_pseudo'))});I18N.apply();
    if(before!==JSON.stringify(I18N.state()))window.dispatchEvent(new CustomEvent('i18nchange',{detail:I18N.state()}));
  }
  window.EIAHostI18nReady=(async()=>{
    const entries=await Promise.all(locales.map(async locale=>{
      const response=await fetch('locales/'+locale+'.json');
      if(!response.ok)throw new Error('Locale '+locale+': HTTP '+response.status);
      return [locale,await response.json()];
    }));
    const dictionaries=Object.fromEntries(entries);I18N.load(dictionaries);
    sync();await I18NUI.init(dictionaries);I18N.apply();return true;
  })().catch(error=>{console.error('Host localization:',error);return false;});
  window.addEventListener('storage',event=>{if(['eia_locale','eia_lang','eia_tz','eia_pseudo'].includes(event.key))sync();});
  window.EIAHostLocale={sync};
})();
