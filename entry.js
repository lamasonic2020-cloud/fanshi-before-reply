'use strict';
const el=q=>document.querySelector(q), app=el('#app'), modal=el('#modal');

const icons={
 play:'<path d="M7 4v16l13-8z" fill="currentColor" stroke="none"/>',
 bubble:'<path d="M20.5 11a8.5 8.5 0 0 1-8.5 8.5c-1.2 0-2.4-.2-3.4-.7L3 20.5l1.6-5.3A8.5 8.5 0 1 1 20.5 11Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/>',
 copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 118 0v3m-4 4v3"/>',
 check:'<path d="m4 12 5 5L20 6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14"/>',
 shield:'<path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 11l3 3 5-5"/>'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24">${icons[k]}</svg>`;
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const link=(url,title,type='primary')=>`<a class="btn ${type}" href="#${url}">${title}</a>`;
const btn=(act,title,type='primary',v='')=>`<button type="button" data-act="${act}" data-val="${v}" class="btn ${type}">${title}</button>`;
const choice=(act,v,t,selected=false)=>`<button type="button" data-act="${act}" data-val="${v}" class="choice ${selected?'selected':''}" aria-pressed="${selected}"><span class="radio">${selected?icon('check'):''}</span><span>${esc(t)}</span></button>`;
const stack=(act,items,selected)=>`<div class="choices">${items.map((t,i)=>choice(act,i,t,selected===i)).join('')}</div>`;
const row=(...items)=>`<div class="actions">${items.join('')}</div>`;
const tag=t=>`<div class="tag">${t}</div>`;
const note=t=>`<p class="note">${t}</p>`;
const insight=(title,desc)=>`<div class="insight"><strong>${title}</strong><p>${esc(desc)}</p></div>`;
const pic=(n,cl='')=>`<img class="${cl}" src="scene-${n}.jpg" alt="">`;
const msg=(text,by='對方')=>`<div class="msg"><small>${by}</small><p>${esc(text)}</p></div>`;
let activeId='return',safe=false,timer;
const records={}, current=()=>records[activeId], active=()=>scenes.find(s=>s.id===activeId);
const toSkool=()=>`<a href="${skoolLink}" target="_blank" rel="noreferrer" class="btn primary">${icon('lock')}${published?'前往 Skool Classroom':'前往 Skool 教室目錄'}</a>`;
const statusText=()=>published?'學員請從 Skool 進入各關卡。':'七天課程尚未開賣，現在可以自由試玩四個情境。';
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function notice(t){
 el('#notice').textContent=t;clearTimeout(timer);timer=setTimeout(()=>el('#notice').textContent='',2600);
}
function showModal(title,body){
 modal.innerHTML=`<h2 id="modTitle">${title}</h2>${body}`;
 if(!modal.open)modal.showModal()
}
function safeGate(id){
 showModal('先確認，妳能安心說不嗎？',`<p>如果拒絕可能讓妳受傷，先不用練習回話。</p>${row(btn('safe','我能自由決定回不回','primary',id),link('help','有威脅、跟蹤或可疑金錢要求','outline'),btn('close','先離開','text'))}`);
}
function listScenes(){
 return `<section class="wrap picker" id="scenes"><div class="sectionHead"><div><div class="eyebrow">情境練習</div><h2>哪一句，最讓妳動搖？</h2></div><span>選一個情境，免費試回一句</span></div>
 <div class="tiles">${scenes.map(s=>`<a href="#try/${s.id}" class="tile"><div>${pic(s.image)}<span>${s.name}</span></div><h3>${s.title}</h3><p>「${s.message}」</p></a>`).join('')}</div></section>`
}
function home(){
 return `<section class="hero"><div class="art">${pic(3)}<div class="incoming"><span>睡了嗎？突然有點想妳。</span><small>23:48</small></div></div>
 <div class="wrap"><div class="intro">${tag('回訊之前　／　七天關係練習')}
 <h1>他又傳訊息來了。<br>這次，<em>妳怎麼回<svg viewBox="0 0 260 14" preserveAspectRatio="none" aria-hidden="true"><path d="M1 10Q134 -4 258 6Q106 6 2 13M43 12Q168 4 250 10" /></svg></em>？</h1>
 <p>想回，又怕一回就回到老樣子。<br>先練一句妳說得出口、也做得到的話。</p>
 ${row(link('try/return',icon('bubble')+'免費試回一句'),link('course','看看七天課表','outline'))}
 </div></div></section>${listScenes()}
 <section class="wrap explain"><div>${tag('七天行動卡')}<h2>回完這一句，然後呢？</h2><p>他如果裝沒事，妳要再問一次嗎？他說下次會改，要等到什麼時候？把這七天真正發生的事放在一起，替自己做下一個決定。</p>${link('course','看看七天怎麼練','outline')}</div>${pic(6)}</section>`
}
function panel(s,body,label='練習情境',extra=''){
 return `<section class="wrap workspace"><aside>${pic(s.image)}<div class="asideBody"><div class="eyebrow">${label} ／ ${s.name}</div><h2>${s.title}</h2><p>${s.setup}</p>${msg(s.message,s.time+'　對方')}${extra}<a class="thin" href="#scenes">換個情境</a></div></aside><article>${body}</article></section>`
}
function single(body){return `<section class="solo">${body}</section>`}
function trial(s){
 const r=current();
 return panel(s,`${tag('免費試玩')}<h1>${s.prompt}</h1><p>先選妳想要的結果。妳可以改變心意。</p>${stack('goal',s.options.map(o=>o[0]),r?.goal)}
 
 ${note('情境為改寫示例。選擇後可以先看建議，不會送出任何訊息。')}${link('course/'+s.id,icon('book')+'看看七天課表','outline')}`)
}
function reply(s,r){
 const o=s.options[r.goal];
 return panel(s,`${tag('免費練習　／　妳的回話')}<h1>${o[0]}</h1><p>${o[1]}</p>
 <div class="answer"><small>${s.id==='return'&&r.goal===2?'可以先不回。若想清楚表達，可以說':'妳可以這樣說'}</small><blockquote>${o[2]}</blockquote>${btn('copyReply',icon('copy')+'複製這句','mini')}</div>
 ${insight('接著只看這件事',o[3])}${link('try/'+s.id,'換個回法','text')}
 <div class="upsell"><div class="eyebrow">下一輪，他可能會說</div><h2>「${s.push}」</h2>
 <p>想過他這樣回，妳要怎麼接嗎？七天裡，妳會練第二句，記下他的實際反應，再看看原本的決定還適不適合妳。</p>
 ${row(link('course/'+s.id,'看這條路線怎麼練'),link('skool','認識 Skool 教室','outline'))}
 ${note(statusText())}</div>`)
}
function course(s,r){
 const plan=['看出這句話裡，有哪一件事可以確定。','改寫一句自己的回話，也選好不想做的事。','「'+s.push+'」試試妳怎麼接。','即使沒回、沒傳，也能選出適合的下一步。','把有做到、沒做到、還沒機會分開。','決定動搖時，要先為自己做什麼。','帶走一張整理好的行動卡，決定往前或暫停。'];
 return panel(s,`${tag('回訊之前　／　課程介紹')}<h1>用七天，看清下一步。</h1><p>從「${s.name}」開始，拿妳自己的狀況做練習。每天玩一段對話，隨時能倒帶重選，沒有傳訊息也能繼續。</p>
 <ol class="syllabus">${days.map((d,i)=>`<li><span>第 ${i+1} 天</span><div><strong>${d}</strong><p>${plan[i]}</p></div></li>`).join('')}</ol>
 <div class="offer"><small>回訊之前　／　互動故事</small><h2>在 Skool 上課</h2>
 <p>四條故事線、七天關卡、12 題加練和三題結業挑戰。第 14 天再回來看看，哪些決定妳還想保留。自學課不含真人代回或私人陪跑。</p>
 ${note(statusText())}${row(link('skool','如何開始七天練習'),link('scenes','換個情境試做','text'))}</div>`,'本次示範')
}
function access(){
 return single(`${tag('壞男の臥底　／　Skool Classroom')}<h1>回訊之前</h1>
 <p>七天關係練習，從一則讓妳猶豫的訊息開始，最後寫下自己願意做的下一步。</p>
 <div class="insight"><strong>${published?'Skool 課程':'課程籌備中'}</strong><p>${statusText()}</p></div>
 ${row(toSkool(),link('course','看七天課表','outline'))}
 <ol class="syllabus"><li><span>試玩</span><div><strong>先選最讓妳猶豫的一句話</strong><p>試著回一次，換個選項再看看。這裡的練習不會送出任何訊息。</p></div></li>
 <li><span>開課</span><div><strong>在「壞男の臥底」找到《回訊之前》</strong><p>課程開放後，從 Skool Classroom 進入第 00 頁。購課、付款與課程權限都由 Skool 處理。</p></div></li>
 <li><span>互動</span><div><strong>從第一幕開始</strong><p>點「進入聊天室」，看看對方可能怎麼接。也可以倒帶試另一個決定，最後帶走自己的行動卡。</p></div></li>
 <li><span>課內</span><div><strong>帶走妳的關係報告</strong><p>下載兩頁 PDF，回看七天裡做過的決定。下次收到看不懂的訊息，打開渣男話術 AI 翻譯官，試試溫柔問、講界線或先不回。</p></div></li></ol>
 ${link('scenes','回到免費試玩','outline')}`)
}
function help(){
 return single(`${tag('安全與求助　／　台灣')}<h1>先把自己的安全放在前面。</h1>
 <p>如果有威脅、跟蹤、動手，或妳擔心拒絕會帶來危險，請先停止這裡的回訊練習。妳不需要先回話、見面或購買課程。</p>
 <div class="aid"><h2>有立即人身危險</h2><p>在台灣請先撥 <a href="tel:110">110</a> 報警。遇到家庭暴力、性侵害或性騷擾，也可以聯絡 <a href="tel:113">113</a> 保護專線。</p><a href="https://dep.mohw.gov.tw/DOPS/fp-1183-6499-105.html" rel="noreferrer" target="_blank">衛福部保護服務司說明</a></div>
 <div class="aid"><h2>有人催妳借錢或匯款</h2><p>有疑慮時先不要匯款。可自行撥 <a href="tel:165">165</a> 反詐騙專線查證。</p><a href="https://www.npa.gov.tw/ch/app/news/view?id=2139&amp;module=news&amp;serno=e2a693ed-a92a-42a9-b342-253a38d6846b" rel="noreferrer" target="_blank">警政署查證提醒</a></div>
 <p>其他地區請聯絡所在地的緊急服務或保護機構。</p>${row(link('data','隱私與清除','outline'),link('home','回首頁','text'))}`)
}
async function copy(t){
 try{await navigator.clipboard.writeText(t);notice('已複製到剪貼簿')}
 catch{
  showModal('請手動複製',`<textarea id="manual" rows="7" readonly>${esc(t)}</textarea>${btn('close','完成')}`);el('#manual').select()
 }
}
function privacy(){
 return single(`${tag('隱私與清除')}<h1>妳的回話留在這一頁。</h1><p>練習選項只留在這次開啟的網頁，重新整理後清除。已複製的文字及瀏覽紀錄請另行管理。</p><p>開啟 Skool 時，我們不會把練習選項或回話帶過去。購買、課程存取及交易紀錄由 Skool 處理。</p>${row(btn('clear','清除這次練習','outline'),link('scenes','回到試玩','text'))}`)
}
function render(){
 if(modal.open)modal.close();
 let [page,x]=location.hash.slice(1).split('/');
 if(scenes.some(s=>s.id===x))activeId=x;
 const s=active(), r=current();
 let html;
 switch(page){
 case '':case 'home':case 'scenes':html=home();break;
 case 'try':html=trial(s);break;
 case 'reply':html=r?reply(s,r):trial(s);break;
 case 'course':html=course(s,r);break;
 case 'help':safe=false;html=help();break;
 case 'data':html=privacy();break;
 default:html=access();page='skool'
 }
 app.innerHTML=html;
 document.title=(el('h1')?.textContent||'回訊之前')+'｜凡氏可行';
 app.focus({preventScroll:true});
 if(page==='scenes')el('#scenes').scrollIntoView();else window.scrollTo(0,0);
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
function select(i){records[activeId]={goal:i};go('reply/'+activeId)}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const act=b.dataset.act,i=Number(b.dataset.val);
 if(act==='close')modal.close();
 if(act==='goal'){if(safe!==activeId)safeGate(i);else select(i)}
 if(act==='safe'){safe=activeId;modal.close();select(i)}
 if(act==='copyReply')copy(active().options[current().goal][2]);
 if(act==='clear'){for(const k in records)delete records[k];safe=false;activeId='return';go('home');notice('已清除這次練習')}
});
window.addEventListener('hashchange',render);
render();
