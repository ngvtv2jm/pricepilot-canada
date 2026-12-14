import fs from 'node:fs';
import {escapeHtml,renderPage} from './trust-pages.mjs';
const money=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
const observations=[
 {name:'No Frills',host:'www.nofrills.ca',bread:300},
 {name:'Real Canadian Superstore',host:'www.realcanadiansuperstore.ca',bread:399},
 {name:'Loblaws',host:'www.loblaws.ca',bread:429},
];
const eggs=393;
export function buildBasketReport(base){
 const path='bread-and-eggs-price-check.html';
 const title='What a loaf of bread and a dozen eggs cost across three retailer websites';
 const description='A dated PricePine grocery basket check compares the same 675 g whole-wheat loaf and 12 large eggs across No Frills, Loblaws and Real Canadian Superstore.';
 const body=`<h1>${escapeHtml(title)}</h1><p>PricePine Canada · Historical comparison · Observations from <time datetime="2026-11-29">November 29, 2026 (ET)</time></p>
 <p>The two-item basket ranged from C$6.93 to C$8.22. All of the C$1.29 spread came from the bread. The eggs were C$3.93 on all three websites in this snapshot.</p>
 <div style="overflow-x:auto" tabindex="0"><table><caption>Same 675 g Dempster’s 100% Whole Wheat loaf and 12-count No Name Large Size Eggs, in CAD</caption><thead><tr><th scope="col">Retailer website</th><th scope="col">Bread</th><th scope="col">Eggs</th><th scope="col">Total</th></tr></thead><tbody>${observations.map(r=>`<tr><th scope="row"><a href="https://${r.host}/en/100-whole-wheat-bread/p/20147355_EA">${r.name} bread listing</a></th><td>${money.format(r.bread/100)}</td><td>${money.format(eggs/100)}</td><td>${money.format((r.bread+eggs)/100)}</td></tr>`).join('')}</tbody></table></div>
 <section><h2>What the result means for a shopping trip</h2><p>Buying the bread and eggs from the lower-priced website saved C$1.29 against the highest total in this snapshot. An extra trip that costs more than C$1.29 would wipe out the saving on these two items. A different pack size, promotion or store could change the answer.</p><p>The C$3.00 loaf worked out to about C$0.44 per 100 g, versus C$0.64 per 100 g for the C$4.29 loaf. Comparing equal weights first helps avoid mistaking a smaller loaf for a better deal.</p></section>
 <section><h2>How we compared</h2><p>We used dated online price observations for the same retailer product number and package size. These three websites are different banners under the same parent company, not a sample of all Canadian grocers. Branches, stock and local checkout totals were not verified. The linked retailer pages can change after the observation date.</p><p><a href="/categories/bread#matching-packages">Bread comparison and dated readings</a> · <a href="/categories/eggs#dozen-eggs">Egg comparison and retailer sources</a> · <a href="/about">How PricePine works</a></p></section>`;
 fs.writeFileSync('public/'+path,renderPage({base,path,title,description,body}));
 return path;
}
