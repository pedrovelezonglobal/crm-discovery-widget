const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),m=require('../app/js/model.js'),c=require('../app/js/catalog.js');
const obj=(properties,required=Object.keys(properties))=>({type:'object',additionalProperties:false,required,properties});
const text=max=>({type:'string',maxLength:max});
const date={type:'string',format:'date-time'};
const rid={type:'string',pattern:'^[0-9]{1,30}$'};
const qids={type:'array',items:{enum:c.allQ.map(q=>q.id)},uniqueItems:true};
const state=q=>({oneOf:[obj({status:{const:'known'},value:q.options?{enum:m.codes[q.id]}:{type:'string',minLength:1,maxLength:6000,pattern:'\\S'}}),obj({status:{enum:['unanswered','unknown','not_applicable']},value:{type:'null'}})]});
const answer=q=>obj({dimension:{const:q.dim},current:state(q),desired:state(q),priority:{enum:Object.values(m.priorities)},evidence:obj({status:{enum:Object.values(m.sources)},notes:text(6000)}),updatedAt:date});
const example=m.empty('10000000000001');const cl=m.toClient({id:example.record.id,Company:'Casa Botánica'},example);cl.updatedAt='2026-11-25T18:00:00.000Z';cl.owner='Equipo OnGlobal';cl.context='Ejemplo ficticio: abrir B2B y ordenar la operación.';cl.answers={model:{current:'B2C · consumidor final',future:'B2B + B2C',priority:'Imprescindible',source:'Declarado por cliente',note:'Actual y visión declarados por la responsable comercial.'},inventory:{current:'Hojas de cálculo',future:'ERP / WMS',priority:'Imprescindible',source:'Investigación previa',note:'Validar con almacén.'},erp:{current:'No',future:'Sí',priority:'Explorar',source:'Sin validar'}};
const doc=m.build(cl,example,{id:'10000000000009',name:'Consultor de ejemplo'});
const schema={$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:onglobal:ecommerce-discovery:1',title:'OnGlobal Ecommerce Discovery — lead document',...obj({schema:{const:m.KIND},schemaVersion:{const:1},questionnaireVersion:{const:c.version},record:obj({module:{const:'Leads'},id:rid}),revision:{type:'integer',minimum:0},updatedAt:date,updatedBy:{oneOf:[{type:'null'},obj({id:rid,name:text(200)})]},discovery:obj({stage:{enum:Object.values(m.stages)},consultant:text(120),meetingDate:{type:'string',pattern:'^$|^[0-9]{4}-[0-9]{2}-[0-9]{2}$'},context:text(4000)}),answers:{type:'object',additionalProperties:false,properties:Object.fromEntries(c.allQ.map(q=>[q.id,answer(q)]))},summary:obj({applicable:{type:'integer',minimum:0},compared:{type:'integer',minimum:0},completionPercent:{type:'integer',minimum:0,maximum:100},changed:qids,mustHave:qids,pendingValidation:qids,opportunities:{type:'array',items:obj({id:{enum:['b2b_experience','subscription_validation','inventory_source','multichannel_operations','erp_discovery','pricing_rules','crm_model','on_demand_capacity']},questionIds:qids,status:{const:'hypothesis'},method:{const:'local_rules'}})}})})};
const questionnaire={version:c.version,dimensions:c.dims.map(d=>({
  id:d.id,name:d.name,questions:d.questions.map(q=>({
    id:q.id,title:q.title,help:q.help,condition:q.condition,
    options:q.options?.map((label,i)=>({value:m.codes[q.id][i],label}))
  }))
}))};
const files=[
 ['schema/discovery.schema.json',schema],
 ['schema/questionnaire.json',questionnaire],
 ['examples/lead-discovery.json',doc],
 ['examples/update-lead-payload.json',{data:[{id:doc.record.id,Discovery_JSON:m.serialize(doc)}],trigger:[]}]
];
for(const [file,data] of files)fs.writeFileSync(path.join(root,file),JSON.stringify(data,null,2)+'\n');
console.log('Schema, catalog and examples generated. Example compact size: '+m.serialize(doc).length+' characters.');
