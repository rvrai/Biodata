import test from 'node:test';
import assert from 'node:assert/strict';
import {officialProjectDemo} from '../src/components/organisms/officialProjectDemo.mjs';
test('only verified official matching app entries expose an external demo',()=>{
 const rupyz={project_name:'Rupyz',project_url:'https://play.google.com/store/apps/details?id=com.app.rupyz'};
 assert.equal(officialProjectDemo(rupyz)?.href,'https://www.youtube.com/watch?v=OfL-QJj730E');
 assert.equal(officialProjectDemo({name:'Kido Protect Parental Control',project_url:'https://play.google.com/store/apps/details?id=com.kidoprotect.app'})?.href,'https://www.kidoprotect.com/kids-safety-guides/');
 const shopify={name:'Magenative Shopify App',project_url:'https://play.google.com/store/apps/details?id=com.magenative.app'};
 assert.equal(officialProjectDemo(shopify)?.href,'https://www.youtube.com/watch?v=66eONy08IzQ');
 assert.equal(officialProjectDemo({...shopify,name:'Magenative Woocommerce App'}),null);
 assert.equal(officialProjectDemo({...rupyz,project_url:'https://example.com/'}),null);
 assert.equal(officialProjectDemo({name:'Government software'}),null);
});
