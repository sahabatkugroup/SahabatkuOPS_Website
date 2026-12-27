(function(){"use strict";var W=window,D=document,busy=false,lastU="";
function $(i){return D.getElementById(i)}
function ses(){try{return JSON.parse(localStorage.getItem("sahabatku_session")||"null")}catch(e){return null}}
function me(){var s=ses();if(!s||s.role!=="kurir")return null;var u="";try{var L=W.getCloudKurirList?W.getCloudKurirList():{};var k=L&&(L[s.id]||Object.values(L).find(function(x){return x&&x.username===s.username}));u=k&&k.fotoUrl||""}catch(e){}return{id:s.id||s.username||"x",url:u}}
function key(id){return"sk_av_"+id}
function rd(id){try{return JSON.parse(localStorage.getItem(key(id))||"null")}catch(e){return null}}
function apply(d){var av=$("sd-avatar-kurir"),img=av&&av.querySelector("img");if(img&&img.getAttribute("src")!==d){img.onload=function(){av.classList.add("has-photo")};img.onerror=function(){av.classList.remove("has-photo")};img.src=d}else if(img&&img.complete&&img.naturalWidth)av.classList.add("has-photo");
 var pi=$("ph-av-img"),pa=$("ph-av");if(pi&&pa&&pi.getAttribute("data-s")!==d){pi.setAttribute("data-s",d);pi.onload=function(){pa.classList.add("has")};pi.src=d}else if(pi&&pa&&pi.complete&&pi.naturalWidth)pa.classList.add("has")}
function save(m,u){if(busy||!W.fetch||lastU===u)return;busy=true;lastU=u;fetch(u).then(function(r){return r.blob()}).then(function(b){return createImageBitmap(b)}).then(function(bm){var c=D.createElement("canvas"),z=Math.min(1,192/Math.max(bm.width,bm.height));c.width=Math.round(bm.width*z);c.height=Math.round(bm.height*z);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);var d=c.toDataURL("image/webp",.8);if(d.length<120000){try{localStorage.setItem(key(m.id),JSON.stringify({u:u,d:d}));localStorage.setItem("ph_av_v2",JSON.stringify({u:u,d:d}))}catch(e){}apply(d)}}).catch(function(){lastU="";var av=$("sd-avatar-kurir"),img=av&&av.querySelector("img");img&&!img.getAttribute("src")&&(img.src=u)}).then(function(){busy=false})}
function run(){var m=me();if(!m)return;var c=rd(m.id);if(c&&c.d){apply(c.d);try{var pc=JSON.parse(localStorage.getItem("ph_av_v2")||"null");if(!pc||pc.u!==c.u)localStorage.setItem("ph_av_v2",JSON.stringify({u:c.u,d:c.d}))}catch(e){}}
 if(m.url&&(!c||c.u!==m.url)&&navigator.onLine!==false)save(m,m.url);else if(!m.url&&!c){var av=$("sd-avatar-kurir"),im=av&&av.querySelector("img");if(im){im.onerror=null;im.getAttribute("src")!=="logo-sahabatku.png"&&(im.src="logo-sahabatku.png");av.classList.add("has-photo")}}}
W.sdLoadPhoto=run;
var n=0,t=setInterval(function(){run();if(++n>20)clearInterval(t)},1500);run();
D.addEventListener("visibilitychange",function(){D.hidden||run()});W.addEventListener("online",run)})();
