/* Modo GitHub Pages (temporal): los diagnósticos se guardan solo en el localStorage de este navegador.
   No hay servidor. Para respaldar o compartir, se exporta (copia o descarga) el JSON. */
(function(root){
'use strict';
const model=typeof module==='object'&&module.exports?require('./model.js'):root.DiscoveryModel;
const catalog=typeof module==='object'&&module.exports?require('./catalog.js'):root.DiscoveryCatalog;
const EXPORT_KIND='onglobal.discovery-export';
const BUNDLE_KIND='onglobal.discovery-export-bundle';
const STORAGE_KEY='onglobal.discovery.v1';
const LIMIT=32000;
let sequence=0;
function newId(){sequence=(sequence+1)%1000;return '9'+Date.now()+String(sequence).padStart(3,'0');}
function splitName(full){const parts=String(full||'').trim().split(/\s+/).filter(Boolean);return {First_Name:parts.slice(0,-1).join(' ')||parts[0]||'',Last_Name:parts.length>1?parts.at(-1):''};}
function toLead(id,info={},raw=null){const n=splitName(info.contact);return {id,Company:String(info.company||'').slice(0,100),...n,Email:String(info.email||'').slice(0,180),Industry:String(info.sector||'').slice(0,120),Website:String(info.website||'').slice(0,200),Discovery_JSON:raw,Modified_Time:new Date().toISOString(),$editable:true};}
function leadInfo(lead){return {company:lead.Company||'',contact:[lead.First_Name,lead.Last_Name].filter(Boolean).join(' '),email:lead.Email||'',sector:lead.Industry||'',website:lead.Website||''};}
function browserStorage(){try{const s=root.localStorage;s.setItem('__onglobal_probe','1');s.removeItem('__onglobal_probe');return s;}catch{return null;}}
class LocalRepository{
  /* storage: un objeto tipo localStorage, o null para trabajar solo en memoria. */
  constructor(storage=browserStorage()){this.storage=storage;this.records=new Map();this.limit=LIMIT;this.readOnly=false;this.loadError=null;
    if(storage){try{const raw=storage.getItem(STORAGE_KEY);if(raw){const data=JSON.parse(raw);if(data?.version!==1||!Array.isArray(data.records))throw new Error('formato desconocido');for(const r of data.records)if(r&&/^\d{1,30}$/.test(r.id))this.records.set(r.id,r);}}
      catch(e){/* No sobrescribir datos que no pudimos leer. */this.loadError=new Error('No se pudieron leer los diagnósticos guardados en este navegador; no se modificaron. Esta sesión trabaja solo en memoria.');this.storage=null;}}}
  get persistent(){return !!this.storage;}
  persist(){if(!this.storage)return;try{this.storage.setItem(STORAGE_KEY,JSON.stringify({version:1,savedAt:new Date().toISOString(),records:[...this.records.values()]}));}catch{throw new Error('No se pudo guardar en este navegador (almacenamiento lleno o bloqueado). Descarga el JSON para no perder cambios.');}}
  async inspectField(){return {limit:this.limit,readOnly:false};}
  async actor(){return null;}
  async listAll(onBatch=()=>{}){const all=[...this.records.values()].sort((a,b)=>String(b.Modified_Time).localeCompare(String(a.Modified_Time))).map(r=>({...r}));onBatch(all,all.length);return all;}
  async read(id){const r=this.records.get(model.id(String(id)));if(!r)throw Object.assign(new Error('Diagnóstico no encontrado.'),{code:'NOT_FOUND'});return {lead:{...r},raw:r.Discovery_JSON??'',modifiedTime:r.Modified_Time,editable:true};}
  async save(snapshot,doc){const raw=model.serialize(doc,this.limit);const r=this.records.get(doc.record.id);if(!r)throw new Error('Diagnóstico no encontrado (¿se eliminó?).');r.Discovery_JSON=raw;r.Modified_Time=new Date().toISOString();this.persist();const fresh=await this.read(doc.record.id);return {...fresh,doc};}
  create(info){const id=newId();this.records.set(id,toLead(id,info));this.persist();return id;}
  updateLead(id,info){const r=this.records.get(id);if(!r)return;Object.assign(r,toLead(id,{...leadInfo(r),...info},r.Discovery_JSON));this.persist();}
  remove(id){this.records.delete(id);this.persist();}
  /* Acepta un export individual, un paquete de varios o el contenido crudo de Discovery_JSON. Devuelve los IDs importados. */
  import(text){let data;try{data=JSON.parse(text);}catch{throw new Error('El texto no es JSON válido.');}
    const items=data?.format===BUNDLE_KIND?data.items:[data];if(!Array.isArray(items)||!items.length)throw new Error('El paquete no contiene diagnósticos.');
    const parsed=items.map(item=>{const doc=item?.format===EXPORT_KIND?item.document:item;model.validate(doc,doc?.record?.id);return {doc,info:item?.format===EXPORT_KIND?item.lead||{}:{}};});
    for(const {doc,info} of parsed)this.records.set(doc.record.id,toLead(doc.record.id,info,JSON.stringify(doc)));this.persist();return parsed.map(p=>p.doc.record.id);}
}
/* Documento para que una IA lo lea después: datos del lead + documento versionado + vista legible. */
function exportDocument(lead,doc){const questions=new Map(catalog.allQ.map(q=>[q.id,q]));const dims=new Map(catalog.dims.map(d=>[d.id,d.name]));
  const label=(q,s)=>s.status==='known'?(q.options?q.options[model.codes[q.id].indexOf(s.value)]:s.value):{unknown:'Desconocido',not_applicable:'No aplica',unanswered:'Sin respuesta'}[s.status];
  const readable=Object.entries(doc.answers).map(([id,a])=>{const q=questions.get(id);return {id,dimension:dims.get(a.dimension)||a.dimension,question:q.title,current:label(q,a.current),desired:label(q,a.desired),priority:a.priority,evidence:a.evidence.status,notes:a.evidence.notes};});
  return {format:EXPORT_KIND,exportVersion:1,exportedAt:new Date().toISOString(),note:'Exportado desde OnGlobal Commerce Discovery (GitHub Pages). "document" sigue el contrato schema/discovery.schema.json; "readable" repite las respuestas con el texto de cada pregunta.',lead:leadInfo(lead),document:doc,readable};}
function exportBundle(items){return {format:BUNDLE_KIND,exportVersion:1,exportedAt:new Date().toISOString(),count:items.length,items};}
const api={LocalRepository,exportDocument,exportBundle,EXPORT_KIND,BUNDLE_KIND,STORAGE_KEY,leadInfo};
if(typeof module==='object'&&module.exports)module.exports=api;else{root.DiscoveryLocal=api;root.DISCOVERY_LOCAL=true;/* solo index.html carga este archivo */}
})(globalThis);
