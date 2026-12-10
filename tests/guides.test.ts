import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
// @ts-ignore Generator is a native ES module.
import {readGuides,renderGuideContent} from '../scripts/guides.mjs';

test('guide pages ship full, distinct, server-independent articles with valid canonical and sitemap',()=>{
 const entries=readGuides();
 assert.ok(entries.length>=13);
 const index=fs.readFileSync('public/guides.html','utf8');
 const map=fs.readFileSync('public/sitemap.xml','utf8');
 assert.match(map,/<loc>https:\/\/pricepine\.ca\/guides<\/loc>/);
 assert.match(fs.readFileSync('index.html','utf8'),/href="\/guides"/);
 for(const a of entries){
  assert.ok(a.words>=800&&a.words<=1200,a.slug);
  const html=fs.readFileSync('public/guides/'+a.slug+'.html','utf8');
  assert.equal((html.match(/<h1(?: |>|\b)/g)||[]).length,1,a.slug);
  assert.match(html,/<article class="grocery-guide">/);
  assert.match(html,/<h2>/);
  assert.ok(html.includes('<link rel="canonical" href="https://pricepine.ca/guides/'+a.slug+'">'));
  assert.ok(!html.includes('content="noindex'));
  assert.ok(index.includes('href="/guides/'+a.slug+'"'));
  assert.ok(map.includes('<loc>https://pricepine.ca/guides/'+a.slug+'</loc>'));
  assert.ok(html.includes('property="og:title"')&&html.includes('name="twitter:description"'));
  const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1]);
  assert.equal(ld['@type'],'Article');
  assert.equal(ld.wordCount,a.words);
 }
});
test('editorial rendering escapes HTML and blocks unsafe author links',()=>{
 assert.match(renderGuideContent('<svg onload=alert(1)>'),/&lt;svg/);
 assert.throws(()=>renderGuideContent('[click](javascript:alert)'));
 assert.match(renderGuideContent('## Worked example\n\n| Pack | Price |\n| --- | --- |\n| Small | C$3 |'),/<th scope="col">Pack<\/th>/);
});

test('four evidence-led guides link to a dated, fixed retailer archive',()=>{
 const section='price-observations-2026-11-29';
 const index=fs.readFileSync('public/guides.html','utf8');
 const archive=index.split('<section id="'+section+'">')[1]?.split('</section>')[0];
 assert.ok(archive);
 assert.match(archive,/did not verify a specific branch, local stock, or checkout price/);
 for(const [sku, prices] of [
  ['20147355_EA',['3.00','4.29','3.99']],['20812144001_EA',['3.93','3.93','3.93']],
  ['20181392_EA',['3.94','3.94','3.94']],['20025432002_EA',['4.59','4.69','4.59']]
 ] as const){
  const row=archive.split('<tr>').find(r=>r.includes(sku));
  assert.ok(row);
  assert.deepEqual([...row.matchAll(/C\$([\d.]+)/g)].map(m=>m[1]),prices);
  for(const host of ['nofrills.ca','loblaws.ca','realcanadiansuperstore.ca']){
   assert.ok(row.includes('https://www.'+host+'/en/'));
  }
 }
 for(const slug of ['compare-bread-prices','compare-egg-prices','compare-grocery-baskets','compare-milk-prices']){
  assert.ok(fs.readFileSync('public/guides/'+slug+'.html','utf8').includes('href="/guides#'+section+'"'),slug);
 }
});
