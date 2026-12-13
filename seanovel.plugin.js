const BASE="https://seanovel.org";

const text=e=>(e?.text()||"").trim(), attr=(e,n)=>e?.attr(n)||"", one=(e,s)=>e?.querySelector(s), all=(e,s)=>e?.querySelectorAll(s)||[];
function abs(s){if(!s)return undefined;if(/^https?:\/\//i.test(s))return s;if(s.startsWith("//"))return "https:"+s;return BASE+(s.startsWith("/")?s:"/"+s);}
async function raw(u,o){const r=await harbor.http(abs(u),{responseType:"text",...o});if(!r.ok)throw Error("HTTP "+r.status);return String(r.body||"");}
async function doc(u){return harbor.parseHtml(await raw(u));}
function unique(a){const s=new Set();return a.filter(x=>x?.id&&!s.has(x.id)&&s.add(x.id));}
function ch(h,t,i,n){return {id:abs(h),title:t,position:i,chapter:n||undefined,language:"ar",pages:0};}
function prose(d,s){const r=one(d,s);if(!r)throw Error("Chapter unavailable");const p=all(r,"p").map(text).filter(Boolean);if(!p.length)throw Error("No readable paragraphs");return p.join("\n\n");}
function cards(d,s,l,t){return unique(all(d,s).map(e=>{const a=l?one(e,l):e;const h=attr(a,"href")||attr(a,"data-kol-series-title-url");const title=text(t?one(e,t):a);const im=one(e,"img");return h&&title?{id:abs(h),title,cover:abs(attr(im,"data-src")||attr(im,"src"))}:null;}));}

const json=async p=>JSON.parse(await raw(p)),cover=s=>BASE+"/api/novel/"+encodeURIComponent(s)+"/cover?type=webp",slug=id=>id.match(/\/novels\/([^/?#]+)/)[1],card=n=>({id:BASE+"/novels/"+n.slug,title:n.title_ar||n.title_original||n.slug,cover:cover(n.slug)});
const plugin={id:"harbor-seanovel-ar",name:"بحر الروايات",async popular(o){return (await json("/api/novels")).slice(o,o+48).map(card);},async search(q,o){return (await json("/api/novels")).filter(n=>[n.title_ar,n.title_original,n.slug].some(s=>String(s||"").toLowerCase().includes(q.toLowerCase()))).slice(o,o+48).map(card);},async detail(id){let n=await json("/api/novel/"+encodeURIComponent(slug(id)));return {id,title:n.title_ar||n.title_original,cover:cover(slug(id)),description:n.description,author:n.author};},async chapters(id){let s=slug(id),n=await json("/api/novel/"+encodeURIComponent(s));return (n.chapters||[]).slice().sort((a,b)=>Number(a.id)-Number(b.id)).map((c,i)=>ch("/novels/"+s+"/chapters/"+c.id,c.title,i,String(c.id)));},async content(id){return prose(await doc(id),"article.reader-content");}};return plugin;