/* Modo GitHub Pages: todo vive en memoria. Nada se guarda en el navegador ni en un servidor.
   El usuario exporta (copia o descarga) el JSON y lo conserva por su cuenta. */
(function(root){
'use strict';
const model=typeof module==='object'&&module.exports?require('./model.js'):root.DiscoveryModel;
const catalog=typeof module==='object'&&module.exports?require('./catalog.js'):root.DiscoveryCatalog;
const EXPORT_KIND='onglobal.discovery-export';
const LEAD_KEYS=['company','contact','email','sector','website'];
const LIMIT=32000;
let sequence=0;
function newId(){sequence=(sequence+1)%1000;return '9'+Date.now()+String(sequence).padStart(3,'0');}
function splitName(full){const parts=String(full||'').trim().split(/\s+/).filter(Boolean);return {First_Name:parts.slice(0,-1).join(' ')||parts[0]||'',Last_Name:parts.length>1?parts.at(-1):''};}
function toLead(id,info={},raw=null){const n=splitName(info.contact);return {id,Company:String(info.company||'').slice(0,100),...n,Email:String(info.email||'').slice(0,180),Industry:String(info.sector||'').slice(0,120),Website:String(info.website||'').slice(0,200),Discovery_JSON:raw,Modified_Time:new Date().toISOString(),$editable:true};}
function leadInfo(lead){return {company:lead.Company||'',contact:[lead.First_Name,lead.Last_Name].filter(Boolean).join(' '),email:lead.Email||'',sector:lead.Industry||'',website:lead.Website||''};}
class LocalRepository{
  constructor(){this.records=new Map();this.limit=LIMIT;this.readOnly=false;}
  async inspectField(){return {limit:this.limit,readOnly:false};}
  async actor(){return null;}
  async listAll(onBatch=()=>{}){const all=[...this.records.values()].map(r=>({...r}));onBatch(all,all.length);return all;}
  async read(id){const r=this.records.get(model.id(String(id)));if(!r)throw Object.assign(new Error('Diagnóstico no encontrado en esta sesión.'),{code:'NOT_FOUND'});return {lead:{...r},raw:r.Discovery_JSON??'',modifiedTime:r.Modified_Time,editable:true};}
  async save(snapshot,doc){const raw=model.serialize(doc,this.limit);const r=this.records.get(doc.record.id);if(!r)throw new Error('Diagnóstico no encontrado en esta sesión.');r.Discovery_JSON=raw;r.Modified_Time=new Date().toISOString();const fresh=await this.read(doc.record.id);return {...fresh,doc};}
  create(info){const id=newId();this.records.set(id,toLead(id,info));return id;}
  updateLead(id,info){const r=this.records.get(id);if(!r)return;Object.assign(r,toLead(id,{...leadInfo(r),...info},r.Discovery_JSON));}
  import(text){let data;try{data=JSON.parse(text);}catch{throw new Error('El texto no es JSON válido.');}
    const doc=data?.format===EXPORT_KIND?data.document:data;const info=data?.format===EXPORT_KIND?data.lead||{}:{};
    model.validate(doc,doc?.record?.id);const id=doc.record.id;this.records.set(id,toLead(id,info,JSON.stringify(doc)));return id;}
}
/* Documento para que una IA lo lea después: datos del lead + documento versionado + vista legible. */
function exportDocument(lead,doc){const questions=new Map(catalog.allQ.map(q=>[q.id,q]));const dims=new Map(catalog.dims.map(d=>[d.id,d.name]));
  const label=(q,s)=>s.status==='known'?(q.options?q.options[model.codes[q.id].indexOf(s.value)]:s.value):{unknown:'Desconocido',not_applicable:'No aplica',unanswered:'Sin respuesta'}[s.status];
  const readable=Object.entries(doc.answers).map(([id,a])=>{const q=questions.get(id);return {id,dimension:dims.get(a.dimension)||a.dimension,question:q.title,current:label(q,a.current),desired:label(q,a.desired),priority:a.priority,evidence:a.evidence.status,notes:a.evidence.notes};});
  return {format:EXPORT_KIND,exportVersion:1,exportedAt:new Date().toISOString(),note:'Exportado desde OnGlobal Commerce Discovery (GitHub Pages). "document" sigue el contrato schema/discovery.schema.json; "readable" repite las respuestas con el texto de cada pregunta.',lead:leadInfo(lead),document:doc,readable};}
const api={LocalRepository,exportDocument,EXPORT_KIND,leadInfo};
if(typeof module==='object'&&module.exports)module.exports=api;else{root.DiscoveryLocal=api;root.DISCOVERY_LOCAL=true;/* solo index.html carga este archivo */}
})(globalThis);
