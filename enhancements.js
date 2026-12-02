// Football Arena MMD — games, rich media and enhanced profiles
const FA_MEDIA_PROXY="https://api.rss2json.com/v1/api.json?rss_url=";
const FA_VIDEO_SEARCHES=[
 {q:"football highlights goals skills",label:"گل‌ها و مهارت‌ها"},
 {q:"football funny moments fails",label:"لحظه‌های طنز و سوتی"},
 {q:"football news latest",label:"اخبار تصویری فوتبال"}
];
let faMediaVideos=[];
function faExtractImage(x){if(x.image)return x.image;const html=x.content||x.description||"";const m=html.match(/<img[^>]+src=["']([^"']+)/i);return m?m[1]:""}
function faMediaCard(x){const img=faExtractImage(x);return '<a class="media-news-card" href="'+safeUrl(x.link)+'" target="_blank" rel="noopener">'+(img?'<img class="media-news-image" loading="lazy" src="'+safeUrl(img)+'" alt="">':'<div class="media-news-fallback">'+(x.emoji||"⚽")+'</div>')+'<div class="media-news-copy"><b>'+esc(x.title)+'</b><small>'+esc(x.label||"فوتبال")+' • '+(x.date?faDate(new Date(x.date),{month:"short",day:"numeric"}):"")+'</small><span>مشاهده خبر ↗</span></div></a>'}
window.renderNews=function(){
 const a=newsCat==="all"?newsItems:newsItems.filter(x=>x.cat===newsCat),list=document.getElementById("newsList"),home=document.getElementById("homeNews");
 if(list)list.innerHTML=a.length?'<div class="media-news-grid">'+a.map(faMediaCard).join("")+'</div>':'<div class="empty">خبری پیدا نشد.</div>';
 if(home)home.innerHTML=a.slice(0,3).map(faMediaCard).join("")||'<div class="empty">خبر تازه‌ای در دسترس نیست.</div>';
};
window.loadMediaVideos=async function(force){
 const root=document.getElementById("mediaVideoFeed"),status=document.getElementById("mediaVideoStatus");if(!root)return;
 try{const c=JSON.parse(localStorage.getItem("fa_media_videos_v1")||"{}");if(!force&&c.time&&Date.now()-c.time<900000&&Array.isArray(c.items)){faMediaVideos=c.items;renderMediaVideos();if(status)status.textContent=c.items.length+" ویدئو • به‌روزرسانی خودکار";return}}catch(e){}
 if(status)status.textContent="در حال دریافت ویدئوهای تصویری…";
 const groups=await Promise.all(FA_VIDEO_SEARCHES.map(async f=>{try{const rss="https://www.youtube.com/feeds/videos.xml?search_query="+encodeURIComponent(f.q),r=await fetch(FA_MEDIA_PROXY+encodeURIComponent(rss)),d=await r.json();return (d.items||[]).slice(0,5).map(x=>({title:x.title||f.label,link:x.link,thumbnail:x.thumbnail||x.enclosure?.link||"",date:x.pubDate||"",label:f.label})).filter(x=>x.link)}catch(e){return []}}));
 const seen=new Set(),rows=groups.flat().filter(x=>{if(seen.has(x.link))return false;seen.add(x.link);return true}).sort((a,b)=>new Date(b.date)-new Date(a.date));
 if(rows.length){faMediaVideos=rows;try{localStorage.setItem("fa_media_videos_v1",JSON.stringify({time:Date.now(),items:rows}))}catch(e){}renderMediaVideos();if(status)status.textContent=rows.length+" ویدئوی واقعی از YouTube • منبع اصلی محفوظ است"}
 else{root.innerHTML='<div class="empty">منبع ویدئو فعلاً پاسخ نداد؛ دوباره تازه‌سازی کن.</div>';if(status)status.textContent="ویدئوها فعلاً دریافت نشدند."}
};
function renderMediaVideos(){
 const root=document.getElementById("mediaVideoFeed");if(!root)return;
 root.innerHTML=faMediaVideos.map(x=>{const id=faYoutubeId(x.link);return '<article class="media-video-card">'+(id?'<div class="media-player"><iframe loading="lazy" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?rel=0" title="'+esc(x.title)+'" allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share" allowfullscreen></iframe></div>':(x.thumbnail?'<img class="media-news-image" loading="lazy" src="'+safeUrl(x.thumbnail)+'" alt="">':''))+'<div class="media-video-copy"><b>'+esc(x.title)+'</b><small>'+esc(x.label)+'</small><a href="'+safeUrl(x.link)+'" target="_blank" rel="noopener">منبع ویدئو ↗</a></div></article>'}).join("")||'<div class="empty">ویدئویی برای نمایش پیدا نشد.</div>';
}
const FA_GAMES=[
 {id:"penalty",title:"ضربه پنالتی",desc:"پنج ضربه بزن و دروازه‌بان را فریب بده.",emoji:"🥅",tag:"مهارتی"},
 {id:"quiz",title:"فوتبال‌دان",desc:"دانشت از فوتبال را در ۵ سؤال امتحان کن.",emoji:"🧠",tag:"دانشی"},
 {id:"crossbar",title:"چالش تیرک",desc:"زمان ضربه را تنظیم کن و امتیاز بگیر.",emoji:"🎯",tag:"سرعتی"}
];
function renderGames(){
 const root=document.getElementById("gamesGrid");if(!root)return;
 root.innerHTML=FA_GAMES.map(g=>'<button class="game-card" onclick="startFootballGame(\''+g.id+'\')"><div class="game-art game-'+g.id+'"><span>'+g.emoji+'</span><i>FOOTBALL ARENA</i></div><div class="game-card-copy"><div><b>'+g.title+'</b><small>'+g.desc+'</small></div><span class="game-tag">'+g.tag+'</span><span class="game-play">▶ بازی کن</span></div></button>').join("");
}
const FA_QUIZ=[
 {q:"هر تیم در شروع مسابقه چند بازیکن داخل زمین دارد؟",a:["۹","۱۰","۱۱","۱۲"],correct:2,why:"هر تیم با ۱۱ بازیکن بازی را شروع می‌کند."},
 {q:"مدت زمان معمول بازی فوتبال بدون وقت اضافه چقدر است؟",a:["۷۰ دقیقه","۸۰ دقیقه","۹۰ دقیقه","۱۰۰ دقیقه"],correct:2,why:"دو نیمه ۴۵ دقیقه‌ای."},
 {q:"کدام کارت به معنی اخراج است؟",a:["زرد","قرمز","آبی","سبز"],correct:1,why:"کارت قرمز به معنی اخراج بازیکن است."},
 {q:"تعداد بازیکنان هر تیم در زمین چند نفر است؟",a:["۵","۷","۹","۱۱"],correct:3,why:"تعداد بازیکنان هر تیم در زمین ۱۱ نفر است."},
 {q:"ضربه پنالتی از چه فاصله‌ای زده می‌شود؟",a:["۹ متر","۱۰ متر","۱۱ متر","۱۲ متر"],correct:2,why:"نقطه پنالتی ۱۱ متر از خط دروازه فاصله دارد."}
];
let faGameState={score:0,turn:0,mode:""};
window.startFootballGame=function(id){
 if(id==="penalty"){faGameState={score:0,turn:0,mode:id};faPenaltyScreen()}
 if(id==="quiz"){faGameState={score:0,turn:0,mode:id};faQuizScreen()}
 if(id==="crossbar"){faGameState={score:0,turn:0,mode:id};faCrossbarScreen()}
};
function faPenaltyScreen(){
 const n=faGameState.turn;modal("🥅 ضربه پنالتی",'<div class="game-modal-hero"><div class="goal-frame"><div class="goal-net">🥅</div></div><b>ضربه '+(n+1)+' از ۵</b><p>کدام سمت دروازه را انتخاب می‌کنی؟</p><div class="game-score">گل‌ها: '+faGameState.score+'</div></div><div class="game-choice-row"><button class="btn" onclick="shootPenalty(\'left\')">چپ ↙</button><button class="btn" onclick="shootPenalty(\'center\')">وسط ↑</button><button class="btn" onclick="shootPenalty(\'right\')">راست ↘</button></div><p class="status" id="gameFeedback">دروازه‌بان آماده است…</p>');
}
window.shootPenalty=function(dir){
 const keeper=["left","center","right"][Math.floor(Math.random()*3)],goal=keeper!==dir;faGameState.turn++;if(goal)faGameState.score++;
 if(faGameState.turn>=5){modal("نتیجه پنالتی",'<div class="game-result"><div>⚽</div><h2>'+faGameState.score+' از ۵ گل</h2><p>'+(faGameState.score>=4?"فوق‌العاده! پنالتی‌زن حرفه‌ای!":faGameState.score>=2?"خوب بود؛ دوباره امتحان کن!":"تمرین کن و برگرد!")+'</p><button class="btn" onclick="startFootballGame(\'penalty\')">دوباره بازی کن</button></div>')}
 else{faPenaltyScreen();document.getElementById("gameFeedback").textContent=goal?"⚽ گل شد! دروازه‌بان به سمت اشتباه رفت.":"🧤 مهار شد! این بار دروازه‌بان مسیر را خواند."}
};
function faQuizScreen(){
 const q=FA_QUIZ[faGameState.turn];if(!q){modal("نتیجه فوتبال‌دان",'<div class="game-result"><div>🏆</div><h2>'+faGameState.score+' از ۵ پاسخ درست</h2><p>امتیاز تو ثبت شد؛ دوباره برای رکورد بهتر تلاش کن.</p><button class="btn" onclick="startFootballGame(\'quiz\')">شروع دوباره</button></div>');return}
 modal("🧠 فوتبال‌دان",'<div class="game-modal-hero"><div class="game-score">سؤال '+(faGameState.turn+1)+' از ۵ • امتیاز '+faGameState.score+'</div><h3>'+q.q+'</h3></div><div class="quiz-options">'+q.a.map((a,i)=>'<button class="quiz-option" onclick="answerFootballQuiz('+i+')">'+a+'</button>').join("")+'</div>');
}
window.answerFootballQuiz=function(i){const q=FA_QUIZ[faGameState.turn];if(i===q.correct)faGameState.score++;faGameState.turn++;modal("پاسخ سؤال",'<div class="game-result"><div>'+(i===q.correct?"✅":"❌")+'</div><h3>'+(i===q.correct?"آفرین، درست بود":"این یکی درست نبود")+'</h3><p>'+q.why+'</p><button class="btn" onclick="faQuizScreen()">ادامه</button></div>')};
function faCrossbarScreen(){
 modal("🎯 چالش تیرک",'<div class="game-modal-hero"><div class="crossbar-ball">⚽</div><h3>در لحظه مناسب ضربه بزن!</h3><p>وقتی نشانگر به محدوده سبز نزدیک شد، دکمه را بزن.</p><div class="timing-track"><div class="timing-zone"></div><div class="timing-pointer" id="timingPointer"></div></div><button class="btn" id="crossbarHit" onclick="hitCrossbar()">ضربه بزن!</button><p class="status" id="crossbarResult">آماده‌ای؟</p><div class="game-score">امتیاز: '+faGameState.score+'</div></div>');
 let pos=0,dir=1;const pointer=document.getElementById("timingPointer");const tick=()=>{if(!document.getElementById("timingPointer"))return;pos+=dir*2.7;if(pos>=100||pos<=0)dir*=-1;pointer.style.left=pos+"%";requestAnimationFrame(tick)};requestAnimationFrame(tick);window.faCrossbarPosition=()=>pos;
}
window.hitCrossbar=function(){const p=window.faCrossbarPosition?window.faCrossbarPosition():0,d=Math.abs(p-50),score=Math.max(0,100-Math.round(d*2));faGameState.score=Math.max(faGameState.score,score);const result=document.getElementById("crossbarResult"),best=document.querySelector(".game-score");if(result)result.textContent=score>85?"🔥 ضربه عالی: "+score:score>55?"⚽ نزدیک بود: "+score:"😅 بیرون رفت: "+score;if(best)best.textContent="بهترین امتیاز این دور: "+faGameState.score};
window.renderProfile=function(){
 const n=profile&&profile.display_name?profile.display_name:"مهمان فوتبال",avatar=profile&&profile.avatar_url,cover=profile&&profile.cover_url;
 const av=document.getElementById("profileAvatar"),top=document.getElementById("topAvatar"),cv=document.getElementById("profileCover");
 if(av)av.innerHTML=avatar?'<img src="'+safeUrl(avatar)+'" alt="تصویر پروفایل">':esc(n.slice(0,2).toUpperCase());
 if(top)top.innerHTML=avatar?'<img src="'+safeUrl(avatar)+'" alt="">':esc(n.slice(0,1).toUpperCase());
 if(cv&&cover)cv.style.backgroundImage='linear-gradient(90deg,#06142bd9,#0b3674aa),url("'+safeUrl(cover)+'")';
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
 set("profileName",n);set("profileEmail",user?(profile&&profile.username?"@"+profile.username:"حساب فعال"):"برای ساخت حساب وارد شو");
 set("profileBio",profile&&profile.bio?profile.bio:"این هوادار هنوز بیوگرافی ننوشته است.");
 set("profileUsernameTag",profile&&profile.username?"@"+profile.username:"هوادار فوتبال");
 set("profilePositionTag",profile&&profile.position?profile.position:"بازیکن / هوادار");
 set("profileTeam",profile&&profile.favorite_team?profile.favorite_team:"—");
 set("profileSince",profile&&profile.created_at?faDate(new Date(profile.created_at),{year:"numeric",month:"short"}):(user?"فعال":"مهمان"));
 const online=document.getElementById("profileOnlineDot");if(online)online.classList.toggle("hide",!user);
 ["authButton","editProfile","logoutButton"].forEach(id=>{const e=document.getElementById(id);if(e)e.classList.toggle("hide",id==="authButton"?!!user:!user)});
 const logged=document.getElementById("chatLoggedOut"),app=document.getElementById("chatApp");if(logged)logged.classList.toggle("hide",!!user);if(app)app.classList.toggle("hide",!user);
 if(user&&sb)sb.from("fa_clips").select("id",{count:"exact",head:true}).eq("user_id",user.id).then(r=>set("profileClipCount",String(r.count===null?0:r.count)));else set("profileClipCount","۰");
};
window.editProfile=function(){
 if(!user){openAuth();return}
 modal("ویرایش حرفه‌ای پروفایل",'<div class="profile-edit-preview"><div class="edit-cover-preview">تصویر کاور</div></div><label>نام نمایشی</label><input class="field" id="editName" maxlength="40" value="'+esc(profile&&profile.display_name||"")+'"><label>تیم محبوب</label><input class="field" id="editTeam" maxlength="40" value="'+esc(profile&&profile.favorite_team||"")+'"><label>پست یا نقش فوتبالی</label><input class="field" id="editPosition" maxlength="40" placeholder="مثلاً هافبک / هوادار" value="'+esc(profile&&profile.position||"")+'"><label>بیوگرافی</label><textarea class="field" id="editBio" maxlength="180" rows="3" placeholder="چند خط درباره خودت…">'+esc(profile&&profile.bio||"")+'</textarea><label>عکس پروفایل</label><input class="field" type="file" id="editAvatarFile" accept="image/png,image/jpeg,image/webp,image/gif"><label>تصویر کاور</label><input class="field" type="file" id="editCoverFile" accept="image/png,image/jpeg,image/webp,image/gif"><p class="hint">تصاویر JPG، PNG، WebP یا GIF تا ۵ مگابایت. تصاویر پروفایل عمومی هستند.</p><button class="btn" style="width:100%" onclick="saveProfile()">ذخیره تغییرات</button><p class="status" id="profileSaveStatus"></p>');
};
window.saveProfile=async function(){
 if(!user||!sb)return;
 const status=document.getElementById("profileSaveStatus"),btn=document.querySelector("#modalBody .btn");if(btn)btn.disabled=true;if(status)status.textContent="در حال ذخیره پروفایل…";
 const upload=async(id,prefix)=>{const file=document.getElementById(id).files[0];if(!file)return null;if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)||file.size>5242880)throw Error("فرمت تصویر یا حجم آن مجاز نیست.");const ext=file.type.split("/")[1].replace("jpeg","jpg"),path=user.id+"/"+prefix+"-"+Date.now()+"."+ext;const r=await sb.storage.from("fa-profile-media").upload(path,file,{upsert:true,contentType:file.type});if(r.error)throw r.error;return sb.storage.from("fa-profile-media").getPublicUrl(path).data.publicUrl};
 try{
  const results=await Promise.all([upload("editAvatarFile","avatar"),upload("editCoverFile","cover")]);
  const payload={id:user.id,display_name:document.getElementById("editName").value.trim()||"هوادار فوتبال",favorite_team:document.getElementById("editTeam").value.trim(),position:document.getElementById("editPosition").value.trim(),bio:document.getElementById("editBio").value.trim(),updated_at:new Date().toISOString()};
  if(results[0])payload.avatar_url=results[0];if(results[1])payload.cover_url=results[1];
  const r=await sb.from("fa_profiles").upsert(payload,{onConflict:"id"}).select("id,username,display_name,favorite_team,avatar_url,cover_url,bio,position,created_at").single();if(r.error)throw r.error;
  profile=r.data;renderProfile();closeModal();
 }catch(e){if(status)status.textContent=e.message||"ذخیره ناموفق بود.";if(btn)btn.disabled=false}
};
document.addEventListener("DOMContentLoaded",()=>{renderGames();renderProfile();loadMediaVideos(false);if(newsItems.length)renderNews();setInterval(()=>loadMediaVideos(true).catch(()=>{}),900000)});
const faOldGo=window.go;
window.go=function(id){faOldGo(id);if(id==="games")renderGames();if(id==="news")loadMediaVideos(false)};
