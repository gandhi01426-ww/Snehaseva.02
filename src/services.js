import {FileText,Fingerprint,IndianRupee,GraduationCap,BookOpen} from 'lucide-react';
export const services=[
 {id:'pan',name:'PAN Card',icon:FileText,desc:'Prepare new PAN, correction or reprint details.',url:'https://www.protean-tinpan.com/services/pan/pan-index.html',docs:['Check the official application instructions','Identity, address and birth evidence as applicable']},
 {id:'aadhaar',name:'Aadhaar Services',icon:Fingerprint,desc:'Prepare for UIDAI services and appointments.',url:'https://uidai.gov.in/',docs:['Check UIDAI accepted documents','Visit an authorized centre when required']},
 {id:'income',name:'Income Certificate',icon:IndianRupee,desc:'Prepare an Andhra Pradesh income certificate request.',url:'https://ap.meeseva.gov.in/',docs:['Confirm current MeeSeva requirements','Income evidence as applicable']},
 {id:'caste',name:'Caste Certificate',icon:GraduationCap,desc:'Prepare caste certificate details.',url:'https://ap.meeseva.gov.in/',docs:['Confirm current MeeSeva requirements','Family and supporting records as applicable']},
 {id:'integrated',name:'Integrated Certificate',icon:BookOpen,desc:'Prepare integrated certificate details.',url:'https://ap.meeseva.gov.in/',docs:['Confirm current MeeSeva requirements','Study, residence and family records as applicable']}
];
const f=(key,label,type='text',required=true,options=null,when=null)=>({key,label,type,required,options,when});
const name=f('name','Applicant name'), dob=f('dob','Date of birth','date'), parent=f('parent','Parent or guardian name'), gender=f('gender','Gender','select',true,['Female','Male','Other','Prefer not to say']);
const address=[f('house','House number'),f('street','Street', 'text',false),f('village','Village or ward'),f('mandal','Mandal'),f('district','District'),f('state','State'),f('pin','PIN code','pin')];
export const schemas={
 pan:[f('workflow','Application type','select',true,['New PAN','Correction','Reprint']),f('category','Applicant category','select',true,['Individual','Other entity']),name,f('dob','Date of birth','date',true,null,v=>v.category==='Individual'),f('gender','Gender','select',false,['Female','Male','Other'],v=>v.category==='Individual'),f('parent','Parent name','text',false,null,v=>v.category==='Individual'),f('previous','Correction details','text',false,null,v=>v.workflow==='Correction'),...address,f('mobile','Contact mobile','tel'),f('email','Email','email',false),f('income','Source of income','text',false),f('proof','Proof information','text',false)],
 aadhaar:[f('workflow','Service','select',true,['Enrolment','Demographic update','Address update','Mobile or email update','Document update','Appointment guidance']),f('district','Preferred district','text',false),f('notes','Visit notes','textarea',false)],
 income:[name,parent,gender,dob,...address,f('occupation','Occupation'),f('source','Income source'),f('annual','Annual income (INR)','number'),f('year','Financial year'),f('proof','Supporting document information','text',false)],
 caste:[name,parent,gender,dob,...address,f('caste','Caste'),f('category','Category','text'),f('religion','Religion if required','text',false),f('family','Family certificate details','text',false),f('previous','Previous certificate details','text',false)],
 integrated:[name,parent,dob,...address,f('caste','Caste'),f('category','Category'),f('study','Study records','textarea',false),f('residence','Residence proof information','text',false),f('family','Family proof information','text',false)]
};
export function visible(field,values){return !field.when||field.when(values)}
export function validate(fields,values){
 const errors={};
 for(const f of fields.filter(x=>visible(x,values))){
 const v=String(values[f.key]??'').trim();
 if(f.required&&!v) errors[f.key]=f.label+' is required';
 else if(v&&f.type==='pin'&&!/^\d{6}$/.test(v)) errors[f.key]='Enter a six-digit PIN code.';
 else if(v&&f.type==='tel'&&!/^\d{10}$/.test(v)) errors[f.key]='Enter a ten-digit mobile number.';
 else if(v&&f.type==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.key]='Enter a valid email address.';
 else if(v&&f.type==='number'&&(!Number.isFinite(Number(v))||Number(v)<0)) errors[f.key]='Enter a non-negative amount.';
 else if(v&&f.type==='date'&&v>new Date().toISOString().slice(0,10)) errors[f.key]='Date cannot be in the future.';
 if(errors[f.key]&&f.required&&!v) errors[f.key]=f.label+' is required.';
 }
 return errors;
}
