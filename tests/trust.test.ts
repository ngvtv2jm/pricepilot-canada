import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {escapeHtml,jsonLd,httpsUrl,renderPage} from '../scripts/trust-pages.mjs';
test('public content escapes markup, unsafe schemes and JSON-LD terminators',()=>{
 assert.equal(escapeHtml('<img src=x onerror="bad">'),'&lt;img src=x onerror=&quot;bad&quot;&gt;');
 assert.equal(httpsUrl('javascript:alert(1)'),'');assert.equal(httpsUrl('https://user:password@example.com'),'');
 assert.ok(!jsonLd({name:'</script><script>alert(1)</script>'}).includes('<'));
 const page=renderPage({base:'https://example.com',path:'example.html',title:'<img src=x>',description:'" test',body:'<h1>Example</h1>'});assert.ok(!page.includes('<title><img'));
});
test('the catalog preserves product routes while the sitemap only lists evidenced comparisons',()=>{
 const sitemap=fs.readFileSync('public/sitemap.xml','utf8');const paths=[...sitemap.matchAll(/<loc>https:\/\/pricepine.ca\/([^<]+)<\/loc>/g)].map(m=>m[1]);
 const products=paths.filter(p=>p.startsWith('products/'));
 const all=JSON.parse(fs.readFileSync('public/product-page-ids.json','utf8'));assert.ok(all.length>=600);
 const indexed=new Set(products);
 for(const id of all){const html=fs.readFileSync('public/products/'+id+'.html','utf8');assert.equal(indexed.has('products/'+id),!html.includes('content="noindex,follow"'),id);if(indexed.has('products/'+id))assert.match(html,/What the recorded prices show/);}
 for(const p of paths){assert.ok(fs.existsSync('public/'+(p.endsWith('.html')?p:p.replace(/\/$/,'')+'.html')),p);const html=fs.readFileSync('public/'+(p.endsWith('.html')?p:p.replace(/\/$/,'')+'.html'),'utf8');assert.equal((html.match(/<h1[ >]/g)||[]).length,1,p);assert.ok(html.includes('rel="canonical"'),p);assert.ok(html.includes('name="twitter:image"'),p);assert.ok(html.includes('property="og:description"'),p);assert.ok(!html.includes('content="noindex'),p);}
 for(const p of products){const html=fs.readFileSync('public/'+(p.endsWith('.html')?p:p.replace(/\/$/,'')+'.html'),'utf8');const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)![1]);assert.equal(schema['@type'],'BreadcrumbList');assert.doesNotMatch(html,/"@type":"(?:Product|Offer|AggregateOffer)"/, 'Unverified website prices are not marked up as offers');}
});
test('canonical product identities and alias pages do not compete in sitemap',()=>{
 const sitemap=fs.readFileSync('public/sitemap.xml','utf8');const urls=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);assert.equal(urls.length,new Set(urls).size);
 for(const name of fs.readdirSync('public/products')){const html=fs.readFileSync('public/products/'+name,'utf8');if(html.includes('content="noindex,follow"'))assert.ok(!urls.includes('https://pricepine.ca/products/'+name.replace(/\.html$/,'')),name);}
});
test('all policy pages are public, versioned and linked from the footer with canonical URLs',()=>{
 const slugs=['about','privacy','terms','contact','cookies','disclaimer','accessibility'];
 for(const slug of slugs){
   const html=fs.readFileSync('public/'+slug+'.html','utf8');
   assert.ok(/Version \d+/.test(html),slug);
   assert.ok(html.includes('Updated <time'),slug);
   const footer=html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)?.[1];
   assert.ok(footer,slug);
   for(const link of slugs){
     assert.ok(footer.includes('href="/'+link+'"'),slug+' → /'+link);
     assert.ok(!footer.includes('href="/'+link+'/"'),slug+' → trailing slash '+link);
     assert.ok(!footer.includes('href="/'+link+'.html"'),slug+' → .html '+link);
   }
 }
});
