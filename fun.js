
function openClipUpload(){
 if(!user){openAuth();return}
 modal("ارسال کلیپ فوتبالی",'<label>عنوان کلیپ</label><input class="field" id="clipTitle" maxlength="100" placeholder="مثلاً سوتی عجیب دروازه‌بان"><label>دسته‌بندی</label><select class="field" id="clipCategory"><option value="funny">طنز</option><option value="fails">سوتی‌ها</option><option value="memes">میم‌ها</option><option value="fans">هواداران</option><option value="skills">حرکات دیدنی</option><option value="other">سایر</option></select><label>توضیح کوتاه</label><input class="field" id="clipDescription" maxlength="500" placeholder="توضیح کلیپ…"><label>فایل ویدئو (MP4 / WebM / MOV، حداکثر ۱۰۰ مگابایت)</label><input class="field" id="clipFile" type="file" accept="video/mp4,video/webm,video/quicktime"><p class="hint">فقط ویدئوهایی را ارسال کن که اجازه انتشارشان را داری.</p><button class="btn" id="clipUploadBtn">ارسال برای بررسی</button><p class="status" id="clipUploadStatus"></p>');
 document.getElementById("clipUploadBtn").onclick=submitClip;
}
async function submitClip(){
 const title=document.getElementById("clipTitle").value.trim(),category=document.getElementById("clipCategory").value,description=document.getElementById("clipDescription").value.trim(),file=document.getElementById("clipFile").files[0],status=document.getElementById("clipUploadStatus"),btn=document.getElementById("clipUploadBtn");
 if(title.length<2){status.textContent="عنوان را وارد کن.";return}
 if(!file){status.textContent="یک فایل ویدئویی انتخاب کن.";return}
 if(!["video/mp4","video/webm","video/quicktime"].includes(file.type)||file.size>104857600){status.textContent="فرمت یا حجم فایل مجاز نیست؛ حداکثر ۱۰۰ مگابایت.";return}
 if(!sb||!user){status.textContent="ابتدا وارد حساب شو.";return}
 btn.disabled=true;status.textContent="در حال بارگذاری ویدئو…";
 const ext=(file.name.split(".").pop()||"mp4").toLowerCase().replace(/[^a-z0-9]/g,""),path=user.id+"/"+crypto.randomUUID()+"."+(ext||"mp4");
 try{
  const up=await sb.storage.from("football-clips").upload(path,file,{contentType:file.type,upsert:false});
  if(up.error)throw up.error;
  const ins=await sb.from("fa_clips").insert({user_id:user.id,title,description,category,video_path:path,status:"pending"});
  if(ins.error){await sb.storage.from("football-clips").remove([path]);throw ins.error}
  status.textContent="کلیپ ارسال شد و پس از بررسی منتشر می‌شود.";btn.disabled=false;setTimeout(()=>{closeModal();loadClips()},1200);
 }catch(e){status.textContent=e.message||"ارسال ناموفق بود.";btn.disabled=false}
}
async function loadClips(){
 const box=document.getElementById("clipFeed"),status=document.getElementById("clipStatus");
 if(!sb){box.innerHTML='<div class="empty clip-empty">سرویس کلیپ آماده نیست؛ دوباره تلاش کن.</div>';return}
 status.textContent="در حال دریافت کلیپ‌ها…";
 try{
  const r=await sb.from("fa_clips").select("id,user_id,title,description,category,video_path,created_at,status").eq("status","approved").order("created_at",{ascending:false}).limit(40);
  if(r.error)throw r.error;clipItems=r.data||[];
  if(user){const own=await sb.from("fa_clips").select("id,user_id,title,description,category,video_path,created_at,status").eq("user_id",user.id).eq("status","pending").order("created_at",{ascending:false}).limit(10);if(!own.error)clipItems=clipItems.concat(own.data||[])}
  await renderClips();status.textContent=clipItems.length+" کلیپ";
 }catch(e){status.textContent="دریافت کلیپ‌ها ناموفق بود.";box.innerHTML='<div class="empty clip-empty">'+esc(e.message||"خطای اتصال")+'</div>'}
}
async function renderClips(){
 const box=document.getElementById("clipFeed"),items=clipItems.filter(x=>clipCat==="all"||x.category===clipCat);
 if(!items.length){box.innerHTML='<div class="empty clip-empty">هنوز کلیپی در این دسته منتشر نشده. اولین کلیپ را ارسال کن!</div>';return}
 const ids=items.map(x=>x.id);let likes=[],comments=[];
 const results=await Promise.all([sb.from("fa_clip_likes").select("clip_id,user_id").in("clip_id",ids),sb.from("fa_clip_comments").select("clip_id").in("clip_id",ids)]);
 likes=results[0].data||[];comments=results[1].data||[];
 box.innerHTML=items.map(x=>{
  const url=sb.storage.from("football-clips").getPublicUrl(x.video_path).data.publicUrl,liked=likes.some(v=>v.clip_id===x.id&&v.user_id===user?.id),count=likes.filter(v=>v.clip_id===x.id).length,cc=comments.filter(v=>v.clip_id===x.id).length,pending=x.status==="pending";
  return '<article class="clip-card"><video class="clip-video" controls playsinline preload="metadata" src="'+safeUrl(url)+'"></video><div class="clip-info"><h4>'+esc(x.title)+'</h4><p>'+esc(x.description||"")+'</p><div class="clip-actions">'+(pending?'<span class="pending-note">⏳ در انتظار تأیید</span>':'<button class="'+(liked?"liked":"")+'" data-like="'+x.id+'">'+(liked?"♥":"♡")+' '+count+'</button><button data-comments="'+x.id+'">💬 '+cc+'</button>')+'</div><div class="clip-meta">'+esc(({funny:"طنز",fails:"سوتی",memes:"میم",fans:"هواداران",skills:"حرکات دیدنی",other:"سایر"})[x.category]||"فوتبال")+' • '+faDate(new Date(x.created_at),{month:"short",day:"numeric"})+'</div></div></article>'
 }).join("");
 box.querySelectorAll("[data-like]").forEach(b=>b.onclick=()=>toggleClipLike(b.dataset.like));
 box.querySelectorAll("[data-comments]").forEach(b=>b.onclick=()=>openClipComments(b.dataset.comments));
}
async function toggleClipLike(id){
 if(!user){openAuth();return}
 const found=await sb.from("fa_clip_likes").select("clip_id").eq("clip_id",id).eq("user_id",user.id).maybeSingle();let r;
 if(found.data)r=await sb.from("fa_clip_likes").delete().eq("clip_id",id).eq("user_id",user.id);else r=await sb.from("fa_clip_likes").insert({clip_id:id,user_id:user.id});
 if(r.error){alert(r.error.message);return}renderClips()
}
async function openClipComments(id){
 const clip=clipItems.find(x=>x.id===id);if(!clip)return;
 modal("نظرات • "+clip.title,'<div id="clipComments" class="roomlist"><div class="empty">در حال دریافت نظرات…</div></div><div class="clip-comment"><input id="clipCommentText" maxlength="500" placeholder="نظر خودت را بنویس…"><button id="clipCommentSend">ارسال</button></div><p class="hint">برای ثبت نظر باید وارد حساب شوی.</p>');
 document.getElementById("clipCommentSend").onclick=()=>sendClipComment(id);
 const r=await sb.from("fa_clip_comments").select("id,user_id,body,created_at").eq("clip_id",id).order("created_at",{ascending:true}).limit(80);
 document.getElementById("clipComments").innerHTML=(r.data||[]).map(x=>'<div class="room"><span class="rpic">💬</span><span class="rinfo"><b>هوادار '+esc(x.user_id.slice(0,6))+'</b><small>'+esc(x.body)+'</small></span></div>').join("")||'<div class="empty">هنوز نظری ثبت نشده.</div>';
}
async function sendClipComment(id){
 if(!user){openAuth();return}const i=document.getElementById("clipCommentText"),body=i.value.trim();if(!body)return;
 const r=await sb.from("fa_clip_comments").insert({clip_id:id,user_id:user.id,body});if(r.error){alert(r.error.message);return}openClipComments(id)
}
document.querySelectorAll("#clipFilters .chip").forEach(b=>b.onclick=()=>{document.querySelectorAll("#clipFilters .chip").forEach(x=>x.classList.remove("active"));b.classList.add("active");clipCat=b.dataset.cat;renderClips()});
