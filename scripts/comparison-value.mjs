import {escapeHtml,httpsUrl} from './trust-pages.mjs';
import {packageMeasure} from './render-observations.mjs';
const hour=3600000;
const money=new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'});
const date=new Intl.DateTimeFormat('en-CA',{dateStyle:'medium',timeZone:'America/Toronto'});
// Index only products with a genuine exact-package comparison. This is our
// editorial standards rule, not an AdSense policy threshold.
export function comparisonValue(variants,observations,helpers,now){
 for(const variant of variants){
  const sizes=new Map();
  for(const row of observations.get(variant.id)||[]){
   const time=Date.parse(row.observed_at),amount=helpers.cadAmount(row.price_cad);
   const m=packageMeasure(variant,row.package_size);
   if(row.variant_id!==variant.id||typeof row.retailer!=='string'||!row.retailer.trim()||
      row.currency!=='CAD'||row.check_status!=='verified'||typeof row.package_size!=='string'||!row.package_size.trim()||
      !httpsUrl(row.product_url)||!(amount>0)||!m||!(m.quantity>0)||
      !Number.isFinite(time)||time>now||now-time>14*24*hour) continue;
   const key=m.unit==='kg'?m.quantity*1000+'g':m.unit==='l'?m.quantity*1000+'ml':m.quantity+m.unit;
   const values=sizes.get(key)||new Map(), retailer=row.retailer.trim().toLowerCase();
   if(!values.has(retailer)||values.get(retailer).time<time)values.set(retailer,{row,time,amount});
   sizes.set(key,values);
  }
  for(const values of sizes.values()){
   const candidates=[...values.values()].sort((a,b)=>b.time-a.time);
   const latest=candidates[0].time;
   const rows=candidates.filter(x=>latest-x.time<=48*hour).sort((a,b)=>a.amount-b.amount);
   if(rows.length>=2)return rows;
  }
 }
 return [];
}
export function renderComparisonValue(records){
 if(!records.length)return '<p>No comparable set of recent exact-package retailer observations is available. Dated readings below, if present, are reference only.</p>';
 const first=records[0],last=records.at(-1),diff=last.amount-first.amount;
 const start=date.format(Math.min(...records.map(x=>x.time)));
 const end=date.format(Math.max(...records.map(x=>x.time)));
 return '<section aria-labelledby="price-spread"><h2 id="price-spread">What the recorded prices show</h2><p>'+
  escapeHtml(diff>0?`${money.format(diff)} between the lowest and highest listed prices for the same package at ${records.length} retailer websites.`:`All ${records.length} retailer websites listed the same price, ${money.format(first.amount)}, for the same package.`)+
  ' Observed '+escapeHtml(start===end?start:start+' to '+end)+' (ET). This is not a current quote; branch price and stock are not verified. See the dated retailer rows for conditions.</p></section>';
}
