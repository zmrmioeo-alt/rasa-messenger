/* FOOTBALL ARENA — motion, micro-interactions and preferences */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const reduce=()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const safeGet=(k,d)=>{try{return localStorage.getItem(k)??d}catch(_){return d}};
const safeSet=(k,v)=>{try{localStorage.setItem(k,v)}catch(_){}};
function addAtmosphere(){
 if(!$("#faAmbient")){const a=document.createElement("div");a.id="faAmbient";a.setAttribute("aria-hidden","true");a.innerHTML='<i class="fa-orb" style="top:8%;left:-8%"></i><i class="fa-orb" style="top:48%;right:-8%"></i><i class="fa-orb" style="bottom:-10%;left:35%"></i>';document.body.prepend(a)}
 if(!$("#faScrollProgress")){const p=document.createElement("div");p.id="faScrollProgress";document.body.append(p)}
 if(!$("#faSpotlight")){const p=document.createElement("div");p.id="faSpotlight";document.body.append(p)}
 document.body.classList.add("fa-ready");
}
function scrollProgress(){const h=document.documentElement;const max=h.scrollHeight-h.clientHeight;$("#faScrollProgress").style.width=(max>0?Math.min(100,h.scrollTop/max*100):0)+"%"}
function pointerGlow(e){const el=$("#faSpotlight");if(el){el.style.left=e.clientX+"px";el.style.top=e.clientY+"px"}}
function setupReveal(){
 if(reduce())return;
 const targets=$$(".panel,.q,.game-card,.media-news-card,.clip-card,.fa-daily,.fa-moment");
 if(!("IntersectionObserver"in window)){targets.forEach(x=>x.classList.add("fa-visible"));return}
 const io=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("fa-visible");io.unobserve(entry.target)}}),{threshold:.08,rootMargin:"0px 0px -35px 0px"});
 targets.forEach(el=>{if(!el.classList.contains("fa-reveal")){el.classList.add("fa-reveal");io.observe(el)}});
}
function stagger(root=document){$$(".media-news-grid,.fun-grid,.clip-grid,.game-grid,.roomlist",root).forEach(el=>el.classList.add("fa-card-stagger"))}
function settings(){
 const current=safeGet("fa_theme","stadium");
 const motion=safeGet("fa_motion","on")==="on";
 const themes=[["stadium","استادیوم سبز","سبز چمنی"],["night","شب مسابقه","آبی شبانه"],["classic","کلاسیک","طلایی و مشکی"]];
 const body='<p class="muted">ظاهر و حرکت‌های Football Arena را تنظیم کن.</p><div class="fa-settings-row"><span>انیمیشن‌های محیط</span><button class="fa-toggle" id="faMotionToggle" aria-pressed="'+motion+'"><i></i></button></div><div class="fa-settings-row"><span>تم سایت</span><span class="muted">انتخاب کن</span></div><div id="faThemeChoices" style="display:grid;grid-template-columns:1fr;gap:8px;margin-top:10px">'+themes.map(t=>'<button class="fa-theme-choice '+(current===t[0]?"active":"")+'" data-theme="'+t[0]+'"><b>'+t[1]+'</b><small style="display:block;color:#9eaf9d;margin-top:4px">'+t[2]+'</small></button>').join("")+'</div><p class="hint">تنظیمات فقط روی همین دستگاه ذخیره می‌شوند.</p>';
 if(typeof window.modal==="function")window.modal("تنظیمات Football Arena",body);
 const toggle=$("#faMotionToggle");toggle?.addEventListener("click",()=>{const on=toggle.getAttribute("aria-pressed")!=="true";toggle.setAttribute("aria-pressed",String(on));safeSet("fa_motion",on?"on":"off");document.documentElement.classList.toggle("fa-motion-off",!on);});
 $$("#faThemeChoices [data-theme]").forEach(b=>b.addEventListener("click",()=>{safeSet("fa_theme",b.dataset.theme);applyTheme(b.dataset.theme);$$("#faThemeChoices [data-theme]").forEach(x=>x.classList.toggle("active",x===b))}));
}
function applyTheme(name){
 const root=document.documentElement;
 const palettes={stadium:["#b7f36b","#e5c27a","#070b0b","#101817"],night:["#69c8ff","#c6a5ff","#07101b","#101c2a"],classic:["#e5c27a","#f2e4bb","#100e0a","#211b12"]};
 const p=palettes[name]||palettes.stadium;
 root.style.setProperty("--fa-accent",p[0]);root.style.setProperty("--fa-accent-2",p[1]);root.style.setProperty("--bg",p[2]);root.style.setProperty("--p",p[3]);
 if(name==="night"){root.style.setProperty("--blue",p[0]);root.style.setProperty("--green",p[0]);root.style.setProperty("--cyan",p[1]);document.body.style.background="radial-gradient(ellipse at 12% 0%,#174b8c55,transparent 32%),#07101b"}
 else if(name==="classic"){root.style.setProperty("--blue",p[0]);root.style.setProperty("--green",p[0]);root.style.setProperty("--cyan",p[1]);document.body.style.background="radial-gradient(ellipse at 12% 0%,#74551f35,transparent 32%),#100e0a"}
 else{root.style.setProperty("--blue",p[0]);root.style.setProperty("--green",p[0]);root.style.setProperty("--cyan",p[1]);document.body.style.background=""}
}
function hookNewsSearch(){
 const input=$("#newsSearch");if(!input||input.dataset.enhanced)return;input.dataset.enhanced="1";
 input.addEventListener("input",()=>{const q=input.value.trim().toLocaleLowerCase();const cards=$$("#newsList a");let shown=0;cards.forEach(card=>{const yes=card.textContent.toLocaleLowerCase().includes(q);card.style.display=yes?"":"none";if(yes)shown++});let empty=$("#faNewsNoResults");if(!shown&&cards.length){if(!empty){empty=document.createElement("div");empty.id="faNewsNoResults";empty.className="empty";empty.textContent="خبری با این عبارت پیدا نشد.";$("#newsList").append(empty)}empty.hidden=false}else if(empty)empty.hidden=true});
}
function observeDynamic(){
 const mo=new MutationObserver(records=>{let changed=false;records.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches?.(".panel,.q,.game-card,.media-news-card,.clip-card,.fa-daily,.fa-moment")){n.classList.add("fa-reveal");requestAnimationFrame(()=>n.classList.add("fa-visible"))}n.querySelectorAll?.(".panel,.q,.game-card,.media-news-card,.clip-card").forEach(x=>{x.classList.add("fa-reveal","fa-visible")});changed=true}}));if(changed)stagger()});
 mo.observe(document.body,{childList:true,subtree:true});
}
function init(){
 addAtmosphere();applyTheme(safeGet("fa_theme","stadium"));document.documentElement.classList.toggle("fa-motion-off",safeGet("fa_motion","on")==="off");
 scrollProgress();setupReveal();stagger();hookNewsSearch();observeDynamic();
 window.addEventListener("scroll",scrollProgress,{passive:true});
 if(matchMedia("(pointer:fine)").matches&&!reduce())window.addEventListener("pointermove",pointerGlow,{passive:true});
 document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b||reduce())return;const r=document.createElement("span");r.className="fa-click-flash";const rect=b.getBoundingClientRect();r.style.left=(e.clientX-rect.left)+"px";r.style.top=(e.clientY-rect.top)+"px";b.append(r);setTimeout(()=>r.remove(),650)});
 document.addEventListener("click",e=>{if(e.target.closest("#newsFilters .chip"))setTimeout(hookNewsSearch,0);if(e.target.closest(".tab"))setTimeout(()=>{setupReveal();stagger();hookNewsSearch()},80)});
}
window.openArenaSettings=settings;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();