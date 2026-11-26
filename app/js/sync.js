(function(root){
'use strict';
const model=typeof module==='object'&&module.exports?require('./model.js'):root.DiscoveryModel;
class LeadSession{
  constructor(repository,snapshot,actor,{delay=1800,onChange=()=>{}}={}){this.repository=repository;this.snapshot=snapshot;this.base=model.parse(snapshot.raw,String(snapshot.lead.id));this.client=model.toClient(snapshot.lead,this.base);this.actor=actor;this.delay=delay;this.onChange=onChange;this.dirty=false;this.error=null;this.generation=0;this.promise=null;this.timer=null;this.status='saved';}
  touch(){if(!this.snapshot.editable)throw new Error('El lead es de solo lectura.');this.client.updatedAt=new Date().toISOString();this.dirty=true;this.generation++;this.status=this.error?'error':'pending';this.onChange(this);clearTimeout(this.timer);if(!this.error)this.timer=setTimeout(()=>this.flush().catch(()=>{}),this.delay);}
  draft(){return this.dirty?model.build(this.client,this.base,this.actor):this.base;}
  async flush(){clearTimeout(this.timer);if(this.promise)return this.promise;if(!this.dirty)return this.base;if(!this.snapshot.editable)throw new Error('El lead es de solo lectura.');this.error=null;
    this.promise=Promise.resolve().then(async()=>{try{while(this.dirty){const generation=this.generation;const doc=model.build(this.client,this.base,this.actor);this.status='saving';this.onChange(this);const saved=await this.repository.save(this.snapshot,doc);this.base=saved.doc;this.snapshot=saved;this.dirty=this.generation!==generation;}this.status='saved';return this.base;}catch(e){this.error=e;this.status='error';throw e;}finally{this.promise=null;this.onChange(this);}});
    return this.promise;
  }
  dispose(){clearTimeout(this.timer);}
}
if(typeof module==='object'&&module.exports)module.exports={LeadSession};else root.DiscoverySync={LeadSession};
})(globalThis);
