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
