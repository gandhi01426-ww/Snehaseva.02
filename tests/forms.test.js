import test from 'node:test';
import assert from 'node:assert/strict';
import {schemas,validate,visible} from '../src/services.js';

test('each service has an independent schema',()=>{
 assert.deepEqual(Object.keys(schemas),['pan','aadhaar','income','caste','integrated']);
 assert.notEqual(schemas.caste,schemas.integrated);
 assert(!schemas.income.some(f=>f.key==='workflow'));
 assert(!schemas.aadhaar.some(f=>/aadhaar|otp|biometric/i.test(f.key)));
});
test('required fields start empty',()=>{
 assert(validate(schemas.income,{}).name);
});
test('conditional PAN fields follow workflow and category',()=>{
 const dob=schemas.pan.find(f=>f.key==='dob');
 assert.equal(visible(dob,{category:'Other entity'}),false);
 assert.equal(visible(dob,{category:'Individual'}),true);
 const previous=schemas.pan.find(f=>f.key==='previous');
 assert.equal(visible(previous,{workflow:'New PAN'}),false);
 assert.equal(visible(previous,{workflow:'Correction'}),true);
});
test('validates PIN, email, dates and amounts',()=>{
 const fields=[{key:'pin',label:'PIN',type:'pin'},{key:'email',label:'Email',type:'email'},{key:'dob',label:'DOB',type:'date'},{key:'annual',label:'Income',type:'number'}];
 assert.equal(Object.keys(validate(fields,{pin:'123',email:'bad',dob:'2999-01-01',annual:'-1'})).length,4);
 assert.deepEqual(validate(fields,{pin:'520001',email:'a@example.com',dob:'2000-01-01',annual:'0'}),{});
});
