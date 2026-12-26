import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sources=['../src/lib/supabase.js','../src/context/PortfolioContext.jsx'].map(p=>readFileSync(new URL(p,import.meta.url),'utf8'));
test('public fallback contains no live UUIDs, nonpublic project identifiers or private implementation descriptions',()=>{
  for(const source of sources){
    assert.doesNotMatch(source,/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i);
    assert.doesNotMatch(source,/ERP base Attendance|third-party client|com\.example\.|Government attendance software|Built the Android WooCommerce solution from scratch/i);
    assert.match(source,/Government software/);
    assert.match(source,/Not publicly available\./);
    assert.match(source,/Public project link not verified\./);
    for(const packageId of ['com.app.rupyz','com.app.happy_mob','com.kidoprotect.app','com.app.dolledup','com.magenative.app','com.classicalarchives'])assert.ok(source.includes('https://play.google.com/store/apps/details?id='+packageId));
  }
});
