(function(){"use strict";
var W=window,D=document;
function $(i){return D.getElementById(i)}
var raf=W.requestAnimationFrame||function(f){return setTimeout(f,16)};

/* ---------- 1. Angka rupiah selalu satu baris & menyesuaikan lebar layar ---------- */
var AMT=["adm-dash-total-omset","dash-k-total-income","laporan-total-pendapatan","rk-pendapatan"],fitQ={};
function fit(el){
  if(!el||!el.clientWidth)return;
  el.style.fontSize="";
  var cs=parseFloat(getComputedStyle(el).fontSize)||30,w=el.clientWidth,sw=el.scrollWidth;
  if(sw>w+1)el.style.fontSize=Math.max(13,Math.floor(cs*(w/sw)*0.96*10)/10)+"px";
}
function queueFit(id){
  if(fitQ[id])return;fitQ[id]=1;
  raf(function(){fitQ[id]=0;fit($(id))});
}
function bindAmount(id){
  var el=$(id);if(!el||el.__fit)return;el.__fit=1;
  new MutationObserver(function(){queueFit(id)}).observe(el,{childList:true,characterData:true,subtree:true});
  if(W.ResizeObserver){var lw=0;new ResizeObserver(function(){var w=el.parentNode?el.parentNode.clientWidth:0;if(w!==lw){lw=w;queueFit(id)}}).observe(el.parentNode||el)}
  queueFit(id);
}
function bindAll(){AMT.forEach(bindAmount)}
W.addEventListener("resize",function(){AMT.forEach(queueFit)});
W.addEventListener("orientationchange",function(){setTimeout(function(){AMT.forEach(queueFit)},250)});

/* ---------- 2. Rekap Monitoring Harian = halaman menu sendiri (khusus OPS) ---------- */
function openTab(){
  var tabs=$("rh-tabs");if(!tabs)return;
  if(!tabs.querySelector(".bg-blue-600")){var b=tabs.querySelector(".rh-tab-btn");b&&b.click()}
}
function wrapMuat(){
  var o=W.muatRekapHarian;if(typeof o!=="function"||o.__rk)return;
  var w=function(){var r=o.apply(this,arguments);return Promise.resolve(r).then(function(v){openTab();return v},function(e){throw e})};
  w.__rk=1;W.muatRekapHarian=w;
}
W.sdOpenRekap=function(){
  wrapMuat();
  if(typeof W.navigateTo==="function")W.navigateTo("screen-admin-rekap");
  var body=$("rh-panel-body"),tg=$("rh-toggle-panel");
  if(body&&body.classList.contains("hidden")&&tg)tg.click();
};
function initRekap(){wrapMuat()}

/* ---------- 3. Grid menu OPS: item ganjil terakhir melebar, hitung ulang jumlah menu ---------- */
var gq=0,gobs=null,gOpt={subtree:true,attributes:true,attributeFilter:["class","style","hidden"]};
function gridFix(){
  gq=0;
  var sc=$("screen-admin-dashboard");if(!sc)return;
  if(gobs)gobs.disconnect();
  sc.querySelectorAll(".sd-group").forEach(function(g){
    var rows=[].slice.call(g.querySelectorAll(".sd-row")),v=rows.filter(function(r){return getComputedStyle(r).display!=="none"}),last=v.length%2===1?v[v.length-1]:null;
    rows.forEach(function(r){var want=r===last;if(r.classList.contains("sd-span2")!==want)r.classList.toggle("sd-span2",want)});
    var c=g.querySelector(".sd-count");if(c&&v.length){var tx=v.length+" menu";if(c.textContent!==tx)c.textContent=tx}
  });
  if(gobs)gobs.observe(sc,gOpt);
}
function queueGrid(){if(gq)return;gq=setTimeout(gridFix,220)}
function initGrid(){
  var sc=$("screen-admin-dashboard");if(!sc)return;
  gobs=new MutationObserver(queueGrid);gobs.observe(sc,gOpt);
  queueGrid();setTimeout(gridFix,1200);
}


/* ---------- 4. Rekap: detail tampil di bawah (inline), bukan pop-up ---------- */
function initInline(){
  var modal=$("modal-rekap-detail"),host=$("rh-tab-content");
  if(!modal||!host||modal.__inl)return;modal.__inl=1;
  var pnl=D.createElement("section");pnl.id="rk-inline";pnl.hidden=true;
  pnl.innerHTML='<div class="rk-in-h"><b id="rk-in-t">Detail</b><button type="button" aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div id="rk-in-b" class="rk-in-b"></div>';
  host.parentNode.insertBefore(pnl,host.nextSibling);
  pnl.querySelector("button").onclick=function(){pnl.hidden=true};
  new MutationObserver(function(){
    if(modal.classList.contains("hidden"))return;
    var sc=$("screen-admin-rekap");if(!sc||!sc.classList.contains("active"))return;
    var t=$("rh-modal-title"),b=$("rh-modal-body");
    $("rk-in-t").textContent=t?t.textContent:"Detail";$("rk-in-b").innerHTML=b?b.innerHTML:"";
    modal.classList.add("hidden");pnl.hidden=false;W.lucide&&lucide.createIcons();
    setTimeout(function(){try{pnl.scrollIntoView({behavior:"smooth",block:"start"})}catch(e){pnl.scrollIntoView()}},60);
  }).observe(modal,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(function(){pnl.hidden=true}).observe(host,{childList:true});
}

/* ---------- 5. Rekap Saya (Driver): tile bisa diklik -> popup detail ---------- */
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function krPop(k,list,bulan){
  var old=$("kr-pop");old&&old.remove();
  var o=D.createElement("div");o.id="kr-pop";
  o.innerHTML='<div class="kr-pop-b" role="dialog"><div class="kr-pop-h"><div><b>'+esc(k)+'</b><small>Rekap '+esc(bulan||"")+' \u2022 '+list.length+' data</small></div><button type="button" aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div class="kr-pop-l">'+(list.length?list.map(function(t,i){return '<div class="kr-pop-r"><i>'+(i+1)+'</i><span>'+esc(t)+'</span></div>'}).join(""):'<div class="kr-pop-e">Tidak ada data untuk bulan ini.</div>')+'</div></div>';
  o.onclick=function(ev){if(ev.target===o||ev.target.closest(".kr-pop-h button"))o.remove()};
  D.body.appendChild(o);
}
D.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".kr-st[data-kd]");if(!b)return;
  var d=W.__krD||{};krPop(b.dataset.kd,d[b.dataset.kd]||[],d.bulan);
},false);
/* ---------- 6. Dock tombol nota: sebaris, sejajar, otomatis sesuai jumlah tombol ---------- */
function fixDock(el){
  var n=0;for(var i=0;i<el.children.length;i++){if(getComputedStyle(el.children[i]).display!=="none")n++}
  var v="repeat("+Math.max(1,n)+",minmax(0,1fr))";if(el.style.gridTemplateColumns!==v)el.style.gridTemplateColumns=v;
}
function initDock(){
  ["preview-action-buttons","admin-nota-actions"].forEach(function(id){
    var el=$(id);if(!el||el.__dk)return;el.__dk=1;var q=0;
    var run=function(){q=0;fixDock(el)};
    new MutationObserver(function(){if(!q)q=setTimeout(run,50)}).observe(el,{attributes:true,subtree:true,attributeFilter:["style","class"]});
    run();
  });
}

/* ---------- 7. Tambah Kedai: unggah foto menu ---------- */
var kdFiles=[];
function kdRender(){
  var p=$("kedai-menu-prev");if(!p)return;p.innerHTML="";
  kdFiles.forEach(function(f,i){
    var d=D.createElement("div"),im=D.createElement("img"),b=D.createElement("button");
    im.alt="";im.src=f.__u||(f.__u=URL.createObjectURL(f));b.type="button";b.textContent="\u00d7";b.setAttribute("aria-label","Hapus foto");
    b.onclick=function(){kdFiles.splice(i,1);kdRender()};d.appendChild(im);d.appendChild(b);p.appendChild(d);
  });
}
function kdSession(){try{var s=JSON.parse(localStorage.getItem("sahabatku_session")||"null")||{};return s.nama||s.username||""}catch(e){return""}}
W.__kedaiUpMenu=async function(key,nama){
  var fs=kdFiles.slice();if(!fs.length)return;kdFiles=[];kdRender();
  var d=W.__drv,jl=W.__jel;if(!d||!jl||!d.unggahFile)return;
  W.toast&&toast("Mengunggah "+fs.length+" foto menu...");
  var items=[],me=kdSession();
  for(var i=0;i<fs.length;i++){
    try{var u=await d.unggahFile(fs[i],"jelajah","Menu "+nama,"Menu_"+String(nama).replace(/\W+/g,"_"),1280,220);if(u)items.push({u:u,oleh:me})}catch(e){}
  }
  if(!items.length){W.toast&&toast("Foto menu gagal diunggah, tambahkan lewat Lihat Menu");return}
  try{await jl.update(jl.ref(jl.db,"kedai_list/"+key),{menuFoto:items});W.toast&&toast(items.length+" foto menu tersimpan")}catch(e){W.toast&&toast("Foto menu gagal disimpan")}
};
function initKedai(){
  var a=$("kedai-menu-add");if(a&&!a.__k){
    a.__k=1;
    a.onclick=function(){
      var d=W.__drv;if(!d||!d.pilihFile){W.toast&&toast("Modul unggah belum siap, coba lagi");return}
      d.pilihFile(true).then(function(fs){(fs||[]).forEach(function(f){if(kdFiles.length<8)kdFiles.push(f)});kdRender()});
    };
  }
  var o=W.bukaFormKedai;
  if(typeof o==="function"&&!o.__kd){
    var w=function(k){kdFiles=[];kdRender();var bx=$("kedai-menu-box");if(bx)bx.style.display=k?"none":"";return o.apply(this,arguments)};
    w.__kd=1;W.bukaFormKedai=w;
  }
}

function init(){bindAll();initKedai();setTimeout(initKedai,1200);setTimeout(initKedai,3500);initRekap();initInline();initGrid();initDock();setTimeout(initDock,1500);setTimeout(bindAll,1500);setTimeout(bindAll,4000)}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",init);else init();
})();
