/* Public study edition: browser-only records; no cloud requests or private session. */
(() => {
const FK='physiology-public-favorites-v1';
const favRead=()=>{try{return JSON.parse(localStorage.getItem(FK))||{}}catch{return {}}};
const favKey=(ch,id)=>ch+':'+id;
const favNotify=()=>window.dispatchEvent(new Event('study-favorites-change'));
const favWrite=m=>{localStorage.setItem(FK,JSON.stringify(m));favNotify()};
window.StudyFavorites={
 has:(ch,id)=>!!favRead()[favKey(ch,id)]?.active,
 list:()=>Object.values(favRead()).filter(r=>r.active).sort((a,b)=>a.chapter-b.chapter||a.question_id-b.question_id),
 toggle(ch,id,module,stem){const m=favRead(),k=favKey(ch,id),active=!m[k]?.active;m[k]={chapter:ch,question_id:id,module,stem:String(stem).slice(0,2000),active,op:crypto.randomUUID?.()||Date.now()+'-'+Math.random()};favWrite(m);window.dispatchEvent(new Event('study-attempt'));return active},
 paint(button,ch,id){const on=this.has(ch,id);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',on?'取消收藏':'收藏本题');button.title=on?'取消收藏':'收藏本题';button.classList.toggle('is-favorite',on);button.innerHTML='<svg viewBox="0 0 24 24" fill="'+(on?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.35 6.38 20.3l1.07-6.27L2.9 9.6l6.3-.9Z"/></svg>'}
};
window.addEventListener('storage',e=>{if(e.key===FK)favNotify()});

const prefix='physiology-public';
let config=null;
function records(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(prefix))try{data[k]=JSON.parse(localStorage.getItem(k))}catch{}}return data}
window.StudySync={
 async reviewRows(){return []},
 connect(c){config=c;const head=document.querySelector('header');if(!head)return;
 head.classList.add('study-header');
 if(c.settings===false)return;
 const style=document.createElement('style');style.textContent='header.study-header{display:flex;align-items:center;justify-content:space-between;gap:12px}header.study-header h1{margin:0}.study-gear{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer}#study-settings{width:min(360px,calc(100% - 32px));box-sizing:border-box;padding:22px;border:1px solid var(--border,#888);border-radius:16px;background:var(--bg,Canvas);color:var(--ink,CanvasText);font:16px/1.6 system-ui}#study-settings::backdrop{background:#0005}#study-settings button{font:inherit;color:inherit;background:transparent;border:1px solid var(--border,#888);border-radius:9px;padding:9px 12px;cursor:pointer}#study-settings p{color:var(--muted,#777);font-size:14px}';document.head.append(style);
 const gear=document.createElement('button');gear.type='button';gear.className='study-gear';gear.textContent='设置';gear.setAttribute('aria-label','设置');head.append(gear);
 const dialog=document.createElement('dialog');dialog.id='study-settings';dialog.innerHTML='<h2 style="font-size:18px;margin:0 0 12px">设置</h2><strong>本机学习记录</strong><p>公开版无需登录。答题、错题及收藏仅保存在当前浏览器，不会与其他用户共享或跨设备同步。</p><button type="button" id="public-backup">备份学习记录</button> <button type="button" id="public-close">关闭</button>';document.body.append(dialog);
 gear.onclick=()=>{if(!dialog.open)dialog.showModal()};document.getElementById('public-close').onclick=()=>dialog.close();document.getElementById('public-backup').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(records(),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='physiology-public-study-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 }
};
})();
