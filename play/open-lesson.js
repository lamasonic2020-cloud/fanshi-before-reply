'use strict';
(async () => {
 const slot='before-reply.lesson.v1';
 const hash=location.hash;
 const incoming=hash.match(/^#go\/(1[0-4]|[0-9])\/([A-Za-z0-9_-]{32})(?:\/(read\/[1-7]\/(?:care|return|status|action)|library|help|report|translate))?$/);
 const shell=document.querySelector('#app');
 const show=(title,text,retry=false)=>{
  document.body.classList.remove('loading');
  document.querySelector('#statusTitle').textContent=title;
  document.querySelector('#statusText').textContent=text;
  document.querySelector('#pathOptions').hidden=false;
  document.querySelector('#retry').hidden=!retry;
 };
 const remember=()=>{try{return sessionStorage.getItem(slot)}catch{return null}};
 const label=incoming?.[2]||(!hash.startsWith('#go/')&&remember());
 const missing=()=>show('妳的故事，從教室開始。','回到 Skool 的《回訊之前》，點開該關的藍色連結，就能直接繼續。還沒加入課程，也能先試回一句。');
 const onNewLink=event=>{if(location.hash.startsWith('#go/')){event.stopImmediatePropagation();location.reload()}};
 window.addEventListener('hashchange',onNewLink,true);
 if(!label){missing();return}
 if(!window.crypto?.subtle){show('換個瀏覽器試試。','請用新版 Safari、Chrome 或 Edge 重新開啟 Skool 課內連結。');return}
 let packet;
 try{
  const response=await fetch('./course-cea32a560b96.bin',{referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error();
  packet=await response.arrayBuffer();
 }catch{
  show('這一幕還沒載入。','檢查網路後再按一次，或從 Skool 教室重新進入。',true);return
 }
 let source;
 try{
  const raw=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fanshi/classroom/1/'+label));
  const key=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['decrypt']);
  const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:packet.slice(0,12)},key,packet.slice(12));
  source=new TextDecoder().decode(result);
 }catch{
  if(!incoming){try{sessionStorage.removeItem(slot)}catch{}}
  show('連結好像不完整。','請從 Skool 課程裡再點一次這一關的藍色連結。');return
 }
 if(incoming){
  try{sessionStorage.setItem(slot,label)}catch{}
  history.replaceState(null,'',location.pathname+'#'+(incoming[3]||'play/'+incoming[1]));
 }
 const course=document.createElement('script');
 course.textContent=source;
 document.body.classList.remove('loading');
 document.body.appendChild(course);
 course.remove();
 if(document.querySelector('#statusText'))show('尚未載入。','請重新整理，或用瀏覽器開啟課內連結。',true);
})();
