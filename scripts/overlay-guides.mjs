import fs from 'node:fs';
import path from 'node:path';
import {buildGuides} from './guides.mjs';

const [baselineDir, outDir, verifiedLiveDir] = process.argv.slice(2);
if (!baselineDir || !outDir || !verifiedLiveDir || fs.existsSync(outDir)) {
 throw Error('Usage: node scripts/overlay-guides.mjs DEPLOYED_ARCHIVE NEW_OUTPUT VERIFIED_LIVE_FILES');
}
const base='https://pricepine.ca';
const read=(dir,name)=>fs.readFileSync(path.join(dir,name),'utf8');
const sitemap=read(baselineDir,'sitemap.xml');
if (sitemap!==read(verifiedLiveDir,'sitemap.xml')) throw Error('Archive sitemap does not match live baseline');
const locs=[...sitemap.matchAll(/<loc>([^<>]+)<\/loc>/g)].map(m=>m[1]);
if(locs.length<1000||!sitemap.endsWith('</urlset>')||new Set(locs).size!==locs.length)throw Error('Invalid or incomplete baseline sitemap');
for (const url of locs){
 const u=new URL(url);
 if(u.origin!==base||u.search||u.hash||!/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*\/?)?$/.test(u.pathname))throw Error('Unexpected baseline URL '+url);
 const clean=u.pathname.slice(1).replace(/\/$/,'');
 const routes=clean?[clean+'.html',clean+'/index.html']:['index.html'];
 if(!routes.some(f=>fs.existsSync(path.join(baselineDir,f))))throw Error('Missing archive route: '+url);
}
for(const name of ['ads.txt','robots.txt','_headers','_redirects','google50626bb868aab171.html','comparison-prices.json','catalog-snapshot.json','retailer-prices.json','discovered-catalog.json']) {
 if(!fs.statSync(path.join(baselineDir,name)).isFile())throw Error('Missing baseline file: '+name);
}
for (const name of ['ads.txt','robots.txt','google50626bb868aab171.html','comparison-prices.json','catalog-snapshot.json','retailer-prices.json','discovered-catalog.json']) {
 if(!fs.readFileSync(path.join(baselineDir,name)).equals(fs.readFileSync(path.join(verifiedLiveDir,name))))throw Error('Archive differs from live file: '+name);
}
for (const slug of ['eggs','milk','bread','coffee','yogurt','rice','fish']){
 const root=path.join(baselineDir,'categories');
 const file=fs.existsSync(path.join(root,slug+'.html'))?slug+'.html':slug+'/index.html';
 const html=read(root,file);
 if (!/<time datetime="\d{4}-\d{2}-\d{2}T/.test(html)||html!==read(verifiedLiveDir,'categories/'+slug+'.html'))throw Error('Archive differs from live comparison for '+slug);
}
if(fs.existsSync(path.join(baselineDir,'guides'))||fs.existsSync(path.join(baselineDir,'guides.html')))throw Error('Guides already exist; use a dedicated update');
if(path.resolve(outDir).startsWith(path.resolve(baselineDir)+path.sep))throw Error('Output must be separate from the archive');
fs.cpSync(baselineDir,outDir,{recursive:true});
const newFiles=buildGuides(base,outDir);
for (const file of ['guides.html', ...newFiles.filter(f=>f.startsWith('guides/'))]){
 const alias=path.join(outDir,file.replace(/\.html$/,''),'index.html');
 fs.mkdirSync(path.dirname(alias),{recursive:true});
 fs.copyFileSync(path.join(outDir,file),alias);
}
fs.copyFileSync(new URL('../public/grocery-guides.css',import.meta.url),path.join(outDir,'grocery-guides.css'));
const hrefs=newFiles.map(file=>base+'/'+file.replace(/\.html$/,''));
const unique=hrefs.filter(url=>!locs.includes(url));
if(hrefs.length!==14||unique.length!==14)throw Error('Expected exactly 14 new guide URLs');
fs.writeFileSync(path.join(outDir,'sitemap.xml'),sitemap.replace('</urlset>',unique.map(url=>'<url><loc>'+url+'</loc></url>').join('')+'</urlset>'));
const redirects=read(outDir,'_redirects');
const rules=newFiles.map(file=>'/'+file+' /'+file.replace(/\.html$/,'')+' 301!');
fs.writeFileSync(path.join(outDir,'_redirects'),rules.join('\n')+'\n'+redirects);
const home=read(outDir,'index.html');
if (!home.includes('</body>'))throw Error('Missing home body element');
const entry='<nav aria-label="Grocery resources" style="max-width:1120px;margin:0 auto;padding:1rem 1.25rem"><a href="/guides">PricePine Grocery Guides</a></nav>';
fs.writeFileSync(path.join(outDir,'index.html'),home.replace('</body>',entry+'</body>'));
console.log('Overlay added 14 guide URLs, retaining all '+locs.length+' existing sitemap entries. No catalog regeneration.');
