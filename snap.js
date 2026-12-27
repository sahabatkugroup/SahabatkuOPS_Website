/* Halaman yang memuat lewat permintaan sekali (bukan realtime): tampilkan hasil terakhir di HP ini
   seketika, lalu otomatis diganti begitu data server masuk. Hanya tampilan; data tidak diubah. */
(function(){"use strict";
var D=document,W=window,P="sdh1:",MAKS=3e5;
function hariIni(){return new Date(Date.now()+7*36e5).toISOString().slice(0,10)}
function v(id){var e=D.getElementById(id);return e&&e.value||""}
function judul(el){var m=el.parentElement,h=null;while(m&&!(h=m.querySelector("h3,h4")))m=m.parentElement;return h?h.textContent.trim():""}
/* id wadah -> konteks (filter yang sedang dipilih), agar simpanan tidak tertukar antar tanggal */
var T={
  "rh-tab-content":function(){return v("rh-filter-tgl")||hariIni()},
  "sp-content":function(){return(v("sp-filter-bulan")||new Date(Date.now()+7*36e5).toISOString().slice(0,7))+"|"+v("sp-filter-tanggal")+"|"+((D.querySelector("#screen-admin-status-pengajuan .active,#screen-admin-status-pengajuan .on")||{}).textContent||"")},
  "sp-riwayat-content":function(){return""},
  "rh-modal-body":function(el){return judul(el)},
  "mo-list":function(){return""},
  "pka-monitor-list":function(){return v("pka-monitor-tgl")||hariIni()},
  "pka-riwayat-list":function(){return v("pka-riwayat-tgl")+"|"+[].map.call(D.querySelectorAll("#pka-view-riwayat input,#pka-view-riwayat select"),function(e){return e.value}).join()},
  "pkk-riwayat-list":function(){return""},
  "rw-a-body":function(){return((D.querySelector("#screen-admin-reward .rw-tab.on,#screen-admin-reward .rw-tab.active")||{}).textContent||"")}
};
/* wadah lain: konteksnya adalah isi filter/tab pada layar tempat ia berada */
function pilihan(el){var l=el.closest('[id^="screen-"],.mpk-ov,.ph-ov')||el.parentElement;if(!l)return"";return[].map.call(l.querySelectorAll("input[type=date],input[type=month],select"),function(e){return e.value}).join()+"|"+[].map.call(l.querySelectorAll(".on,.active"),function(e){return e.textContent.trim().slice(0,20)}).join()}
["la-list","sd-act-list","pka-shift-list","pka-tukar-list","pkk-shift-list","pkk-tukar-list","rw-kd-list","rw-st-list"].forEach(function(id){T[id]=pilihan});
function uid(){try{var s=JSON.parse(localStorage.getItem("sahabatku_session")||"null");return s?String(s.id||s.username||""):""}catch(e){return""}}
function tulis(k,h){try{localStorage.setItem(k,h)}catch(e){try{Object.keys(localStorage).forEach(function(x){x.indexOf(P)===0&&localStorage.removeItem(x)})}catch(_){}}}
var pasang=new WeakSet;
function awasi(el,ctx){
  if(pasang.has(el))return;pasang.add(el);
  var t=0,sendiri="";
  function periksa(){
    var u=uid();if(!u)return;
    var teks=el.textContent.trim(),k=P+u+":"+el.id+":"+ctx(el);
    if(!el.firstChild||(teks.length<60&&/^Memuat/.test(teks))){
      clearTimeout(t);var s=null;try{s=localStorage.getItem(k)}catch(e){}
      if(s){el.innerHTML=s;sendiri=el.innerHTML}
      return;
    }
    if(el.innerHTML===sendiri||/^Gagal/.test(teks))return;
    if(el.id==="rh-tab-content"){var tb=D.querySelector("#rh-tabs button");if(tb&&tb.className.indexOf("bg-blue-600")<0){clearTimeout(t);return}}
    clearTimeout(t);t=setTimeout(function(){var h=el.innerHTML;if(el.textContent.indexOf("Memuat")<0&&h.length<MAKS&&ctx(el)===k.slice((P+u+":"+el.id+":").length))tulis(k,h)},500);
  }
  new MutationObserver(periksa).observe(el,{childList:true});
  periksa();
}
function cari(){Object.keys(T).forEach(function(id){var el=D.getElementById(id);el&&awasi(el,T[id])})}
/* wadah dibuat bertahap oleh modul lain: pasang pengawas begitu muncul */
var antre=0;
new MutationObserver(function(){if(antre)return;antre=1;queueMicrotask(function(){antre=0;cari()})}).observe(D.body,{childList:true,subtree:true});
cari();
})();
