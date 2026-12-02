// Football Arena — lively, playful interface layer (no external dependency)
(function(){
 "use strict";
 const $=(s,r=document)=>r.querySelector(s);
 const daily=[
  {q:"در ضربه پنالتی، فاصله نقطه پنالتی تا خط دروازه چند متر است؟",a:["۹ متر","۱۱ متر","۱۲ متر"],correct:1,why:"نقطه پنالتی ۱۱ متر از خط دروازه فاصله دارد.",icon:"🎯"},
  {q:"کدام بازیکن اجازه دارد داخل محوطه جریمه توپ را با دست لمس کند؟",a:["مدافع","دروازه‌بان","هافبک"],correct:1,why:"دروازه‌بان در محوطه جریمه تیم خودش اجازه استفاده از دست را دارد.",icon:"🧤"},
  {q:"هر نیمه فوتبال چند دقیقه است؟",a:["۳۰ دقیقه","۴۰ دقیقه","۴۵ دقیقه"],correct:2,why:"هر مسابقه معمولی دو نیمه ۴۵ دقیقه‌ای دارد.",icon:"⏱️"},
  {q:"کارت قرمز در فوتبال چه معنایی دارد؟",a:["اخطار","تعویض","اخراج"],correct:2,why:"کارت قرمز یعنی بازیکن از زمین مسابقه اخراج می‌شود.",icon:"🟥"},
  {q:"اگر توپ از خط دروازه و آخرین لمس از مهاجم باشد، معمولاً چه ضربه‌ای اعلام می‌شود؟",a:["ضربه دروازه","کرنر","پنالتی"],correct:0,why:"اگر مهاجم آخرین بازیکنی باشد که توپ را لمس کرده، ضربه دروازه اعلام می‌شود.",icon:"⚽"}
 ];
 const moments=["یک پاس خوب، نصف گل است!","توپ را نگه ندار؛ بازی را زنده نگه دار.","قهرمان‌ها بعد از اشتباه دوباره بلند می‌شوند.","فوتبال فقط دریبل نیست؛ دیدن فضای خالی هم هنر است.","بهترین گل، گلی است که با کار تیمی ساخته شود."];
 let toastTimer=null;
 function dayIndex(){const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000)}
 function storedScore(){try{return Number(localStorage.getItem("fa_daily_points")||0)}catch(_){return 0}}
 function completedToday(){try{return localStorage.getItem("fa_daily_done")===String(dayIndex())}catch(_){return false}}
 function saveDone(){try{localStorage.setItem("fa_daily_done",String(dayIndex()));localStorage.setItem("fa_daily_points",String(storedScore()+10))}catch(_){}}
 function toast(message){let el=$("#faToast");if(!el){el=document.createElement("div");el.id="faToast";el.className="fa-toast";document.body.appendChild(el)}el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),2400)}
 function confetti(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const colors=["#54c7ff","#f4ce70","#55e0a7","#b28bff","#ff789b"];for(let i=0;i<34;i++){const p=document.createElement("i");p.className="fa-confetti";p.style.left=Math.random()*100+"vw";p.style.background=colors[i%colors.length];p.style.setProperty("--drift",(Math.random()*180-90)+"px");p.style.animationDelay=(Math.random()*.35)+"s";document.body.appendChild(p);setTimeout(()=>p.remove(),2300)}}
 function mount(){
  const hero=$(".hero"),quick=$(".quick");if(hero&&!hero.querySelector(".fa-stadium-lights")){const lights=document.createElement("div");lights.className="fa-stadium-lights";lights.setAttribute("aria-hidden","true");const lines=document.createElement("div");lines.className="fa-stadium-lines";lines.setAttribute("aria-hidden","true");hero.prepend(lights,lines);hero.classList.add("fa-shine")}
  if(hero&&!$("#faLiveStrip")){const strip=document.createElement("div");strip.id="faLiveStrip";strip.className="fa-live-strip";strip.innerHTML='<span class="fa-dot"></span><span class="fa-strip-label">نبض هواداری</span><div class="fa-strip-track"><span class="fa-strip-text">⚽ فوتبال یعنی هیجان • 🏆 هر روز یک چالش تازه • 💙 اینجا خانه هوادارهاست • 🎮 رکوردت را بهتر کن • '+moments.join(" • ")+'</span></div>';hero.insertAdjacentElement("afterend",strip)}
  if(quick&&!$("#faDailyChallenge")){const box=document.createElement("section");box.id="faDailyChallenge";box.className="fa-daily";const item=daily[dayIndex()%daily.length];box.innerHTML='<div class="fa-daily-copy"><div class="fa-daily-kicker">★ چالش روزانه فوتبال آرنا</div><h3>امروز چند امتیاز می‌گیری؟</h3><p>هر روز یک سؤال تازه؛ جواب درست بده و امتیاز جمع کن. چالش امروز فقط یک بار قابل ثبت است.</p></div><div class="fa-daily-action"><div class="fa-daily-icon">'+item.icon+'</div><button class="fa-daily-button" id="faDailyStart">'+(completedToday()?"چالش انجام شد ✓":"شروع چالش روزانه")+'</button><span class="fa-daily-score">امتیازهای تو: '+storedScore()+'</span></div>';quick.insertAdjacentElement("afterend",box);$("#faDailyStart").addEventListener("click",openDaily)}
  if(!$("#faMoment")){const el=document.createElement("div");el.id="faMoment";el.className="fa-moment";const n=dayIndex()%moments.length;el.innerHTML='<span class="fa-moment-icon">💡</span><span><b>نکته هواداری امروز</b><small>'+moments[n]+'</small></span>';const home=$("#home");if(home)home.prepend(el)}
  if(!$("#faToast")){const el=document.createElement("div");el.id="faToast";el.className="fa-toast";document.body.appendChild(el)}
  document.querySelectorAll(".page").forEach(p=>{if(p.classList.contains("active"))p.classList.add("fa-page-enter")});
 }
 function openDaily(){
  if(completedToday()){toast("چالش امروز را قبلاً انجام دادی؛ فردا برگرد!");return}
  const item=daily[dayIndex()%daily.length];
  const body='<div class="game-modal-hero"><div style="font-size:38px">'+item.icon+'</div><p>یک پاسخ درست = ۱۰ امتیاز</p><h3>'+item.q+'</h3></div><div class="quiz-options">'+item.a.map((a,i)=>'<button class="fa-answer" data-answer="'+i+'">'+a+'<span>›</span></button>').join("")+'</div><p class="hint" id="faDailyFeedback"></p>';
  if(typeof window.modal==="function")window.modal("★ چالش روزانه",body);
  $("#modalBody")?.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{
   const correct=Number(b.dataset.answer)===item.correct;
   $("#modalBody").querySelectorAll("[data-answer]").forEach(x=>{x.disabled=true;if(Number(x.dataset.answer)===item.correct)x.classList.add("correct");else if(x===b)x.classList.add("wrong")});
   if(correct){saveDone();confetti();$("#faDailyFeedback").textContent="آفرین! "+item.why+" ۱۰ امتیاز گرفتی."}
   else{$("#faDailyFeedback").textContent="این بار نه! "+item.why+" فردا دوباره امتحان کن."}
   const start=$("#faDailyStart");if(start)start.textContent=correct?"چالش انجام شد ✓":"پاسخ ثبت شد";
   const score=$("#faDailyChallenge .fa-daily-score");if(score)score.textContent="امتیازهای تو: "+storedScore();
   const feedback=$("#faDailyFeedback");if(feedback){const next=document.createElement("button");next.className="btn alt";next.style.width="100%";next.style.marginTop="10px";next.textContent="فهمیدم";next.onclick=()=>window.closeModal?.();feedback.insertAdjacentElement("afterend",next)}
  }));
 }
 function addRipple(e){const target=e.target.closest("button");if(!target||target.disabled||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const rect=target.getBoundingClientRect(),r=document.createElement("span");r.className="fa-ripple";const size=Math.max(rect.width,rect.height);r.style.width=r.style.height=size+"px";r.style.left=(e.clientX-rect.left-size/2)+"px";r.style.top=(e.clientY-rect.top-size/2)+"px";target.appendChild(r);setTimeout(()=>r.remove(),650)}
 document.addEventListener("click",addRipple,{passive:true});
 document.addEventListener("click",e=>{const tab=e.target.closest(".tab");if(tab){document.querySelectorAll(".page").forEach(p=>p.classList.remove("fa-page-enter"));requestAnimationFrame(()=>$("#"+CSS.escape(tab.dataset.page))?.classList.add("fa-page-enter"))}});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")window.closeModal?.()});
 window.addEventListener("online",()=>toast("اتصال اینترنت برگشت؛ می‌تونی ادامه بدی."));
 window.addEventListener("offline",()=>toast("اینترنت قطع شد؛ بعضی بخش‌ها موقتاً کار نمی‌کنند."));
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
 // Secure clip moderation: only trusted app_metadata.role=admin accounts see controls.
 function faIsAdmin(){return typeof user!=="undefined"&&!!user&&user.app_metadata?.role==="admin"}
 async function faLoadAdminClips(){
  const feed=$("#clipFeed");if(!feed)return;
  let panel=$("#faAdminPanel");
  if(!faIsAdmin()){panel?.remove();return}
  if(!panel){panel=document.createElement("section");panel.id="faAdminPanel";panel.className="fa-admin-panel";feed.insertAdjacentElement("beforebegin",panel)}
  panel.innerHTML='<div class="fa-admin-head"><span><b>🛡️ پنل مدیریت کلیپ‌ها</b><small>ارسال‌های منتظر بررسی</small></span><button class="chip" id="faAdminRefresh">⟳ تازه‌سازی</button></div><div class="fa-admin-list"><div class="empty">در حال دریافت ارسال‌ها…</div></div>';
  $("#faAdminRefresh",panel)?.addEventListener("click",faLoadAdminClips);
  if(!sb){$(".fa-admin-list",panel).innerHTML='<div class="empty">اتصال پایگاه داده آماده نیست.</div>';return}
  const r=await sb.from("fa_clips").select("id,user_id,title,description,category,created_at").eq("status","pending").order("created_at",{ascending:false}).limit(40);
  if(r.error){$(".fa-admin-list",panel).innerHTML='<div class="empty">دریافت ارسال‌ها ناموفق بود: '+esc(r.error.message)+'</div>';return}
  const rows=r.data||[];
  $(".fa-admin-list",panel).innerHTML=rows.length?rows.map(x=>'<article class="fa-admin-item"><div><b>'+esc(x.title)+'</b><p>'+esc(x.description||"بدون توضیح")+'</p><small>'+esc(x.category)+' • '+faDate(new Date(x.created_at),{month:"short",day:"numeric"})+' • '+esc(x.user_id.slice(0,8))+'</small></div><div class="fa-admin-actions"><button class="fa-admin-approve" data-approve="'+esc(x.id)+'">✓ انتشار</button><button class="fa-admin-reject" data-reject="'+esc(x.id)+'">رد</button></div></article>').join(""):'<div class="empty">🎉 هیچ کلیپی در صف بررسی نیست.</div>';
  panel.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>faSetClipStatus(b.dataset.approve,"approved")));
  panel.querySelectorAll("[data-reject]").forEach(b=>b.addEventListener("click",()=>faSetClipStatus(b.dataset.reject,"rejected")));
 }
 async function faSetClipStatus(id,status){
  if(!faIsAdmin()||!sb){toast("دسترسی مدیر تأیید نشد.");return}
  const r=await sb.from("fa_clips").update({status}).eq("id",id).select("id").maybeSingle();
  if(r.error){toast("ثبت تغییر ناموفق بود: "+r.error.message);return}
  if(!r.data){toast("مجوز تغییر این کلیپ وجود ندارد.");return}
  toast(status==="approved"?"کلیپ منتشر شد ⚽":"کلیپ رد شد.");
  const oldLoad=window.faBaseLoadClips;
  if(typeof oldLoad==="function")await oldLoad();
  await faLoadAdminClips();
 }
 const faPreviousLoadClips=window.loadClips;
 window.faBaseLoadClips=faPreviousLoadClips;
 if(typeof faPreviousLoadClips==="function")window.loadClips=async function(){await faPreviousLoadClips();await faLoadAdminClips()};
 window.renderAdminClipPanel=faLoadAdminClips;
 window.addEventListener("focus",()=>{if($("#fun")?.classList.contains("active"))faLoadAdminClips()});

})();