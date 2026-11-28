import React,{useMemo,useState} from 'react';
import {ArrowRight,Search,ShoppingBasket,MapPin,ChevronRight,Clock3} from 'lucide-react';
import type {Row,Item} from './lib/domain';
import {money} from './lib/domain';
import {homeCatalog,homeComparison,type ProductActivity} from './lib/homeCatalog';
import {productPath} from './lib/productSeo';
import ProductImage from './ProductImage';
import {WebsitePriceSummary} from './PriceSummary';

type Props={catalog:Record<string,Row[]>;busy:boolean;error:string;query:string;setQuery:(q:string)=>void;published:Set<string>;items:Item[];activity:ProductActivity;onOpen:(id:string)=>void;onSearch:(q:string)=>void;onGroup:(g:string)=>void;onRetailer:(r:string)=>void;onRoute:(r:string)=>void;onRetry:()=>void};
const aisles=['milk','eggs','bread','rice','yogurt','coffee','pasta','cheese'];
const date=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'short',day:'numeric',timeZone:'America/Toronto'});
const number=new Intl.NumberFormat('en-CA');
export default function Home({catalog,busy,error,query,setQuery,published,items,activity,onOpen,onSearch,onRetailer,onRoute,onRetry}:Props){
 const now=Date.now();
 const model=useMemo(()=>homeCatalog(catalog),[catalog]);
 const comparison=useMemo(()=>homeComparison(model.products,now),[model]);
 const [collection,setCollection]=useState('essentials');
 const [page,setPage]=useState(0);
 const essentials=aisles.flatMap(key=>{const p=model.featured.find(p=>p.group?.[0]===key&&!/soup|chips|nachos|sauce|sidekicks|vermicelli/i.test(p.name));return p?[p]:[]});
 const candidates=collection==='essentials'?[...essentials,...model.featured.filter(p=>!essentials.some(e=>e.id===p.id))]:collection==='multi'?model.featured.filter(p=>p.retailers>1):model.featured;
 const featured=candidates.slice(page*6,page*6+6);
 const categories=[...aisles.flatMap(key=>model.categories.filter(c=>c.key===key)),...model.categories.filter(c=>!aisles.includes(c.key))].slice(0,8);
 const history=model.products.filter(p=>activity[p.id]).sort((a,b)=>activity[b.id].lastViewed-activity[a.id].lastViewed).slice(0,4);
 const matches=query.trim().length>=2?model.products.filter(p=>(p.name+' '+p.brand_name).toLowerCase().includes(query.trim().toLowerCase())).slice(0,5):[];
 function link(p:Row){return published.has(p.id)?productPath(p.id):'/#product/'+p.id;}
 function open(e:React.MouseEvent,id:string){if(e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();onOpen(id);}}
 return <div className="price-index">
  <section className="index-intro wrap" aria-labelledby="index-heading">
   <div className="index-search-column">
    <p className="index-label">THE GROCERY PRICE CHECK</p>
    <h1 id="index-heading">Compare Canadian<br/>grocery prices.</h1>
    <p className="index-deck">The same product. The same package. See what retailers charged, and when we checked.</p>
    <form className="index-search" onSubmit={e=>{e.preventDefault();onSearch(query);}}>
     <Search size={21} aria-hidden="true"/><input aria-label="Search products, brands or barcodes" placeholder="Search a product, brand or barcode" maxLength={160} value={query} onChange={e=>setQuery(e.target.value)}/><button>Find prices <ArrowRight size={17}/></button>
    </form>
    {matches.length>0&&<ul className="index-matches" aria-label="Quick product matches">{matches.map(p=><li key={p.id}><a href={link(p)} onClick={e=>open(e,p.id)}>{p.name}<ChevronRight size={15}/></a></li>)}</ul>}
    <div className="index-popular"><span>Popular searches</span>{['Milk','Eggs','Coffee','Rice'].map(q=><button key={q} onClick={()=>onSearch(q)}>{q}<ArrowRight size={13}/></button>)}</div>
    <div className="index-counts"><span><strong>{busy&&!model.products.length?'—':number.format(model.products.length)}</strong> products</span><span><strong>{model.retailers.length||'—'}</strong> retailer websites</span><a href="/about">How prices are checked <ArrowRight size={14}/></a></div>
   </div>
   <aside className="index-check" aria-label="Example of an exact package comparison">
    <div className="index-check-top"><span className="index-label">ONE PACKAGE, SIDE BY SIDE</span><span>CAD</span></div>
    {comparison?<><div className="index-check-product"><ProductImage src={comparison.product.image_url||''} alt={comparison.product.name} fallbacks={comparison.product.image_fallbacks} loading="eager"/><div><span className="index-brand">{comparison.product.brand_name}</span><h2><a href={link(comparison.product)} onClick={e=>open(e,comparison.product.id)}>{comparison.product.name}</a></h2><p>{comparison.package}</p></div></div>
     <div className="index-price-labels"><span>Retailer</span><span>Observed</span><span>Online price</span></div>
     <ul className="index-observations">{comparison.offers.slice(0,3).map(o=><li key={o.row.retailer}><strong>{o.row.retailer}</strong><time dateTime={o.row.observed_at}>{date.format(new Date(o.row.observed_at))}{o.state!=='current'&&<small>Older observation</small>}</time><span>{money(o.amount)}</span></li>)}</ul>
     <a className="index-full-comparison" href={link(comparison.product)} onClick={e=>open(e,comparison.product.id)}>See package details & all prices <ArrowRight size={16}/></a>
    </>:<div className="index-check-empty"><ShoppingBasket size={27}/><h2>{busy?'Loading price observations…':'Find your everyday essentials.'}</h2><p>{busy?'We’re matching products and package sizes.':'Search a product to see its available retailer observations.'}</p><a href="/categories">Browse grocery categories <ArrowRight size={15}/></a></div>}
    <p className="index-scope">Dated online prices. Local prices and stock may differ. Dates use Eastern Time.</p>
   </aside>
  </section>
  <div className="index-retailers wrap"><span className="index-label">RETAILER COVERAGE</span><div>{model.retailers.map(r=><button key={r} onClick={()=>onRetailer(r)}>{r}<ArrowRight size={14}/></button>)}</div><small>Independent comparisons · No retailer affiliation</small></div>
  {error&&<div className="wrap"><div role="alert" className="notice">{error}<button onClick={onRetry}>Try again</button></div></div>}
  <section className="wrap index-section" aria-labelledby="index-aisles">
   <div className="index-section-head"><div><span className="index-label">01 / THE AISLES</span><h2 id="index-aisles">Start with what you need.</h2></div><a href="/categories">All categories <ArrowRight size={16}/></a></div>
   <div className="index-aisles">{categories.map((c,i)=><a href={'/categories/'+c.key} key={c.key}><span className="index-aisle-number">{String(i+1).padStart(2,'0')}</span><div><h3>{c.label}</h3><span>{number.format(c.count)} products</span></div><ArrowRight size={18}/></a>)}</div>
   {busy&&!categories.length&&<p role="status">Loading grocery categories…</p>}
  </section>
  <section className="index-catalog-surface"><div className="wrap index-section" aria-labelledby="index-featured">
   <div className="index-section-head"><div><span className="index-label">02 / FROM THE CATALOGUE</span><h2 id="index-featured">A closer look at the shelf.</h2><p>Exact packages with dated retailer observations.</p></div><button className="index-text-button" onClick={()=>onRoute('search')}>Browse all products <ArrowRight size={16}/></button></div>
   <div className="index-tabs" role="group" aria-label="Featured product collections">{[['essentials','Everyday essentials'],['multi','Multiple retailers'],['all','All observations']].map(([key,label])=><button key={key} aria-pressed={collection===key} onClick={()=>{setCollection(key);setPage(0);}}>{label}</button>)}</div>
   <div className="index-product-head" aria-hidden="true"><span>Product</span><span>Package</span><span>Retailer website price</span><span/></div>
   <div className="index-products">{featured.map(p=><article className="index-product-row" key={p.id}>
    <a className="index-product-name" href={link(p)} onClick={e=>open(e,p.id)}><div className="index-product-photo"><ProductImage src={p.image_url||''} alt={p.name} fallbacks={p.image_fallbacks}/></div><div><span className="index-brand">{p.brand_name||p.group?.[1]||'Grocery product'}</span><h3>{p.name}</h3><span className="index-coverage">{p.retailers>1?p.retailers+' retailers to compare':p.retailers===1?'One retailer observation':'Dated observations available'}</span></div></a>
    <p className="index-package">{p.variant?.name||'See package details'}</p>
    <div className="index-price"><WebsitePriceSummary records={p.rows} members={false} now={now}/></div>
    <a className="index-compare" aria-label={'Compare '+p.name} href={link(p)} onClick={e=>open(e,p.id)}><span>Compare</span><ArrowRight size={18}/></a>
   </article>)}</div>
   {!busy&&!featured.length&&<div className="index-empty"><p>No matching products in this collection yet.</p><button onClick={()=>{setCollection('all');setPage(0);}}>See all observations</button></div>}
   <div className="index-paging"><p>Compare the exact package and check the observation date before shopping.</p>{candidates.length>6&&<div><button className="secondary" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Previous</button><span>{page+1} / {Math.ceil(candidates.length/6)}</span><button className="secondary" disabled={(page+1)*6>=candidates.length} onClick={()=>setPage(p=>p+1)}>Next <ArrowRight size={14}/></button></div>}</div>
  </div></section>
  <section className="wrap index-tools" aria-label="Plan your shop"><article><ShoppingBasket size={22}/><div><span className="index-label">YOUR SHOPPING LIST</span><h2>{items.length?items.length+' item'+(items.length===1?'':'s')+' on your list.':'Keep the next shop in one place.'}</h2><p>Add products as you compare. A guest list stays on this device.</p></div><button className="secondary" onClick={()=>onRoute('basket')}>{items.length?'Open my list':'Make a list'}<ArrowRight size={16}/></button></article><article><MapPin size={22}/><div><span className="index-label">FIND A STORE</span><h2>Plan the trip, too.</h2><p>Find Toronto-area grocery branches by postal code.</p></div><button className="secondary" onClick={()=>onRoute('stores')}>Find stores<ArrowRight size={16}/></button></article></section>
  {history.length>0&&<section className="wrap index-history" aria-labelledby="index-history-heading"><div className="index-section-head"><div><span className="index-label">YOUR RECENTLY VIEWED</span><h2 id="index-history-heading">Back to your shortlist.</h2><p>Products opened on this device.</p></div><a href="/#storage">Manage history</a></div><div>{history.map(p=><a href={link(p)} key={p.id} onClick={e=>open(e,p.id)}><Clock3 size={16}/>{p.name}<ArrowRight size={15}/></a>)}</div></section>}
  <section className="wrap index-notes"><div><span className="index-label">A NOTE ON THE NUMBERS</span><h2>Good comparisons start<br/>with the same package.</h2><p>PricePine records retailer website observations. We show the package and date so you can judge the comparison.</p><a href="/about">Read our price-checking approach <ArrowRight size={16}/></a></div><div className="index-faq"><details><summary>Are these prices from my nearest store?</summary><p>These are dated online prices. Branch prices and stock may differ. Confirm the final price with the retailer.</p></details><details><summary>Why does a product have only one retailer?</summary><p>Listings are compared only when their product and package match. A single observation is shown without naming a cheapest retailer.</p></details><details><summary>Do I need an account for a shopping list?</summary><p>No. Your guest list stays on this device. Sign in to keep supported private account lists.</p></details></div></section>
 </div>;
}
