(()=>{'use strict';
const SAVE_PREFIX='gwisimu_save_v2_';const PENDING='gwisimu_pending_load_v2';const PAGE=location.pathname.split('/').pop()||'map.html';
let overlay=null, frame=null, open=false;
function snapshot(){let chapterNumber=Number(window.gwChapter)||1;let chapterTitle=typeof window.gwChapterTitle==='string'?window.gwChapterTitle:'';let data={version:2,page:PAGE,at:new Date().toISOString(),title:document.title,chapter:chapterNumber,chapterTitle:chapterTitle};if(typeof window.gwCaptureState==='function'){try{data.state=window.gwCaptureState()}catch(e){console.warn('저장 상태 캡처 실패',e)}}data.state={...(data.state||{}),memoPhotoObtained:sessionStorage.getItem('gwisimu_memo_photo_v1')==='1'};return data}
function ensureOverlay(){if(overlay)return;overlay=document.createElement('div');overlay.id='gw-esc-overlay';overlay.style.cssText='position:fixed;inset:0;z-index:2147483640;background:#000b;display:none';frame=document.createElement('iframe');frame.src='esc.html';frame.title='게임 메뉴';frame.style.cssText='border:0;width:100%;height:100%;display:block';overlay.append(frame);document.body.append(overlay)}
function toggle(force){ensureOverlay();open=force===undefined?!open:!!force;overlay.style.display=open?'block':'none';document.documentElement.dataset.gwMenuOpen=open?'1':'0';if(open){frame.contentWindow?.postMessage({type:'GW_ESC_STATE',snapshot:snapshot()},'*')}else{document.activeElement?.blur()}}
window.gwIsMenuOpen=()=>open;
// Mobile-only controls, inside the fixed 1920x1080 game viewport.
const mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&matchMedia('(pointer: coarse)').matches);
if(mobile){
 const controls=document.createElement('div');
 controls.id='gw-mobile-controls';
 controls.style.cssText='position:fixed;right:24px;top:24px;z-index:2147483639;display:flex;flex-direction:column;gap:16px;pointer-events:none';
 function button(label,html,action){
  const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.innerHTML=html;
  b.style.cssText='width:84px;height:84px;border:3px solid #aaa;background:#171717e8;color:#eee;font:bold 28px monospace;display:grid;place-items:center;pointer-events:auto;touch-action:manipulation;cursor:pointer;padding:0';
  for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend'])b.addEventListener(type,e=>e.stopPropagation());
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();b.blur();action()});controls.append(b);return b;
 }
 button('설정 / ESC','<svg width="48" height="48" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M6 0h4v3h2V2h2v2h-1v2h3v4h-3v2h1v2h-2v-1h-2v3H6v-3H4v1H2v-2h1v-2H0V6h3V4H2V2h2v1h2z"/><path fill="#171717" d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1z"/></svg>',()=>toggle());
 if(['game1.html','game3.html','map.html'].includes(PAGE))button('조사 / E','조사',()=>{if(open)return;for(const type of ['keydown','keyup'])document.dispatchEvent(new KeyboardEvent(type,{key:'e',code:'KeyE',bubbles:true,cancelable:true}));});
 document.body.append(controls);
}

window.addEventListener('message',e=>{if(e.source!==frame?.contentWindow)return;const d=e.data||{};if(d.type==='GWISIMU_ESC_CLOSE'){toggle(false)}if(d.type==='GW_ESC_GET_STATE'){frame.contentWindow.postMessage({type:'GW_ESC_STATE',snapshot:snapshot()},'*')}if(d.type==='GW_ESC_SAVE'){try{const n=Number(d.slot);if(n<1||n>10||!Number.isInteger(n))return;const value=snapshot();localStorage.setItem(SAVE_PREFIX+n,JSON.stringify(value));frame.contentWindow.postMessage({type:'GW_ESC_SAVED',slot:n,snapshot:value},'*')}catch(err){frame.contentWindow.postMessage({type:'GW_ESC_ERROR',message:'저장할 수 없습니다: '+err.message},'*')}}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.repeat||e.defaultPrevented)return;if(e.target?.closest?.('input,textarea,[contenteditable="true"]'))return;e.preventDefault();e.stopImmediatePropagation();toggle()},true);
// Only apply a pending restore when it targets this page.
let pending=null;try{pending=JSON.parse(sessionStorage.getItem(PENDING)||'null')}catch{};
if(pending&&pending.page===PAGE){sessionStorage.removeItem(PENDING);if(pending.state?.memoPhotoObtained)sessionStorage.setItem('gwisimu_memo_photo_v1','1');else sessionStorage.removeItem('gwisimu_memo_photo_v1');window.addEventListener('load',()=>{if(typeof window.gwRestoreState==='function'&&pending.state){try{window.gwRestoreState(pending.state)}catch(err){console.warn('게임 상태 복구 실패',err)}}},{once:true})}
})();