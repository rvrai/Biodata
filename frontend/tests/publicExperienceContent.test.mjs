import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sources=['../src/context/PortfolioContext.jsx','../src/lib/supabase.js'].map(s=>readFileSync(new URL(s,import.meta.url),'utf8'));
test('CV-derived offline snapshots keep the same approved experience facts',()=>{
 for(const source of sources){
  for(const text of [
   'Senior software developer with 7+ years of Android experience in Kotlin and Java.',
   'Beat, Expense (TA/DA/Other), Location Hierarchy, Customer Module, Dynamic Forms and Cart Module.',
   'Accessibility Service, Child Protection, Screen Monitoring, App Monitoring and Time-Slab Scheduling.',
   'Built and shipped the Dolled Up social shopping app and HappyMOB business directory from scratch.',
   'Led cross-platform third-party feature integrations for the MageNative Shopify mobile app builder.',
   'Designed Android interfaces, developed features and resolved defects while working directly with clients.',
   'Government Polytechnic Jaunpur',
   'Computer Science and Engineering',
  ])assert.ok(source.includes(text),text);
  assert.ok(!/Reduced crash rates by 80%|5\+ years of experience/.test(source));
 }
});
