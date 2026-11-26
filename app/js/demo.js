/* Development-only fixture. Excluded from the deployable ZIP. */
(function(){
'use strict';
globalThis.DISCOVERY_DEMO=true;
const example={
  "schema": "onglobal.ecommerce-discovery",
  "schemaVersion": 1,
  "questionnaireVersion": "2026-11-25",
  "record": {
    "module": "Leads",
    "id": "10000000000001"
  },
  "revision": 1,
  "updatedAt": "2026-11-25T18:00:00.000Z",
  "updatedBy": {
    "id": "10000000000009",
    "name": "Consultor de ejemplo"
  },
  "discovery": {
    "stage": "research",
    "consultant": "Equipo OnGlobal",
    "meetingDate": "",
    "context": "Ejemplo ficticio: abrir B2B y ordenar la operación."
  },
  "answers": {
    "model": {
      "dimension": "business",
      "current": {
        "status": "known",
        "value": "b2c"
      },
      "desired": {
        "status": "known",
        "value": "b2b_b2c"
      },
      "priority": "must_have",
      "evidence": {
        "status": "client_statement",
        "notes": "Actual y visión declarados por la responsable comercial."
      },
      "updatedAt": "2026-11-25T18:00:00.000Z"
    },
    "inventory": {
      "dimension": "inventory",
      "current": {
        "status": "known",
        "value": "spreadsheets"
      },
      "desired": {
        "status": "known",
        "value": "erp_wms"
      },
      "priority": "must_have",
      "evidence": {
        "status": "research",
        "notes": "Validar con almacén."
      },
      "updatedAt": "2026-11-25T18:00:00.000Z"
    },
    "erp": {
      "dimension": "systems",
      "current": {
        "status": "known",
        "value": "no"
      },
      "desired": {
        "status": "known",
        "value": "yes"
      },
      "priority": "explore",
      "evidence": {
        "status": "unverified",
        "notes": ""
      },
      "updatedAt": "2026-11-25T18:00:00.000Z"
    }
  },
  "summary": {
    "applicable": 51,
    "compared": 3,
    "completionPercent": 6,
    "changed": [
      "model",
      "inventory",
      "erp"
    ],
    "mustHave": [
      "model",
      "inventory"
    ],
    "pendingValidation": [
      "offer",
      "markets",
      "outcome",
      "baseline",
      "website",
      "domain",
      "platform",
      "marketplaces",
      "channel_strategy",
      "catalog",
      "content",
      "stockmodel",
      "discovery",
      "login",
      "checkout",
      "b2b",
      "service",
      "billing",
      "payment_methods",
      "credit",
      "invoicing",
      "pricing",
      "promotions",
      "loyalty",
      "inventory",
      "warehouses",
      "sync",
      "orders",
      "purchasing",
      "fulfillment",
      "returns",
      "aftercare",
      "erp",
      "erp_detail",
      "crm",
      "integrations",
      "data",
      "acquisition",
      "analytics",
      "retention",
      "experiments",
      "team",
      "access",
      "privacy",
      "constraints",
      "budget",
      "timeline",
      "decision",
      "mvp",
      "next_step"
    ],
    "opportunities": [
      {
        "id": "b2b_experience",
        "questionIds": [
          "model"
        ],
        "status": "hypothesis",
        "method": "local_rules"
      },
      {
        "id": "inventory_source",
        "questionIds": [
          "inventory"
        ],
        "status": "hypothesis",
        "method": "local_rules"
      },
      {
        "id": "erp_discovery",
        "questionIds": [
          "erp"
        ],
        "status": "hypothesis",
        "method": "local_rules"
      }
    ]
  }
}
;
const records=[{id:example.record.id,Company:'Casa Botánica',First_Name:'Mariana',Last_Name:'Torres',Email:'mariana@example.com',Industry:'Hogar y decoración',Website:'ejemplo.local',Owner:{name:'Equipo OnGlobal'},Modified_Time:'2026-11-25T12:00:00-06:00',Discovery_JSON:JSON.stringify(example),$editable:true},{id:'10000000000002',Company:'Norte Industrial',First_Name:'Diego',Last_Name:'López',Email:'diego@example.com',Industry:'Manufactura',Modified_Time:'2026-11-25T12:00:00-06:00',Discovery_JSON:null,$editable:true}];
const clone=x=>JSON.parse(JSON.stringify(x));
const wait=async()=>new Promise(resolve=>setTimeout(resolve,80));
const listeners={};
globalThis.ZOHO={embeddedApp:{on:(event,fn)=>listeners[event]=fn,init:async()=>{listeners.PageLoad?.({Entity:'Leads'});}},CRM:{META:{getFields:async()=>({fields:[{api_name:'Discovery_JSON',data_type:'textarea',textarea:{type:'large'},length:32000}]})},CONFIG:{getCurrentUser:async()=>({users:[{id:'10000000000009',full_name:'Consultor de ejemplo'}]})},API:{
coql:async({select_query})=>{await wait();const after=select_query.match(/id > (\d+)/)?.[1]||'0';const size=Number(select_query.match(/limit (\d+)/)[1]);const all=records.filter(r=>BigInt(r.id)>BigInt(after));return {data:clone(all.slice(0,size)),info:{more_records:all.length>size}};},
getRecord:async({RecordID})=>{await wait();const r=records.find(r=>r.id===RecordID);return {data:r?[clone(r)]:[]};},
updateRecord:async({APIData})=>{await wait();const r=records.find(r=>r.id===APIData.id);if(!r)return {code:'NOT_FOUND'};r.Discovery_JSON=APIData.Discovery_JSON;r.Modified_Time=new Date().toISOString();return {data:[{code:'SUCCESS',status:'success',details:{id:r.id}}]};}
}}};
})();
