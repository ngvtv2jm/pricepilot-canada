import fs from 'node:fs';
import path from 'node:path';
import {escapeHtml as e,jsonLd,renderPage,trust} from './trust-pages.mjs';

const guideRoot=new URL('../content/guides/',import.meta.url);
const groups=['Price math','Staple comparisons','Shopping plans','Reading prices'];
const slugPattern=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const linkPattern=/\[([^\]]+)\]\(([^)]+)\)/g;
function safeLink(href){
 if(/^\/(?!\/)[a-zA-Z0-9/#._-]*$/.test(href))return href;
 try{const u=new URL(href);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
 throw new Error('Unsupported editorial link: '+href);
}
function inline(text){
 let out='',last=0;
 const format=(s)=>e(s).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>');
 for(const m of text.matchAll(linkPattern)){
  const href=safeLink(m[2]);
  out+=format(text.slice(last,m.index))+'<a href="'+e(href)+'">'+format(m[1])+'</a>';
  last=m.index+m[0].length;
 }
 return out+format(text.slice(last));
}
function columns(line){return line.trim().replace(/^\||\|$/g,'').split('|').map(x=>x.trim());}
export function renderGuideContent(body){
 const lines=body.trim().split(/\r?\n/);let html='',i=0;
 while(i<lines.length){
  const line=lines[i].trim();
  if(!line){i++;continue;}
  if(/^#{2,3} /.test(line)){const level=line.startsWith('###')?3:2;html+=`<h${level}>${inline(line.replace(/^#+\s/,''))}</h${level}>`;i++;continue;}
  if(/^\|/.test(line)&&/^\|[\s:|-]+$/.test(lines[i+1]?.trim()||'')){
   const header=columns(line);i+=2;const rows=[];
   for(;i<lines.length&&lines[i].trim().startsWith('|');i++){
    const row=columns(lines[i]);if(row.length!==header.length)throw new Error('Ragged guide table');
    rows.push(row);
   }
   html+='<div class="guide-table" tabindex="0" role="region" aria-label="Worked comparison"><table><thead><tr>'+header.map(h=>'<th scope="col">'+inline(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,j)=>j===0?'<th scope="row">'+inline(c)+'</th>':'<td>'+inline(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';continue;
  }
  const prefix=line.match(/^(?:[-*]|\d+\.)\s+/);
  if(prefix){
   const ordered=/^\d/.test(prefix[0]), match=ordered?/^\d+\.\s+/:/^[-*]\s+/,list=ordered?'ol':'ul';html+='<'+list+'>';
   while(i<lines.length&&match.test(lines[i].trim()))html+='<li>'+inline(lines[i++].trim().replace(match,''))+'</li>';
   html+='</'+list+'>';continue;
  }
  const paras=[line];i++;
  while(i<lines.length&&lines[i].trim()&&!/^(?:#{2,3} |[-*] |\d+\. |\|)/.test(lines[i].trim()))paras.push(lines[i++].trim());
  html+='<p>'+inline(paras.join(' '))+'</p>';
 }
 return html;
}
export function readGuides(){
 const files=fs.readdirSync(guideRoot).filter(s=>s.endsWith('.md')).sort();
 const entries=files.map(file=>{
  const slug=file.slice(0,-3),raw=fs.readFileSync(new URL(file,guideRoot),'utf8');
  if(!slugPattern.test(slug))throw Error('Invalid guide slug '+slug);
  const m=raw.match(/^# ([^\n]+)\n\s*Description: ([^\n]+)\n\s*Category: ([^\n]+)\n([\s\S]+)$/);
  if(!m||!groups.includes(m[3].trim()))throw Error('Invalid guide header: '+file);
  const content=m[4].trim();
  const words=(content.replace(/^#{2,3}\s+(?:sources.*|references.*|further reading.*)\s*$/im,'\u0000').split('\u0000')[0].replace(linkPattern,'$1').match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu)||[]).length;
  if(words<800||words>1200)throw Error(`${slug}: ${words} editorial words; expected 800–1,200`);
  return {slug,title:m[1].trim(),description:m[2].trim(),category:m[3].trim(),content,words};
 });
 if(entries.length<13||new Set(entries.map(g=>g.title)).size!==entries.length||new Set(entries.map(g=>g.description)).size!==entries.length)throw Error('Expected at least 13 articles with distinct titles and descriptions');
 return entries;
}

const archivedRows=[
 ['Dempster’s 100% Whole Wheat Bread, 675 g','100-whole-wheat-bread','20147355_EA',['C$3.00 (promotion shown)','C$4.29','C$3.99']],
 ['No Name Large Size Eggs, 12 count','large-size-eggs-12-pack','20812144001_EA',['C$3.93','C$3.93','C$3.93']],
 ['Neilson 2% Microfiltered Milk, 1 L','2-microfiltered-milk','20181392_EA',['C$3.94','C$3.94','C$3.94']],
 ['Neilson 2% Lactose Free Milk, 1 L','2-lactose-free-milk','20025432002_EA',['C$4.59','C$4.69','C$4.59']],
];
const archiveRetailers=[['No Frills','nofrills.ca'],['Loblaws','loblaws.ca'],['Real Canadian Superstore','realcanadiansuperstore.ca']];
function archivedObservations(){
 return '<section id="price-observations-2026-11-29"><h2>Archived price check: November 29, 2026</h2><p>PricePine recorded these four exact packages on three retailer websites on November 29, 2026, Eastern time. Prices are in Canadian dollars. We did not verify a specific branch, local stock, or checkout price. The retailer links identify the products; they show current listings, not the old prices.</p><div class="guide-table" tabindex="0" role="region" aria-label="Archived online grocery prices"><table><thead><tr><th scope="col">Package and retailer item code</th>'+archiveRetailers.map(([name])=>'<th scope="col">'+e(name)+'</th>').join('')+'</tr></thead><tbody>'+archivedRows.map(([name,slug,sku,prices])=>'<tr><th scope="row">'+e(name)+'<br><code>'+e(sku)+'</code></th>'+prices.map((price,i)=>'<td>'+e(price)+'<br><a href="https://www.'+archiveRetailers[i][1]+'/en/'+slug+'/p/'+sku+'" aria-label="'+e(archiveRetailers[i][0]+' listing for '+name)+'">Retailer listing</a></td>').join('')+'</tr>').join('')+'</tbody></table></div></section>';
}

const pagesFor=g=>'/guides/'+g.slug;
export function buildGuides(base,output='public'){
 const entries=readGuides();
 fs.mkdirSync(path.join(output,'guides'),{recursive:true});
 const org={'@type':'Organization',name:trust.business.tradingName,url:base+'/'};
 const stylesheet='<link rel="stylesheet" href="/grocery-guides.css">';
 function write(path,title,description,body,image,schema){
  fs.writeFileSync(output+'/'+path,renderPage({base,path,title,description,body,image,schema}).replace('</head>',stylesheet+'</head>'));
  return path;
 }
 const commonImage=base+trust.seo.socialImage;
 const cards=entries.map(g=>({g,html:`<li><a href="${pagesFor(g)}">${e(g.title)}</a><p>${e(g.description)}</p></li>`}));
 const indexSchema={'@context':'https://schema.org','@type':'CollectionPage',name:'PricePine Grocery Guides',url:base+'/guides',publisher:org};
 const index=write('guides.html','Canadian Grocery Shopping Guides','Practical Canadian grocery guides on comparing unit prices, choosing package sizes, reading store deals and planning your basket.',
  '<section class="guides-heading"><p class="guide-kicker">THE PRICEPINE FIELD GUIDE</p><h1>Shop with the numbers in front of you.</h1><p>Compare a carton, a whole basket or a second store trip. These Canadian grocery guides show the math and explain which details to check before you buy.</p></section>'+
  groups.map((group,i)=>`<section><h2 id="group-${i}">${e(group)}</h2><ul class="guide-index-list" aria-labelledby="group-${i}">${cards.filter(x=>x.g.category===group).map(x=>x.html).join('')}</ul></section>`).join('')+archivedObservations(),commonImage,indexSchema);
 return [index,...entries.map(g=>{
  const related=[...entries.filter(x=>x.category===g.category&&x!==g),...entries.filter(x=>x.category!==g.category)].slice(0,3);
  const url=base+pagesFor(g);
  const schema={'@context':'https://schema.org','@type':'Article',headline:g.title,description:g.description,wordCount:g.words,inLanguage:'en-CA',image:[commonImage],author:org,publisher:org,mainEntityOfPage:url,url};
  const body=`<article class="grocery-guide"><p class="guide-kicker"><a href="/guides">Grocery guides</a> / ${e(g.category)}</p><h1>${e(g.title)}</h1><p class="guide-deck">${e(g.description)}</p><p class="guide-credit">PricePine Editorial · ${Math.ceil(g.words/220)} min read</p>${renderGuideContent(g.content)}<nav class="guide-further" aria-label="Related guides"><h2>Read next</h2><ul>${related.map(x=>`<li><a href="${pagesFor(x)}">${e(x.title)}</a></li>`).join('')}</ul><p><a href="/categories">Browse the grocery comparisons</a></p></nav></article>`;
  return write(path.posix.join('guides',g.slug+'.html'),g.title,g.description,body,commonImage,schema);
 })];
}
