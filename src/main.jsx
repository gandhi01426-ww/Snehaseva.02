import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Routes,Route,Link,useParams,useNavigate,useLocation} from 'react-router-dom';
import {ArrowRight,Wifi,WifiOff,ExternalLink,LayoutDashboard} from 'lucide-react';
import {Header,Home} from './exports';
import {services,schemas,visible,validate} from './services';
import {listApplications,getApplication,saveApplication} from './database';
import './style.css';
import {legacyDrafts,importLegacy} from './legacy';

function Service(){
 const {id}=useParams(),s=services.find(x=>x.id===id);
 if(!s)return <Missing/>;
 return <main className="wrap section narrow"><Link to="/" className="textLink">← Home</Link><div className="iconBox"><s.icon/></div><h1>{s.name}</h1><p>{s.desc}</p><h2>Preparation checklist</h2><ul>{s.docs.map(d=><li key={d}>{d}</li>)}</ul><p>Requirements vary by application and jurisdiction. Confirm them with the official portal. Never enter Aadhaar numbers, OTPs or biometrics here.</p><div className="actions"><Link className="primary" to={'/apply/'+id}>Prepare application <ArrowRight size={18}/></Link><a className="secondary" href={s.url} target="_blank" rel="noreferrer">Official portal <ExternalLink size={16}/></a></div></main>;
}
function Form(){
 const {id}=useParams(),[params]=React.useState(()=>new URLSearchParams(location.search)),edit=params.get('edit'),s=services.find(x=>x.id===id),navigate=useNavigate();
 const [record,setRecord]=useState(null),[values,setValues]=useState({}),[files,setFiles]=useState([]),[ready,setReady]=useState(!edit),[review,setReview]=useState(false),[errors,setErrors]=useState({}),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
 useEffect(()=>{if(!edit)return;getApplication(edit).then(a=>{if(!a||a.service_type!==id){setMessage('Application not found.');return}setRecord(a);setValues(a.application_data);setFiles(a.documents||[]);setReady(true)}).catch(()=>setMessage('Unable to read local storage.'))},[edit,id]);
 if(!s)return <Missing/>;
 const fields=schemas[id].filter(f=>visible(f,values));
 function next(){const e=validate(fields,values);setErrors(e);if(!Object.keys(e).length){setMessage('');setReview(true);window.scrollTo(0,0)}}
 async function save(submit){
 if(busy)return;
 if(submit&&Object.keys(validate(fields,values)).length){setReview(false);return}
 setBusy(true);
 try{
 const now=new Date().toISOString(),data=Object.fromEntries(fields.filter(f=>values[f.key]).map(f=>[f.key,values[f.key]]));
 const app={...record,id:record?.id||crypto.randomUUID(),service_type:id,application_data:data,documents:files,created_at:record?.created_at||now,updated_at:now,sync_status:submit?'pending':'local',application_status:submit?'Pending Government Submission':'Draft',reference_number:null};
 await saveApplication(app,submit);
 if(submit)navigate('/',{state:{notice:'Application saved successfully. Pending Sync.'}});
 else {setRecord(app);setMessage('Draft saved on this device.')}
 }catch{setMessage('Unable to save. Check browser storage availability.')}finally{setBusy(false)}
 }
 function addFiles(e){
 const incoming=[...e.target.files],allowed=['application/pdf','image/jpeg','image/png'];
 if(incoming.some(f=>!allowed.includes(f.type)||f.size>5*1024*1024)){setErrors(old=>({...old,files:'Choose PDF, JPEG or PNG files up to 5 MB each.'}));e.target.value='';return}
 setErrors(old=>({...old,files:''}));setFiles(old=>[...old,...incoming]);e.target.value='';
 }
 return <main className="wrap section narrow"><Link className="textLink" to={'/service/'+id}>← Service details</Link><h1>{s.name}</h1><p>Preparation workspace. Fields marked * are required for review. Official requirements may differ.</p>
 {!ready?<p role="status">{message||'Loading application…'}</p>:review?<><h2>Review application</h2><div className="preview">{fields.map(f=><p key={f.key}><strong>{f.label}</strong> — {values[f.key]||'Not entered'}</p>)}<p><strong>Documents</strong> — {files.map(f=>f.name).join(', ')||'None'}</p></div><p>Saving to the outbox does not submit to a government portal.</p><div className="actions"><button className="secondary" onClick={()=>setReview(false)}>Edit</button><button className="primary" disabled={busy} onClick={()=>save(true)}>Save to outbox</button></div></>:<>
 <div className="formGrid">{fields.map(f=><label key={f.key}>{f.label}{f.required?' *':' (optional)'}
 {f.type==='select'?<select value={values[f.key]||''} onChange={e=>setValues({...values,[f.key]:e.target.value})}><option value="">Select</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:f.type==='textarea'?<textarea value={values[f.key]||''} onChange={e=>setValues({...values,[f.key]:e.target.value})}/>:<input type={f.type==='pin'?'text':f.type} min={f.type==='number'?0:undefined} value={values[f.key]||''} onChange={e=>setValues({...values,[f.key]:e.target.value})}/>}
 {errors[f.key]&&<span className="error">{errors[f.key]}</span>}</label>)}</div>
 {id!=='aadhaar'&&<><label>Supporting documents (optional)<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={addFiles}/></label><p>PDF, JPEG or PNG, up to 5 MB each. Avoid uploading unnecessary personal information.</p>{errors.files&&<p className="error">{errors.files}</p>}{files.map((f,i)=><p key={i}>{f.name} <button className="secondary" onClick={()=>setFiles(files.filter((_,j)=>i!==j))}>Remove</button></p>)}</>}
 {Object.keys(errors).some(k=>errors[k]&&k!=='files')&&<p className="error" role="alert">Please correct the highlighted fields.</p>}
 <div className="actions"><button className="secondary" disabled={busy} onClick={()=>save(false)}>Save draft</button><button className="primary" onClick={next}>Review <ArrowRight size={18}/></button></div></>}
 <p role="status">{message}</p></main>;
}
function Tracking(){
 const [apps,setApps]=useState(null),[error,setError]=useState(''),[imported,setImported]=useState(false);
 async function migrate(){try{await importLegacy();setApps(await listApplications());setImported(true)}catch{setError('Import failed. Original drafts remain on this device.')}}
 useEffect(()=>{listApplications().then(setApps).catch(()=>setError('Unable to read local applications.'))},[]);
 return <main className="wrap section narrow"><h1>Application Status</h1><p>Applications saved on this device.</p>{legacyDrafts().length>0&&<div className="preview"><p>Drafts from the previous version were found. Import keeps the original copies.</p><button className="secondary" disabled={imported} onClick={migrate}>{imported?"Imported":"Import previous drafts"}</button></div>}{error&&<p className="error">{error}</p>}{apps===null&&!error&&<p>Loading…</p>}{apps?.length===0&&<p>No applications saved yet.</p>}{apps?.slice().sort((a,b)=>b.updated_at.localeCompare(a.updated_at)).map(a=><article className="draft" key={a.id}><div><h3>{services.find(s=>s.id===a.service_type)?.name}</h3><p>ID {a.id}</p><p>{a.application_status} · {a.sync_status==='pending'?'Pending Sync':'Local'}</p><p>Created {new Date(a.created_at).toLocaleString()} · Updated {new Date(a.updated_at).toLocaleString()}</p><p>Server reference {a.reference_number||'Unavailable'}</p><Link className="textLink" to={'/apply/'+a.service_type+'?edit='+a.id}>Edit application</Link>{a.legacy_data&&<details><summary>Original draft details</summary>{Object.entries(a.legacy_data).map(([k,v])=><p key={k}>{k} — {String(v)}</p>)}</details>}</div></article>)}</main>
}
function Operator(){return <main className="wrap section narrow"><div className="iconBox"><LayoutDashboard/></div><h1>CSC / Admin workspace</h1><p>Operator access is unavailable in this local build. A connected, authorized backend is required to view or update applications.</p><Link className="textLink" to="/">← Home</Link></main>}
function Missing(){return <main className="wrap section">Page not found. <Link to="/">Home</Link></main>}
function App(){
 const [online,setOnline]=useState(navigator.onLine);
 const route=useLocation();
 const [notice,setNotice]=useState('');
 useEffect(()=>{setNotice(route.state?.notice||'')},[route.key,route.state]);
 useEffect(()=>{const update=()=>setOnline(navigator.onLine);window.addEventListener('online',update);window.addEventListener('offline',update);return()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}},[]);
 return <><Header/><div className="connection">{online?<Wifi size={15}/>:<WifiOff size={15}/>} {online?'Network available':'Offline'} · Local workspace</div>{notice&&<div className="notice" role="status">{notice} <button onClick={()=>setNotice('')}>Dismiss</button></div>}<Routes><Route path="/" element={<Home/>}/><Route path="/service/:id" element={<Service/>}/><Route path="/apply/:id" element={<Form key={location.pathname+location.search}/>}/><Route path="/tracking" element={<Tracking/>}/><Route path="/operator" element={<Operator/>}/><Route path="*" element={<Missing/>}/></Routes><footer><div className="wrap foot"><div><strong>Sneha Seva</strong><p>Digital Public Services, Even Without Internet.</p></div></div></footer></>
}
createRoot(document.getElementById('root')).render(<BrowserRouter><App/></BrowserRouter>);
if(import.meta.env.PROD&&'serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
