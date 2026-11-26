/* Controles del modo GitHub Pages (index.html). Se carga después de app.js y usa su estado global. */
(function(){
'use strict';
function exportText(){if(!session){toast('Primero crea o importa un diagnóstico.');return null;}try{const lead=repository.records.get(session.client.id);return JSON.stringify(DiscoveryLocal.exportDocument(lead,session.draft()),null,2);}catch(e){toast(e.message);return null;}}
function markExported(msg){unexported=false;updateSync();toast(msg);}
async function copyJSON(){const text=exportText();if(text===null)return;try{await navigator.clipboard.writeText(text);}catch{const t=document.createElement('textarea');t.value=text;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok){toast('No se pudo copiar. Usa “Descargar JSON”.');return;}}markExported('JSON copiado al portapapeles.');}
function downloadJSON(){const text=exportText();if(text===null)return;download(`${slug(current()?.name||'cliente')}-discovery.json`,text,'application/json');markExported('JSON descargado.');}
globalThis.submitLocal=async function(form){const v=k=>form.elements[k].value.trim();const info={company:v('name'),contact:v('contact'),email:v('email'),sector:v('sector'),website:v('website')};
  if(editId==='new'){const id=repository.create(info);await selectLead(id);}else{repository.updateLead(activeId,info);Object.assign(current(),{name:info.company,contact:info.contact,email:info.email,sector:info.sector,website:info.website});}
  const c=current();if(!c)return;for(const key of ['owner','meetingDate','stage','context'])c[key]=v(key);save();$('#client-dialog').close();render();};
globalThis.openImport=function(){$('#import-form').reset();$('#import-error').textContent='';$('#import-dialog').showModal();};
const originalShow=showDialog;showDialog=function(isNew=false){$('#dialog-title').textContent=isNew?'Nuevo diagnóstico':'Ficha del diagnóstico';originalShow(isNew);};
$('#copy-json').onclick=copyJSON;
$('#download-json').onclick=downloadJSON;
$('#import-json').onclick=openImport;
$('#cancel-import').onclick=()=>$('#import-dialog').close();
$('#import-file').onchange=async e=>{const f=e.target.files[0];if(f)$('#import-text').value=await f.text();};
$('#import-form').onsubmit=async e=>{e.preventDefault();try{const id=repository.import($('#import-text').value);$('#import-dialog').close();await selectLead(id,{reload:session?.client.id===id});if(session?.client.id!==id)return;unexported=false;updateSync();toast('JSON importado. Recuerda exportarlo de nuevo al terminar.');}catch(err){$('#import-error').textContent=err.message;}};
initializeCRM({});
})();
