import {listApplications,saveApplication} from './database.js';
const key='sneha-seva-drafts-v1';
export function legacyDrafts(){
 try{const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?data:[]}
 catch{return []}
}
const mapping={'Applicant name':'name','Date of birth':'dob','Parent or guardian name':'parent','Parent name':'parent','Gender':'gender','House number':'house','Door number':'house','Street':'street','Village or ward':'village','Mandal':'mandal','District':'district','State':'state','PIN code':'pin','Mobile':'mobile','Email':'email','Occupation':'occupation','Income source':'source','Annual income':'annual','Financial year':'year'};
export async function importLegacy(){
 const existing=await listApplications();
 for(const draft of legacyDrafts()){
 if(!['pan','aadhaar','income','caste'].includes(draft.service)||existing.some(a=>a.legacy_service===draft.service))continue;
 const values={};
 for(const [label,value] of Object.entries(draft.values||{}))if(mapping[label])values[mapping[label]]=value;
 const date=Number.isFinite(Date.parse(draft.updated))?new Date(draft.updated).toISOString():new Date().toISOString();
 await saveApplication({id:crypto.randomUUID(),service_type:draft.service,application_data:values,documents:[],legacy_data:draft.values||{},legacy_service:draft.service,created_at:date,updated_at:date,sync_status:'local',application_status:'Draft',reference_number:null});
 }
}
