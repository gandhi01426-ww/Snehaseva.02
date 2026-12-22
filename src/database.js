const DB='sneha-seva', VERSION=1;
let connection;
export function openDB(){
 if(!connection) connection=new Promise((resolve,reject)=>{
 const r=indexedDB.open(DB,VERSION);
 r.onupgradeneeded=()=>{const db=r.result;db.createObjectStore('applications',{keyPath:'id'});db.createObjectStore('outbox',{keyPath:'id'})};
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>{connection=null;reject(r.error)};
 });
 return connection;
}
async function transaction(stores,mode,operation){
 const db=await openDB();
 return new Promise((resolve,reject)=>{
 const tx=db.transaction(stores,mode);let result;
 try{result=operation(tx)}catch(e){tx.abort();reject(e);return}
 tx.oncomplete=()=>resolve(result?.result);
 tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'));
 });
}
export const listApplications=()=>transaction(['applications'],'readonly',tx=>tx.objectStore('applications').getAll());
export const getApplication=id=>transaction(['applications'],'readonly',tx=>tx.objectStore('applications').get(id));
export function saveApplication(app,queued=false){
 return transaction(['applications','outbox'],'readwrite',tx=>{
 tx.objectStore('applications').put(app);
 if(queued)tx.objectStore('outbox').put({id:app.id,attempts:0,next_attempt_at:0});
 else tx.objectStore('outbox').delete(app.id);
 });
}
export const listOutbox=()=>transaction(['outbox'],'readonly',tx=>tx.objectStore('outbox').getAll());
