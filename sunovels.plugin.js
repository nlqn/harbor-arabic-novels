const BASE="https://sunovels.com";

const text=e=>(e?.text()||"").trim(), attr=(e,n)=>e?.attr(n)||"", one=(e,s)=>e?.querySelector(s), all=(e,s)=>e?.querySelectorAll(s)||[];
function abs(s){if(!s)return undefined;if(/^https?:\/\//i.test(s))return s;if(s.startsWith("//"))return "https:"+s;return BASE+(s.startsWith("/")?s:"/"+s);}
async function raw(u,o){const r=await harbor.http(abs(u),{responseType:"text",...o});if(!r.ok)throw Error("HTTP "+r.status);return String(r.body||"");}
async function doc(u){return harbor.parseHtml(await raw(u));}
function unique(a){const s=new Set();return a.filter(x=>x?.id&&!s.has(x.id)&&s.add(x.id));}
function ch(h,t,i,n){return {id:abs(h),title:t,position:i,chapter:n||undefined,language:"ar",pages:0};}
function prose(d,s){const r=one(d,s);if(!r)throw Error("Chapter unavailable");const p=all(r,"p").map(text).filter(Boolean);if(!p.length)throw Error("No readable paragraphs");return p.join("\n\n");}
function cards(d,s,l,t){return unique(all(d,s).map(e=>{const a=l?one(e,l):e;const h=attr(a,"href")||attr(a,"data-kol-series-title-url");const title=text(t?one(e,t):a);const im=one(e,"img");return h&&title?{id:abs(h),title,cover:abs(attr(im,"data-src")||attr(im,"src"))}:null;}));}

const list=d=>cards(d,".list-item a",null,"h4");
const plugin={id:"harbor-sunovels-ar",name:"شمس الروايات",async popular(o){return list(await doc("/library?page="+Math.floor(o/24)));},async search(q,o){return o?[]:list(await doc("/search?title="+encodeURIComponent(q)));},async detail(id){let d=await doc(id);return {id,title:text(one(d,".main-head h3"))||text(one(d,".main-head h1")),cover:abs(attr(one(d,"figure.cover img"),"src")),description:text(one(d,"section.info-section div.description"))};},async chapters(id){let out=[],seen=new Set();for(let p=0;p<200;p++){let rows=all(await doc(id+"?activeTab=chapters&page="+p),"ul.chaptersList a[href]"),n=0;for(const a of rows){let h=attr(a,"href");if(!h||seen.has(h))continue;seen.add(h);n++;out.push(ch(h,attr(a,"title")||text(a),0,text(one(a,"strong.chapter-title")).match(/\d+(?:\.\d+)?/)?.[0]));}if(!n||rows.length<50)break;}return out.map((c,i)=>({...c,position:i}));},async content(id){return prose(await doc(id),".chapter-content");}};return plugin;