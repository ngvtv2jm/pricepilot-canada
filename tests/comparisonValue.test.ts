import test from 'node:test';
import assert from 'node:assert/strict';
// @ts-ignore Production static generator is a native ES module.
import {comparisonValue,renderComparisonValue} from '../scripts/comparison-value.mjs';
import {cadAmount} from '../src/lib/catalogPrices.ts';
const now=Date.parse('2026-12-08T14:00Z');
const variant={id:'variant',name:'1 L'};
const row=(retailer:string,price_cad:number,extra:Record<string,unknown>={})=>({
 retailer,price_cad,variant_id:variant.id,package_size:'1 L',currency:'CAD',
 check_status:'verified',observed_at:'2026-12-06T15:00:00Z',product_url:'https://example.com/milk',...extra
});
function evaluate(rows:object[]){return comparisonValue([variant],new Map([[variant.id,rows]]),{cadAmount},now);}
test('compare exact standardized packages from different retailer websites',()=>{
 const out=evaluate([row('No Frills',4),row('Loblaws',4.5,{package_size:'1000 ml'})]);
 assert.equal(out.length,2);assert.match(renderComparisonValue(out),/\$0\.50 between/);
});
test('browse-only if records are missing, mismatched, stale, single-retailer, or unconfirmed',()=>{
 const first=row('No Frills',4);
 for(const candidate of [
  row('Loblaws',2,{package_size:'2 L'}),
  row('Loblaws',2,{package_size:''}),
  row('Loblaws',2,{observed_at:'2026-11-20T12:00:00Z'}),
  row('Loblaws',2,{observed_at:'2026-12-03T12:00:00Z'}),
  row('Loblaws',2,{check_status:'source_unavailable'}),
  row(' no frills ',2),
  row('Loblaws',2,{variant_id:'other'})
 ])assert.deepEqual(evaluate([first,candidate]),[]);
 assert.deepEqual(evaluate([]),[]);
});
