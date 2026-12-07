/* FOOTBALL ARENA — FAN ZONE: predictions, fan rivalry and points */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const fa=(n)=>Number(n||0).toLocaleString("fa-IR");
const safe=(v)=>typeof esc==="function"?esc(String(v??"")):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const toast=(m)=>{if(typeof window.faToast==="function")window.faToast(m);else if(typeof window.alert==="function")alert(m)};
let loading=false;
function fixtureTeams(f){
 const a=f?.competitions?.[0]?.competitors||f?.competitors||[];
 const h=a.find(x=>x.homeAway==="home")||a[0]||{},v=a.find(x=>x.homeAway==="away")||a[1]||{};
 return {home:h.team?.displayName||h.team?.name||h.displayName||h.name||"میزبان",away:v.team?.displayName||v.team?.name||v.displayName||v.name||"میهمان"};
}
function kickoffOf(f){const d=new Date(f?.date||"");return Number.isNaN(d.getTime())?null:d}
function matchKey(f){
 const t=fixtureTeams(f),d=kickoffOf(f);
 const id=f?.id||f?.uid||f?.eventId;
 const raw=id?String(id):[(d?d.toISOString():"unknown"),t.home,t.away].join("|");
 return "fa_"+raw.normalize("NFKC").replace(/[^\p{L}\p{N}_|.-]/gu,"_").slice(0,220);
}
function leagueOf(f){return f?._league||f?.competitions?.[0]?.name||"فوتبال"}
function isUpcoming(f){const d=kickoffOf(f);return !!d&&d.getTime()>Date.now()+15000}
function injectPredictionButtons(root){
 if(!root)return;
 const list=Array.isArray(fixtures)?fixtures:[];
 $$(".match",root).forEach((el,i)=>{
  if(el.querySelector(".fa-predict-btn"))return;
  const t=fixtureTeams(list[i]||{}),f=list[i];
  if(!f||!isUpcoming(f))return;
  const d=kickoffOf(f);
  const wrap=document.createElement("div");wrap.className="fa-predict-action";
  const b=document.createElement("button");b.type="button";b.className="fa-predict-btn";b.textContent="🎯 پیش‌بینی نتیجه";
  b.addEventListener("click",()=>openPrediction(f));
  const when=document.createElement("small");when.textContent="تا قبل از شروع بازی";
  wrap.append(b,when);el.insertAdjacentElement("afterend",wrap);
 });
}
function mount(){
 if(!$(".tabs")||!$(".wrap"))return;
 if(!$("#fan-zone")){
  $(".wrap").insertAdjacentHTML("beforeend",`
   <section id="fan-zone" class="page fa-fan-page">
    <div class="fa-fan-hero">
     <div><span class="fa-fan-kicker">FOOTBALL ARENA • FAN LEAGUE</span><h2>زمین رقابت هوادارها</h2><p>نتیجه را حدس بزن، امتیاز جمع کن و جایگاهت را بین هوادارها بالا ببر.</p></div>
     <div class="fa-fan-ball" aria-hidden="true">🏆</div>
    </div>
    <div class="fa-fan-rules"><b>قانون امتیازدهی</b><span>🎯 نتیجه دقیق: ۵ امتیاز</span><span>⚽ پیش‌بینی درستِ برد/مساوی: ۳ امتیاز</span><span>— نتیجه نادرست: صفر امتیاز</span><small>بدون پول، شرط یا خرید امتیاز؛ فقط رقابت دوستانه.</small></div>
    <div class="fa-fan-stats" id="faFanStats"><div><b>—</b><small>امتیاز من</small></div><div><b>—</b><small>پیش‌بینی‌ها</small></div><div><b>—</b><small>نتیجه دقیق</small></div></div>
    <div class="fa-fan-tabs"><button class="active" data-fan-tab="mine">پیش‌بینی‌های من</button><button data-fan-tab="users">جدول هواداران</button><button data-fan-tab="teams">رقابت تیم‌ها</button><button data-fan-tab="challenge">چالش هفتگی</button></div>
    <div id="faFanContent" class="fa-fan-content"><div class="empty">برای ورود به رقابت، وارد حساب شو.</div></div>
    <section id="faFanAdmin" class="fa-fan-admin hide"></section>
   </section>`);
  const nav=$(".tabs");
  if(!nav.querySelector('[data-page="fan-zone"]')){
   const b=document.createElement("button");b.className="tab";b.dataset.page="fan-zone";b.innerHTML="<span>🏆</span>رقابت";b.addEventListener("click",()=>go("fan-zone"));nav.appendChild(b);
  }
  const statrow=$("#profile .statrow");
  if(statrow&&!$("#faProfilePoints"))statrow.insertAdjacentHTML("afterend",'<div class="fa-profile-points" id="faProfilePoints"><b>🏆 <span>—</span> امتیاز هواداری</b><button type="button" onclick="go(\'fan-zone\')">ورود به رقابت ←</button></div>');
 }
 $$("#fan-zone [data-fan-tab]").forEach(b=>{if(b.dataset.bound)return;b.dataset.bound="1";b.addEventListener("click",()=>{ $$("#fan-zone [data-fan-tab]").forEach(x=>x.classList.toggle("active",x===b));loadFanTab(b.dataset.fanTab);});});
 const matchObserver=new MutationObserver(()=>{injectPredictionButtons($("#matchList"));injectPredictionButtons($("#homeMatches"))});
 ["#matchList","#homeMatches"].forEach(s=>{const el=$(s);if(el)matchObserver.observe(el,{childList:true,subtree:true})});
 const oldGo=go;window.go=function(id){oldGo(id);if(id==="fan-zone")loadFanZone()};
 if(typeof syncUser==="function"){
  const oldSync=syncUser;
  syncUser=async function(u){await oldSync(u);loadFanZone();};
 }
 injectPredictionButtons($("#matchList"));injectPredictionButtons($("#homeMatches"));
}
function loggedIn(){return typeof user!=="undefined"&&!!user&&typeof sb!=="undefined"&&!!sb}
function openPrediction(f){
 if(!loggedIn()){if(typeof openAuth==="function")openAuth();return}
 const t=fixtureTeams(f),d=kickoffOf(f);if(!d||d<=new Date()){toast("زمان پیش‌بینی این مسابقه تمام شده است.");return}
 const key=matchKey(f),league=leagueOf(f);
 modal("پیش‌بینی مسابقه",`
  <div class="fa-predict-modal">
   <div class="muted">${safe(league)} • ${safe(d.toLocaleString("fa-IR",{weekday:"long",month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"}))}</div>
   <div class="fa-predict-teams"><b>${safe(t.home)}</b><span>VS</span><b>${safe(t.away)}</b></div>
   <p class="hint">نتیجه‌ای که فکر می‌کنی ثبت کن. می‌توانی تا قبل از شروع مسابقه پیش‌بینی‌ات را تغییر بدهی.</p>
   <div class="fa-score-inputs"><label>${safe(t.home)}<input id="faPredHome" type="number" min="0" max="20" value="1" inputmode="numeric"></label><strong>:</strong><label>${safe(t.away)}<input id="faPredAway" type="number" min="0" max="20" value="0" inputmode="numeric"></label></div>
   <button class="btn" id="faSubmitPrediction" style="width:100%">ثبت پیش‌بینی</button><p class="status" id="faPredictionStatus"></p>
  </div>`);
 $("#faSubmitPrediction")?.addEventListener("click",async()=>{
  const btn=$("#faSubmitPrediction"),status=$("#faPredictionStatus");
  const ph=Number($("#faPredHome")?.value),pa=Number($("#faPredAway")?.value);
  if(!Number.isInteger(ph)||!Number.isInteger(pa)||ph<0||pa<0||ph>20||pa>20){status.textContent="گل‌ها باید عدد صحیح بین صفر تا بیست باشند.";return}
  btn.disabled=true;status.textContent="در حال ثبت…";
  const {error}=await sb.rpc("fa_submit_prediction",{p_match_key:key,p_home_team:t.home,p_away_team:t.away,p_league:league,p_kickoff:d.toISOString(),p_predicted_home:ph,p_predicted_away:pa});
  if(error){status.textContent=error.message||"ثبت پیش‌بینی ناموفق بود.";btn.disabled=false;return}
  status.textContent="پیش‌بینی ثبت شد! موفق باشی ⚽";loadFanZone();setTimeout(()=>{if(typeof closeModal==="function")closeModal()},700);
 });
}
function loadFanZone(){if(!$("#faFanContent"))return;if(!loggedIn()){$("#faFanContent").innerHTML='<div class="empty">برای ثبت پیش‌بینی و دیدن امتیازها، ابتدا از بخش پروفایل وارد حساب شو.</div>';$("#faFanStats").innerHTML='<div><b>—</b><small>امتیاز من</small></div><div><b>—</b><small>پیش‌بینی‌ها</small></div><div><b>—</b><small>نتیجه دقیق</small></div>';$("#faFanAdmin")?.classList.add("hide");return}loadFanTab($("#fan-zone [data-fan-tab].active")?.dataset.fanTab||"mine");}
async function loadFanTab(tab){
 if(!loggedIn())return;
 const root=$("#faFanContent");if(!root)return;
 root.innerHTML='<div class="empty">در حال دریافت اطلاعات رقابت…</div>';
 if(tab==="mine")await renderMine(root);
 if(tab==="users")await renderUsers(root);
 if(tab==="teams")await renderTeams(root);
 if(tab==="challenge")await renderChallenge(root);
 await renderAdmin();
}
async function renderMine(root){
 const r=await sb.from("fa_predictions").select("id,match_key,home_team,away_team,league,kickoff,predicted_home,predicted_away,actual_home,actual_away,is_final,points,created_at").eq("user_id",user.id).order("kickoff",{ascending:false}).limit(80);
 if(r.error){root.innerHTML='<div class="empty">دریافت پیش‌بینی‌ها ناموفق بود: '+safe(r.error.message)+'</div>';return}
 const rows=r.data||[],points=rows.reduce((n,x)=>n+(x.points||0),0),done=rows.filter(x=>x.is_final),exact=done.filter(x=>x.points===5).length;
 $("#faFanStats").innerHTML='<div><b>'+fa(points)+'</b><small>امتیاز من</small></div><div><b>'+fa(rows.length)+'</b><small>پیش‌بینی‌ها</small></div><div><b>'+fa(exact)+'</b><small>نتیجه دقیق</small></div>';
 const pp=$("#faProfilePoints span");if(pp)pp.textContent=fa(points);
 const badges=[];if(points>=100)badges.push("🏆 اسطوره پیش‌بینی");if(exact>=1)badges.push("🎯 چشم عقاب");if(rows.length>=5)badges.push("⚽ هوادار فعال");if(done.filter(x=>x.points>0).length>=3)badges.push("🔥 دست طلایی");
 root.innerHTML='<div class="fa-badge-row">'+(badges.length?badges.map(x=>'<span>'+x+'</span>').join(""):'<span class="muted">نشان‌ها با فعالیت و پیش‌بینی‌های درست باز می‌شوند.</span>')+'</div>'+
 (rows.length?rows.map(x=>'<article class="fa-prediction-row"><div><small>'+safe(x.league)+' • '+safe(new Date(x.kickoff).toLocaleDateString("fa-IR"))+'</small><b>'+safe(x.home_team)+' <i>vs</i> '+safe(x.away_team)+'</b><span>پیش‌بینی تو: '+fa(x.predicted_home)+' - '+fa(x.predicted_away)+(x.is_final?' • نتیجه: '+fa(x.actual_home)+' - '+fa(x.actual_away):' • در انتظار نتیجه')+'</span></div><strong class="'+(x.points>0?'earned':'')+'">'+(x.is_final?'+'+fa(x.points):'⏳')+'</strong></article>').join(""):'<div class="empty">هنوز پیش‌بینی ثبت نکردی. از صفحه مسابقات یک بازی آینده انتخاب کن.</div>');
}
async function renderUsers(root){
 const r=await sb.from("fa_user_leaderboard").select("user_id,display_name,username,favorite_team,total_points,total_predictions,exact_scores,scored_predictions").order("total_points",{ascending:false}).order("exact_scores",{ascending:false}).limit(50);
 if(r.error){root.innerHTML='<div class="empty">جدول کاربران دریافت نشد: '+safe(r.error.message)+'</div>';return}
 root.innerHTML='<div class="fa-leader-head"><b>🏅 برترین هواداران</b><small>بر اساس امتیاز مسابقات تمام‌شده</small></div>'+(r.data||[]).map((x,i)=>'<div class="fa-leader-row '+(x.user_id===user.id?'is-me':'')+'"><b class="fa-rank">'+fa(i+1)+'</b><span class="fa-leader-avatar">'+safe((x.display_name||"ه").slice(0,1))+'</span><span class="fa-leader-name"><b>'+safe(x.display_name)+'</b><small>'+safe(x.favorite_team||"تیم انتخاب نشده")+' • '+fa(x.total_predictions)+' پیش‌بینی</small></span><strong>'+fa(x.total_points)+' <small>امتیاز</small></strong></div>').join("")||'<div class="empty">هنوز جدول امتیازی شکل نگرفته است.</div>';
}
async function renderTeams(root){
 const r=await sb.from("fa_fan_leaderboard").select("favorite_team,total_points,fans,predictions").order("total_points",{ascending:false}).limit(30);
 if(r.error){root.innerHTML='<div class="empty">رقابت تیم‌ها دریافت نشد: '+safe(r.error.message)+'</div>';return}
 const rows=r.data||[],max=Math.max(1,...rows.map(x=>x.total_points||0));
 root.innerHTML='<div class="fa-leader-head"><b>⚔️ رقابت جامعه هواداری تیم‌ها</b><small>مجموع امتیاز کاربران با تیم محبوب مشترک</small></div>'+(rows.map((x,i)=>'<div class="fa-team-rival"><div><b>'+fa(i+1)+'. '+safe(x.favorite_team)+'</b><strong>'+fa(x.total_points)+' امتیاز</strong></div><div class="fa-team-bar"><i style="width:'+Math.max(3,Math.round((x.total_points/max)*100))+'%"></i></div><small>'+fa(x.fans)+' هوادار • '+fa(x.predictions)+' پیش‌بینی</small></div>').join("")||'<div class="empty">هنوز داده‌ای برای رقابت تیم‌ها ثبت نشده است. کاربران باید تیم محبوب خود را در پروفایل انتخاب کنند.</div>');
}
async function renderChallenge(root){
 const now=new Date(),start=new Date(now);const day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);start.setHours(0,0,0,0);
 const r=await sb.from("fa_predictions").select("id,points,is_final").eq("user_id",user.id).gte("created_at",start.toISOString()).lt("created_at",new Date(start.getTime()+7*86400000).toISOString());
 if(r.error){root.innerHTML='<div class="empty">چالش هفتگی دریافت نشد: '+safe(r.error.message)+'</div>';return}
 const count=(r.data||[]).length,progress=Math.min(100,count/3*100);
 root.innerHTML='<div class="fa-week-challenge"><span>⭐ CHALLENGE OF THE WEEK</span><h3>سه پیش‌بینی در این هفته</h3><p>سه مسابقه آینده را پیش‌بینی کن تا نشان «هوادار پیگیر» را باز کنی.</p><div class="fa-challenge-track"><i style="width:'+progress+'%"></i></div><b>'+fa(Math.min(count,3))+' از ۳ پیش‌بینی</b><div class="fa-badge-row">'+(count>=3?'<span>🌟 هوادار پیگیر — باز شد!</span>':'<span>🔒 نشان هوادار پیگیر هنوز قفل است</span>')+'</div></div>';
}
async function renderAdmin(){
 const box=$("#faFanAdmin");if(!box)return;
 if(user?.app_metadata?.role!=="admin"){box.classList.add("hide");return}
 box.classList.remove("hide");
 const r=await sb.from("fa_predictions").select("match_key,home_team,away_team,league,kickoff,is_final").lt("kickoff",new Date().toISOString()).eq("is_final",false).order("kickoff",{ascending:false}).limit(100);
 if(r.error){box.innerHTML='<b>🛡️ مدیریت نتایج</b><p class="hint">دریافت مسابقات نیازمند بررسی بود: '+safe(r.error.message)+'</p>';return}
 const unique=[...new Map((r.data||[]).map(x=>[x.match_key,x])).values()];
 box.innerHTML='<b>🛡️ پنل مدیر • ثبت نتیجه نهایی</b><p class="hint">فقط نتیجه واقعی مسابقه را پس از پایان ثبت کن؛ امتیاز تمام پیش‌بینی‌کنندگان به‌صورت خودکار محاسبه می‌شود.</p>'+(unique.map(x=>'<div class="fa-admin-match"><span>'+safe(x.home_team)+' – '+safe(x.away_team)+'</span><button type="button" data-finalize="'+safe(x.match_key)+'" data-home="'+safe(x.home_team)+'" data-away="'+safe(x.away_team)+'">ثبت نتیجه</button></div>').join("")||'<div class="muted">مسابقه پایان‌یافته‌ای در انتظار ثبت نتیجه نیست.</div>');
 box.querySelectorAll("[data-finalize]").forEach(b=>b.addEventListener("click",()=>finalizeMatch(b.dataset.finalize,b.dataset.home,b.dataset.away)));
}
function finalizeMatch(key,home,away){
 modal("ثبت نتیجه نهایی",'<p class="hint">'+safe(home)+' – '+safe(away)+'</p><div class="fa-score-inputs"><label>'+safe(home)+'<input id="faActualHome" type="number" min="0" max="30" value="0"></label><strong>:</strong><label>'+safe(away)+'<input id="faActualAway" type="number" min="0" max="30" value="0"></label></div><button class="btn" id="faFinalizeBtn" style="width:100%">ثبت و محاسبه امتیازها</button><p class="status" id="faFinalizeStatus"></p>');
 $("#faFinalizeBtn")?.addEventListener("click",async()=>{const h=Number($("#faActualHome").value),a=Number($("#faActualAway").value),status=$("#faFinalizeStatus");if(!Number.isInteger(h)||!Number.isInteger(a)||h<0||a<0||h>30||a>30){status.textContent="نتیجه معتبر نیست.";return}const btn=$("#faFinalizeBtn");btn.disabled=true;const {data,error}=await sb.rpc("fa_finalize_prediction_match",{p_match_key:key,p_actual_home:h,p_actual_away:a});if(error){status.textContent=error.message;btn.disabled=false;return}status.textContent="نتیجه ثبت شد؛ امتیاز "+data+" پیش‌بینی محاسبه شد.";loadFanZone();setTimeout(()=>closeModal(),900)});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
window.FAFan={open:openPrediction,refresh:loadFanZone};
})();