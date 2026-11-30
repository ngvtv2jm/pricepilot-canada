import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {withTracking} from '../scripts/site-tracking.mjs';
import {renderPage} from '../scripts/trust-pages.mjs';
test('tracking appears once on the entry document and generated pages, including repeat builds',()=>{
 for(const html of [fs.readFileSync('index.html','utf8'),renderPage({base:'https://pricepine.ca',path:'categories/eggs.html',title:'Eggs',description:'Egg prices',body:'<h1>Eggs</h1>'})]){
  const once=withTracking(html),twice=withTracking(once);
  assert.equal((twice.match(/data-gtm-container="GTM-TNHFPF6D"/g)||[]).length,1);
  assert.equal((twice.match(/src="\/site-tracking\.js"/g)||[]).length,1);

 }
});
test('tracking preserves the data layer and initializes the container only once',()=>{
 const first={existing:true};const scripts:any[]=[];const document={createElement:()=>({}),head:{appendChild:(s:any)=>scripts.push(s)}};const window:any={location:{href:'https://pricepine.ca/'},dataLayer:[first]};const ctx=vm.createContext({window,document,Date,URL,URLSearchParams});const script=fs.readFileSync('public/site-tracking.js','utf8');
 vm.runInContext(script,ctx);vm.runInContext(script,ctx);
 assert.equal(window.dataLayer[0],first);assert.equal(window.dataLayer.length,2);assert.equal(window.dataLayer[1][0],'js');assert.equal(window.__pricepineTagManager,'GTM-TNHFPF6D');assert.equal(scripts.length,1);assert.equal(scripts[0].src,'https://www.googletagmanager.com/gtm.js?id=GTM-TNHFPF6D');assert.equal(scripts[0].async,true);
 const headers=fs.readFileSync('public/_headers','utf8');assert.match(headers,/script-src 'self' https:\/\/www\.googletagmanager\.com;/);assert.doesNotMatch(headers,/script-src[^;]*unsafe-inline/);
});

test('authentication callback tokens never initialize or load tracking',()=>{
 for(const href of ['https://pricepine.ca/?code=private','https://pricepine.ca/#access_token=private&refresh_token=private','https://pricepine.ca/?token_hash=private&type=recovery']){
  const window:any={location:{href}};const document={createElement:()=>{throw Error('Tracking must not load')}};
  vm.runInNewContext(fs.readFileSync('public/site-tracking.js','utf8'),{window,document,URL,URLSearchParams});assert.equal(window.dataLayer,undefined);
 }
});
