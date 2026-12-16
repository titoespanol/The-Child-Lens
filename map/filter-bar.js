'use strict';
// Enhance the existing native filter controls; their listeners and URL state stay authoritative.
(()=>{
 const search=document.getElementById('search');if(!search)return;
 const keys=[['type','Type'],['focus','Specialty'],['technology','Technology'],['country','Country'],['stage','Stage']];
 const selects=keys.map(([key,label])=>({key,label,select:document.getElementById(key)})).filter(item=>item.select);
 const map=document.body.classList.contains('map-page'),host=map?document.getElementById('mapRegion'):document.getElementById('directory');
 if(!host)return;
 const make=(tag,text,attrs={})=>{const n=document.createElement(tag);n.textContent=text||'';Object.assign(n,attrs);return n;};
 const bar=make('section','',{className:'discovery-filters'});bar.setAttribute('aria-label','Search and filter organisations');
 if(map){const heading=host.querySelector('.discovery-heading');if(heading)bar.append(heading);}
 const searchWrap=make('div','',{className:'discovery-search'}),label=make('label','Search organisations',{htmlFor:'search',className:'sr-only'});
 const oldLabel=search.closest('label')||document.querySelector('label[for="search"]');if(oldLabel){oldLabel.hidden=true;oldLabel.removeAttribute('for');}
 search.placeholder='Name, place or keyword';searchWrap.append(label,search);bar.append(searchWrap);
 const mapResults=document.getElementById('mapFilterResults');
 const fit=document.getElementById('fitMap');
 if(mapResults){
  if(fit)mapResults.append(fit);
  bar.append(mapResults);
  mapResults.hidden=false;
 }
 const chips=make('div','',{className:'filter-chip-row'});chips.setAttribute('aria-label','Filter categories');bar.append(chips);
 const active=make('div','',{className:'active-filter-row'});active.setAttribute('aria-label','Active filters');bar.append(active);
 const clear=make('button','Clear all',{type:'button',className:'filter-clear'});clear.onclick=()=>{document.getElementById(map?'clearMapFilters':'reset')?.click();search.focus();};
 const dialog=make('dialog','',{className:'filter-picker'});dialog.setAttribute('aria-labelledby','filterPickerTitle');document.body.append(dialog);
 let originButton,optionObserver;
 dialog.addEventListener('close',()=>{
  optionObserver?.disconnect();
  originButton?.focus();
 });
 function choose(item){
  originButton=item.button;dialog.replaceChildren();
  const header=make('div','',{className:'filter-picker-header'}),title=make('h2',item.label,{id:'filterPickerTitle'}),done=make('button','Done',{type:'button',className:'btn-primary'});done.onclick=()=>dialog.close();header.append(title,done);dialog.append(header);
  const findLabel=make('label','Search '+item.label.toLowerCase(),{className:'sr-only',htmlFor:'filterOptionSearch'}),find=make('input','',{id:'filterOptionSearch',type:'search',placeholder:'Find an option',autocomplete:'off'});dialog.append(findLabel,find);
  const list=make('div','',{className:'filter-options'});dialog.append(list);
  function renderOptions(focusValue){list.replaceChildren();const q=find.value.trim().toLowerCase();
   const options=[...item.select.options].filter(option=>option.value&&!option.disabled&&(!q||[option.textContent,option.parentElement.label,option.dataset.search].join(' ').toLowerCase().includes(q)));
   if(!options.length)list.append(make('p','No matching options.'));
   let lastGroup,group=list;
   for(const option of options){
    if(item.key==='focus'&&option.parentElement.label!==lastGroup){lastGroup=option.parentElement.label;group=make('details');group.open=Boolean(q)||[...option.parentElement.children].some(o=>o.selected);group.append(make('summary',lastGroup));list.append(group);}
    const {value,selected}=option;
    const name=value==='hub'?'Hubs & accelerators':option.textContent;
    const b=make('button','',{type:'button',className:'filter-option'});
    b.dataset.filterValue=value;
    b.append(make('span',name,{className:'filter-option-label'}),make('span',selected?'✓':'',{className:'filter-option-check',ariaHidden:'true'}));
    b.setAttribute('aria-pressed',String(selected));
    b.onclick=()=>{
     const current=[...item.select.options].find(candidate=>candidate.value===value);
     if(current){
      const selected=!current.selected;
      for(const peer of item.select.options)if(peer.value===value)peer.selected=selected;
      item.select.dispatchEvent(new Event('change',{bubbles:true}));
     }
     renderOptions(value);
    };
    group.append(b);
    if(value===focusValue){if(group!==list)group.open=true;b.focus();}
   }
  }
  optionObserver?.disconnect();
  optionObserver=new MutationObserver(()=>{
   const focused=document.activeElement;
   renderOptions(list.contains(focused)?focused.dataset.filterValue:undefined);
  });
  optionObserver.observe(item.select,{childList:true});
  find.oninput=renderOptions;renderOptions();dialog.showModal();if(window.matchMedia('(max-width:840px)').matches)done.focus();else find.focus();
 }
 for(const item of selects){item.button=make('button',item.label+' ▾',{type:'button',className:'filter-chip'});item.button.setAttribute('aria-haspopup','dialog');item.button.onclick=()=>choose(item);chips.append(item.button);}
 const panel=document.querySelector('.filter-panel');if(panel)panel.hidden=true;
 const fields=document.querySelector('.map-filter-fields');if(fields)fields.hidden=true;
 const legend=document.querySelector('.map-legend>summary');if(legend)legend.textContent='Map key';
 let disclosure;
 if(map){
  const dock=make('div','',{className:'map-discovery-dock'});
  disclosure=make('details','',{className:'map-search-disclosure'});
  const disclosureSummary=make('summary','Search & filters');disclosure.append(disclosureSummary,bar);
  const searchIcon=make('span','',{className:'map-search-icon',ariaHidden:'true'});
  disclosureSummary.prepend(searchIcon);
  const close=make('button','Close',{type:'button',className:'discovery-close'});
  close.onclick=()=>{disclosure.open=false;disclosureSummary.focus();};
  fit?.addEventListener('click',close.onclick);
  close.textContent = '×'; close.setAttribute('aria-label', 'Close search and filters');
  const panelHeader=make('div','',{className:'discovery-panel-header'});
  panelHeader.append(make('h2','Search & filters'),close);bar.prepend(panelHeader);
  if(mapResults)bar.append(mapResults);
  const heading=bar.querySelector('.discovery-heading');if(heading){heading.classList.add('sr-only');host.prepend(heading);}
  dock.append(disclosure);
  const key=document.querySelector('.map-legend');
  const compactLayout=window.matchMedia('(max-width:840px)');
  if(key){
   const placeKey=()=>{
    key.open=false;
    if(compactLayout.matches)bar.append(key);
    else disclosure.after(key);
   };
   placeKey();
   compactLayout.addEventListener('change',placeKey);
  }
  const area=document.getElementById('mapAreaControls');if(area)dock.append(area);
  const tools=document.querySelector('.map-tools');if(tools)dock.append(tools);
  host.append(dock);
  if(area){
   const measureArea=()=>{
    dock.style.setProperty('--map-area-height',area.offsetHeight+'px');
    host.style.setProperty('--map-controls-bottom',Math.ceil(area.getBoundingClientRect().bottom-host.getBoundingClientRect().top)+'px');
   };
   const areaObserver=new ResizeObserver(measureArea);
   areaObserver.observe(area);
   areaObserver.observe(host);
  }
  document.addEventListener('pointerdown',event=>{if(window.matchMedia('(max-width:840px)').matches&&disclosure.open&&!dialog.open&&!dock.contains(event.target))disclosure.open=false;});
  disclosure.addEventListener('toggle',()=>{
   if(!key)return;
   if(compactLayout.matches ? !disclosure.open : disclosure.open)key.open=false;
  });
  key?.addEventListener('toggle',()=>{if(key.open&&!compactLayout.matches)disclosure.open=false;});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!dialog.open&&disclosure.open){disclosure.open=false;disclosureSummary.focus();}});
 }
 if(!map){const head=host.querySelector('.results-head');host.insertBefore(bar,head);}
 function refresh(){
  const focusedKey=active.contains(document.activeElement)?document.activeElement.dataset.filterKey:null;
  active.replaceChildren();
  for(const item of selects){
   const names=[...item.select.selectedOptions].filter(option=>option.value)
    .map(option=>option.value==='hub'?'Hubs & accelerators':option.textContent);
   item.button.replaceChildren(make('span',item.label,{className:'filter-chip-label'}),make('span','▾',{className:'filter-chip-chevron',ariaHidden:'true'}));
   if(names.length){const count=make('span',String(names.length),{className:'filter-chip-count'});item.button.insertBefore(count,item.button.lastChild);}
   item.button.setAttribute('aria-label',item.label+(names.length?', '+names.length+' selected':''));
   item.button.title=names.join(', ');
   item.button.setAttribute('aria-pressed',String(Boolean(names.length)));
   if(!names.length)continue;
   const visibleNames=names.length>2?names.slice(0,2).join(', ')+' +'+(names.length-2):names.join(', ');
   const remove=make('button',visibleNames+' ×',{type:'button',className:'active-filter'});
   remove.dataset.filterKey=item.key;
   remove.setAttribute('aria-label','Clear '+item.label.toLowerCase()+' filter: '+names.join(', '));
   remove.onclick=()=>{
    const restoreFocus=document.activeElement===remove;
    item.select.selectedIndex=-1;
    item.select.dispatchEvent(new Event('change',{bubbles:true}));
    if(restoreFocus)item.button.focus();
   };
   active.append(remove);
  }
  if(!map && (active.childElementCount || search.value.trim())) active.append(clear);
  active.hidden=!active.childElementCount;
  if(focusedKey){const replacement=[...active.querySelectorAll('.active-filter')].find(button=>button.dataset.filterKey===focusedKey);(replacement||selects.find(item=>item.key===focusedKey)?.button)?.focus();}
 }
 search.addEventListener('input',refresh);selects.forEach(item=>item.select.addEventListener('change',refresh));
 window.MCHFilterBar={refresh};refresh();document.body.classList.add('has-discovery-filters');
})();

