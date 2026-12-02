// Football Arena MMD — external discoveries + curated archive
const FA_FUN_RSS="https://api.rss2json.com/v1/api.json?rss_url=";
const FA_FUN_QUERIES=[
 {cat:"funny",label:"لحظه‌های طنز فوتبال",q:"football funny moments"},
 {cat:"fails",label:"سوتی‌ها و اشتباهات",q:"football fails funny goalkeeper"},
 {cat:"memes",label:"میم‌ها و کری‌خوانی",q:"football memes funny"},
 {cat:"skills",label:"مهارت‌ها و حرکات دیدنی",q:"football skills amazing goals"}
];
let faExternalFunItems=[];
function faYoutubeId(link){try{const u=new URL(link);if(u.hostname.includes("youtu.be"))return u.pathname.slice(1);if(u.searchParams.get("v"))return u.searchParams.get("v");const m=u.pathname.match(/\/embed\/([\w-]+)/);return m?m[1]:null}catch(e){return null}}
function faOpenExternal(link,title){const id=faYoutubeId(link);if(id){modal(title||"Football Arena",'<div style="position:relative;padding-top:56.25%"><iframe src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0" title="Football video" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0;border-radius:13px"></iframe></div><p class="hint">ویدئو از YouTube پخش می‌شود؛ مالکیت محتوا متعلق به ناشر اصلی است.</p>')}else window.open(safeUrl(link),"_blank","noopener")}
async function loadExternalFun(force){
 const root=document.getElementById("externalFunFeed"),status=document.getElementById("externalFunStatus");if(!root)return;
 const key="fa_external_fun_v3";
 try{const c=JSON.parse(localStorage.getItem(key)||"{}");if(!force&&c.time&&Date.now()-c.time<900000&&Array.isArray(c.items)){faExternalFunItems=c.items;renderExternalFun();if(status)status.textContent=c.items.length+" مورد • آخرین به‌روزرسانی کمتر از ۱۵ دقیقه پیش";return}}catch(e){}
 if(status)status.textContent="در حال جست‌وجوی ویدئوهای تازه…";
 const groups=await Promise.all(FA_FUN_QUERIES.map(async f=>{try{const rss="https://www.youtube.com/feeds/videos.xml?search_query="+encodeURIComponent(f.q),r=await fetch(FA_FUN_RSS+encodeURIComponent(rss)),d=await r.json();return (d.items||[]).slice(0,7).map(x=>({cat:f.cat,label:f.label,title:x.title||f.label,link:x.link,thumbnail:x.thumbnail||x.enclosure?.link||"",date:x.pubDate||"",source:"YouTube"})).filter(x=>x.link)}catch(e){return []}}));
 const seen=new Set(),items=groups.flat().filter(x=>{if(seen.has(x.link))return false;seen.add(x.link);return true}).sort((a,b)=>new Date(b.date)-new Date(a.date));
 if(items.length){faExternalFunItems=items;try{localStorage.setItem(key,JSON.stringify({time:Date.now(),items}))}catch(e){}renderExternalFun();if(status)status.textContent=items.length+" ویدئوی پیشنهادی از YouTube • تازه‌سازی خودکار هر ۱۵ دقیقه"}
 else{root.innerHTML='<div class="empty clip-empty">منبع ویدئو فعلاً پاسخ نداد؛ بعداً دوباره تازه‌سازی کن.</div>';if(status)status.textContent="دریافت خودکار موقتاً ناموفق بود."}
}
function renderExternalFun(){
 const root=document.getElementById("externalFunFeed");if(!root)return;
 const rows=faExternalFunItems.filter(x=>clipCat==="all"||x.cat===clipCat);
 root.innerHTML=rows.map(x=>{const id=faYoutubeId(x.link);const player=id?'<div style="position:relative;padding-top:56.25%;background:#020712;border-radius:12px;overflow:hidden"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?rel=0" title="'+esc(x.title)+'" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe></div>':(x.thumbnail?'<img class="fun-thumb" loading="lazy" src="'+safeUrl(x.thumbnail)+'" alt="">':'');return '<article class="fun-card">'+player+'<h4>'+esc(x.title)+'</h4><p>'+esc(x.label)+' • '+esc(x.source)+'</p><div class="fun-mark"><img src="./logo.svg" alt=""> FOOTBALL ARENA • MMD</div></article>'}).join("")||'<div class="empty clip-empty">برای این دسته فعلاً محتوایی پیدا نشد.</div>';
}
function renderFunArchive(){
 const root=document.getElementById("funArchiveFeed");if(!root)return;
 const items=Array.isArray(window.FA_FUN_ARCHIVE)?window.FA_FUN_ARCHIVE:[];
 const rows=items.filter(x=>clipCat==="all"||x.cat===clipCat);
 root.innerHTML=rows.map(x=>'<article class="fun-card">'+(x.image?'<img class="fun-thumb" loading="lazy" src="'+safeUrl(x.image)+'" alt="">':'<div class="fun-archive-icon">⚽</div>')+'<h4>'+esc(x.title||"محتوای فوتبالی")+'</h4><p>'+esc(x.description||"منتخب اختصاصی Football Arena")+'</p><div class="fun-mark"><img src="./logo.svg" alt=""> آرشیو اختصاصی MMD</div></article>').join("")||'<div class="empty clip-empty">مطلبی در این دسته وجود ندارد.</div>';
}
const faOldLoadClips=window.loadClips;
window.loadClips=async function(){renderFunArchive();loadExternalFun(false);if(typeof faOldLoadClips==="function")return faOldLoadClips()};
const faOldRenderClips=window.renderClips;
window.renderClips=async function(){if(typeof faOldRenderClips==="function")await faOldRenderClips();document.querySelectorAll("#clipFeed .clip-card").forEach(card=>{if(!card.querySelector(".fun-mark")){const mark=document.createElement("div");mark.className="fun-mark";mark.innerHTML='<img src="./logo.svg" alt=""> FOOTBALL ARENA • MMD';card.querySelector(".clip-info")?.append(mark)}})};
document.querySelectorAll("#clipFilters .chip").forEach(b=>b.addEventListener("click",()=>{renderExternalFun();renderFunArchive()}));
document.getElementById("externalFunFeed")?.addEventListener("click",()=>{});
window.addEventListener("online",()=>{if(document.getElementById("fun")?.classList.contains("active"))loadExternalFun(true)});
