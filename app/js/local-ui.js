/* Controles del modo GitHub Pages (index.html): guardado en localStorage + exportar/importar JSON. Se carga después de app.js y usa su estado global. */
(function(){
'use strict';
function exportText(){if(!session){toast('Primero crea o importa un diagnóstico.');return null;}try{const lead=repository.records.get(session.client.id);return JSON.stringify(DiscoveryLocal.exportDocument(lead,session.draft()),null,2);}catch(e){toast(e.message);return null;}}
function markExported(msg){unexported=false;updateSync();toast(msg);}
async function copyJSON(){const text=exportText();if(text===null)return;try{await navigator.clipboard.writeText(text);}catch{const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok){toast('No se pudo copiar. Usa “Descargar JSON”.');return;}}markExported('JSON copiado al portapapeles.');}
function downloadJSON(){const text=exportText();if(text===null)return;download(`${slug(current()?.name||'cliente')}-discovery.json`,text,'application/json');markExported('JSON descargado.');}
globalThis.submitLocal=async function(form){const v=k=>form.elements[k].value.trim();const info={company:v('name'),contact:v('contact'),email:v('email'),sector:form.elements.sector.value==='__other'?v('sectorOther'):v('sector'),website:v('website')};
  if(editId==='new'){const id=repository.create(info);await selectLead(id);}else{repository.updateLead(activeId,info);Object.assign(current(),{name:info.company,contact:info.contact,email:info.email,sector:info.sector,website:info.website});}
  const c=current();if(!c)return;for(const key of ['owner','meetingDate','stage','context'])c[key]=v(key);save();$('#client-dialog').close();render();};
globalThis.openImport=function(){$('#import-form').reset();$('#import-error').textContent='';$('#import-dialog').showModal();};
/* Sector: lista de sectores de los casos de onglobal.io/casos; cualquier otro valor va en "Otro…". */
function setSector(value){const select=$('#sector-select'),other=$('#sector-other'),known=[...select.options].some(o=>o.value&&o.value!=='__other'&&o.value===value);select.value=!value?'':known?value:'__other';other.value=known?'':value||'';other.hidden=select.value!=='__other';other.required=!other.hidden;}
$('#sector-select').onchange=e=>{const other=$('#sector-other');other.hidden=e.target.value!=='__other';other.required=!other.hidden;if(!other.hidden)other.focus();};
const originalShow=showDialog;showDialog=function(isNew=false){$('#dialog-title').textContent=isNew?'Nuevo diagnóstico':'Ficha del diagnóstico';originalShow(isNew);setSector(isNew?'':current()?.sector||'');};
$('#copy-json').onclick=copyJSON;
$('#download-json').onclick=downloadJSON;
$('#import-json').onclick=openImport;
$('#export-all').onclick=()=>{if(!repository?.records.size){toast('No hay diagnósticos para exportar.');return;}try{const items=[...repository.records.values()].map(lead=>DiscoveryLocal.exportDocument(lead,session?.client.id===lead.id?session.draft():DiscoveryModel.parse(lead.Discovery_JSON||'',lead.id)));download(`onglobal-discovery-todos-${new Date().toISOString().slice(0,10)}.json`,JSON.stringify(DiscoveryLocal.exportBundle(items),null,2),'application/json');markExported(`${items.length} diagnóstico(s) exportados.`);}catch(e){toast(e.message);}};
globalThis.deleteLocal=async function(){const c=current();if(!c)return;if(!confirm(`¿Eliminar “${c.name}” de este navegador? No se puede deshacer. Descarga el JSON antes si lo necesitas.`))return;try{session?.dispose();session=null;repository.remove(c.id);db.clients=db.clients.filter(x=>x.id!==c.id);activeId=null;toast('Diagnóstico eliminado de este navegador.');await loadLeads();}catch(e){toast(e.message);}};
$('#cancel-import').onclick=()=>$('#import-dialog').close();
$('#import-file').onchange=async e=>{const f=e.target.files[0];if(f)$('#import-text').value=await f.text();};
$('#import-form').onsubmit=async e=>{e.preventDefault();try{const ids=repository.import($('#import-text').value),id=ids[0];$('#import-dialog').close();await loadLeads(session?.client.id);await selectLead(id,{reload:session?.client.id===id});if(session?.client.id!==id)return;unexported=false;updateSync();toast(ids.length>1?`${ids.length} diagnósticos importados.`:'JSON importado.');}catch(err){$('#import-error').textContent=err.message;}};
const baseRenderClients=renderClients;renderClients=function(){baseRenderClients();if(repository&&!loadingList){const n=repository.records.size;$('#list-status').textContent=repository.persistent?`${n.toLocaleString('es')} diagnóstico${n===1?'':'s'} guardado${n===1?'':'s'} en este navegador.`:'Nada se guarda. Exporta el JSON antes de cerrar.';}};
initializeCRM({}).then(()=>{if(repository?.loadError){$('#storage-warning').textContent=repository.loadError.message;$('#storage-warning').hidden=false;}});
})();
