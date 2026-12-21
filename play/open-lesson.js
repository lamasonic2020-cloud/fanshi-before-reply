'use strict';
(() => {
 // Earlier Skool URLs preserve the destination only. Their old key is never forwarded.
 const raw=location.hash.slice(1);
 const go=/^go\/(1[0-4]|\d)\/[a-zA-Z0-9_-]{32}(?:\/(.*))?$/.exec(raw);
 const route=go?go[2]||'play/'+go[1]:raw;
 const allowed=/^(?:play\/(?:1[0-4]|[0-9])(?:\/(?:return|care|status|action))?|read\/[1-7]\/(?:return|care|status|action)|(?:report|translate)(?:\/(?:return|care|status|action))?(?:\/days)?|help|library|map|book|class)$/;
 const target='https://fanshi-translator.vercel.app/classroom/#'+(allowed.test(route)?route:'play/0');
 try{sessionStorage.removeItem('before-reply.lesson.v1')}catch{}
 const a=document.getElementById('continue');
 a.href=target;location.replace(target);
})();
