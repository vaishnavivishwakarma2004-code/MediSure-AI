/* Only demo preferences and sample records are persisted; passwords and photos are not. */
window.MediStore = (() => {
  const prefix='mediscan.v2.';
  const read=(key,fallback)=>{try {return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback;} catch {return fallback;}};
  const write=(key,value)=>{try {localStorage.setItem(prefix+key,JSON.stringify(value));return true;} catch {return false;}};
  const history=()=>{const value=read('history',null);return Array.isArray(value)?value.filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string'&&typeof x.date==='string'&&typeof x.status==='string'):MediDemo.fixtures.map(x=>({...x,demo:true}));};
  const add=record=>write('history',[record,...history()].slice(0,100));
  const remove=id=>write('history',history().filter(x=>x.id!==id));
  // IndexedDB holds the current scan's photos only, allowing navigation without localStorage image quotas.
  async function db(){return new Promise((resolve,reject)=>{const r=indexedDB.open('mediscan-preview',1);r.onupgradeneeded=()=>r.result.createObjectStore('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
  async function photos(value){const connection=await db();try{return await new Promise((resolve,reject)=>{const tx=connection.transaction('current',value===undefined?'readonly':'readwrite');const req=value===undefined?tx.objectStore('current').get('photos'):tx.objectStore('current').put(value,'photos');tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{connection.close();}}
  return {read,write,history,add,remove,photos};
})();
