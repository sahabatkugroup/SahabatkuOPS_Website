(function(){"use strict";
var W=window,D=document,F=W.SD_FLAVOR||"";
var DB="https://aplikasi-sahabatkugroup-default-rtdb.asia-southeast1.firebasedatabase.app",KEY="sd_cfg_v1";
function $(i){return D.getElementById(i)}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function sess(){try{return JSON.parse(ls("sahabatku_session")||"null")}catch(e){return null}}
function isOwner(){
  var s=sess();if(!s||s.viaAdmin)return false;
  if(s.role==="owner")return true;
  return s.role==="manajemen"&&/^\s*(owner|admin|administrator|super\s*admin)\s*$/i.test(String(s.kategori||""));
}
function hit(t){return !t||t==="semua"||t===F}

/* ---------- konfigurasi dari Firebase (REST, ringan, di-cache) ---------- */
var cfg={};try{cfg=JSON.parse(ls(KEY)||"{}")||{}}catch(e){cfg={}}
var lastFetch=0;
function flat(){W.SD_CFG=Object.assign({},cfg.umum||{});W.SD_CFG_ALL=cfg}
flat();
function fetchCfg(force){
  if(!force&&Date.now()-lastFetch<45000)return Promise.resolve();
  lastFetch=Date.now();
  return fetch(DB+"/app_config.json",{cache:"no-store"}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(d){
    cfg=d&&typeof d==="object"?d:{};ls(KEY,JSON.stringify(cfg));flat();apply();return cfg;
  }).catch(function(){});
}
W.sdCfgRefresh=function(){return fetchCfg(true)};

/* ---------- pengumuman ---------- */
var ICON={info:"M12 16v-4M12 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",sukses:"M20 6 9 17l-5-5",peringatan:"M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"};
function banner(){
  var a=cfg.pengumuman||{},show=a.aktif&&hit(a.target)&&(a.judul||a.isi),dis=ls("sd_ann_x")===String(a.id||"");
  ["screen-dashboard","screen-admin-dashboard"].forEach(function(id){
    var sc=$(id);if(!sc)return;var el=sc.querySelector(".sd-ann");
    if(!show||dis){el&&el.remove();return}
    var tipe=ICON[a.tipe]?a.tipe:"info";
    if(!el){el=D.createElement("div");el.className="sd-ann";var f=sc.firstElementChild;sc.insertBefore(el,f?f.nextSibling:null)}
    el.setAttribute("data-t",tipe);
    el.innerHTML='<span class="sd-ann-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[tipe]+'"/></svg></span><div class="sd-ann-t">'+(a.judul?'<b>'+esc(a.judul)+'</b>':'')+(a.isi?'<p>'+esc(a.isi)+'</p>':'')+'</div><button type="button" aria-label="Tutup" class="sd-ann-x"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>';
    el.querySelector(".sd-ann-x").onclick=function(){ls("sd_ann_x",String(a.id||""));banner()};
  });
}

/* ---------- pemeliharaan & wajib update (tidak pernah mengunci owner/admin) ---------- */
function overlay(id,html){
  var el=$(id);
  if(!html){el&&el.remove();return}
  if(!el){el=D.createElement("div");el.id=id;el.className="sd-lock";D.body.appendChild(el)}
  if(el.__h!==html){el.__h=html;el.innerHTML=html}
}
function locks(){
  var s=sess(),blocked=!!s&&!isOwner();
  var m=cfg.pemeliharaan||{};
  overlay("sd-mt",blocked&&m.aktif&&hit(m.target)?
    '<div class="sd-lock-c"><span class="sd-lock-i" style="background:linear-gradient(135deg,#f59e0b,#f97316)"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.7-3.7a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/></svg></span><h3>Sedang Pemeliharaan</h3><p>'+esc(m.pesan||"Aplikasi sedang dalam pemeliharaan. Silakan coba lagi beberapa saat lagi.")+'</p><button type="button" class="sd-lock-b" onclick="sdCfgRefresh()">Coba lagi</button><button type="button" class="sd-lock-s" onclick="window.performLogout&&performLogout()">Keluar akun</button></div>':"");
  overlay("sd-force",blocked&&W.__upWajib&&W.__upWajib()?
    '<div class="sd-lock-c"><span class="sd-lock-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg></span><h3>Update Wajib</h3><p>Ada pembaruan yang wajib dipasang. Perbarui aplikasi untuk melanjutkan.</p><button type="button" class="sd-lock-b" onclick="window.sdUpdateBuka&&sdUpdateBuka()">Update sekarang</button></div>':"");
}

/* ---------- fitur Driver yang bisa dimatikan dari Pusat Kontrol ---------- */
var FITUR=[["ongkir","Cek Ongkir","openOngkirFeature"],["jadwal","Jadwal Off & Absensi","screen-absensi-kurir"],["piket","Piket","screen-kurir-piket"],["statistik","Statistik","screen-statistik"],["info","Info Sahabatku","openSOP"],["jelajah","Jelajah Kedai","bukaJelajahKedai"],["simpanan","Simpanan","screen-kurir-saving"],["testimoni","Testimoni","bukaKurirTestimonial"],["target","Target","screen-kurir-target"],["reward","Reward","screen-kurir-reward"],["kas","Kas","screen-kas"]];
var QUICK=[["qnota","Buat Nota","screen-nota"],["qriwayat","Riwayat","screen-riwayat"],["qrekap","Rekap Kerja","screen-rekap"],["qmitra","Mitra","screen-mitra"]];
function fitur(){
  if(F!=="driver")return;
  var f=cfg.fitur||{};
  function setd(sel,off){var list=D.querySelectorAll(sel);for(var i=0;i<list.length;i++){var want=off?"none":"";if(list[i].style.display!==want)list[i].style.display=want}}
  FITUR.forEach(function(x){setd('#sd-services button[onclick*="'+x[2]+'"]',f[x[0]]===false)});
  QUICK.forEach(function(x){setd('#screen-dashboard .sd-quick button[onclick*="'+x[2]+'"]',f[x[0]]===false)});
}
/* ---------- teks dinamis (nota, login) ---------- */
function um(){return cfg.umum||{}}
function dcf(){
  var u=um(),els=D.querySelectorAll("[data-cf]");
  for(var i=0;i<els.length;i++){var e=els[i];if(e.__d===undefined)e.__d=e.textContent;var v=u[e.getAttribute("data-cf")];var want=(v!=null&&String(v).trim()!=="")?String(v):e.__d;if(e.textContent!==want)e.textContent=want}
  var sub=D.querySelector("#screen-login .lg-sub");
  if(sub){if(sub.__d===undefined)sub.__d=sub.textContent;var lv=F==="driver"?u.loginSubDriver:u.loginSubOps;var w=(lv&&String(lv).trim())?String(lv):sub.__d;if(sub.textContent!==w)sub.textContent=w}
  var ft=D.querySelector("#screen-login .lg-foot");
  if(ft){if(ft.__d===undefined)ft.__d=ft.textContent;var fv=u.footerLogin&&String(u.footerLogin).trim()?String(u.footerLogin):ft.__d;if(ft.textContent!==fv)ft.textContent=fv}
}
/* ---------- template pesan WhatsApp nota ---------- */
var TPL_DEF="Nota : {nota}\nKurir : *{kurir}*\nTotal Pesanan : *Rp.{total}*\n\nMetode Pembayaran dapat dilakukan melalui :\n\n* Cash (Tunai)\n* Transfer\n\n\n{transfer}\n\n{extra}";
function trfBlock(d){
  var rek=Array.isArray(d&&d.rekening)?d.rekening.filter(function(r){return r&&String(r.nomor||"").trim()}):[];
  if(!rek.length)return"";
  var BK={BCA:1,BRI:1,BNI:1,Mandiri:1,BSI:1,CIMB:1,Permata:1};
  return"INFORMASI TRANSFER KE :\n"+rek.map(function(r){var j=r.jenis||"Lainnya";return(BK[j]?"Bank "+j:j)+" : "+String(r.nomor).trim()+(r.pemilik?" a.n "+r.pemilik:"")}).join("\n");
}
function fillTpl(t,d,extra){
  var total=(Number(d&&d.total)||0).toLocaleString("id-ID");
  return String(t).replace(/\{nota\}/g,(d&&d.notaNum)||"").replace(/\{kurir\}/g,(d&&d.kurir)||"").replace(/\{total\}/g,total).replace(/\{transfer\}/g,trfBlock(d)).replace(/\{extra\}/g,extra||"").replace(/\n{4,}/g,"\n\n\n").trim();
}
function capWrap(){
  var o=W.__notaCap;if(typeof o!=="function"||o.__pc)return;
  var w=function(d,extra){var tp=(cfg.pesan||{}).template;if(!tp||!String(tp).trim())return o.call(this,d,extra);return fillTpl(tp,d,extra)};
  w.__pc=1;W.__notaCap=w;
}
/* ---------- tema warna ---------- */
var TEMA={biru:["#1D4ED8","#2563EB","#E8F0FE","#1B2E86","#1E4FD6","#4A93FF","Biru"],indigo:["#3730A3","#4F46E5","#ECEBFF","#0A1033","#2A2FA6","#6D63FF","Indigo"],hijau:["#047857","#059669","#E6F7F0","#064E3B","#059669","#34D399","Hijau"],ungu:["#6D28D9","#7C3AED","#F1EAFE","#3B0764","#6D28D9","#A78BFA","Ungu"],oranye:["#C2410C","#EA580C","#FFF0E6","#7C2D12","#EA580C","#FDBA74","Oranye"],merah:["#BE123C","#E11D48","#FFE9EE","#4C0519","#BE123C","#FB7185","Merah"],teal:["#0F766E","#0D9488","#E3F7F5","#134E4A","#0D9488","#5EEAD4","Teal"]};
function rgb(h){h=h.replace("#","");return parseInt(h.slice(0,2),16)+","+parseInt(h.slice(2,4),16)+","+parseInt(h.slice(4),16)}
function theme(){
  var key=(cfg.tema||{})[F],c=TEMA[key],st=$("sd-theme");
  if(!c){st&&st.remove();return}
  var css='html[data-flavor='+F+']{--sd-primary:'+c[0]+';--sd-primary-2:'+c[1]+';--sd-tile:'+c[2]+';--sd-tile-ic:'+c[0]+';--sd-hero:linear-gradient(145deg,'+c[3]+' 0%,'+c[4]+' 55%,'+c[5]+' 100%);--sd-avatar:'+c[0]+';--sd-grad:linear-gradient(135deg,'+c[0]+','+c[1]+');--shbt-grad:var(--sd-grad);--shbt-primary:'+c[1]+';--shbt-primary-2:'+c[5]+';--shbt-primary-deep:'+c[3]+'}'
   +'html[data-flavor='+F+'].dark{--sd-primary:'+c[5]+';--sd-primary-2:'+c[1]+';--sd-tile:rgba('+rgb(c[1])+',.2);--sd-tile-ic:'+c[5]+';--sd-hero:linear-gradient(145deg,'+c[3]+' 0%,'+c[4]+' 60%,'+c[1]+' 100%)}'
   +'html[data-flavor='+F+'] #screen-login.login-gradient-bg{background:radial-gradient(120% 80% at 18% 0%,'+c[1]+' 0%,transparent 55%),linear-gradient(165deg,'+c[3]+','+c[4]+' 55%,'+c[1]+')!important}'
   +'html[data-flavor='+F+'] .lg-go{background:linear-gradient(135deg,'+c[0]+','+c[1]+')!important}';
  if(!st){st=D.createElement("style");st.id="sd-theme";D.head.appendChild(st)}
  if(st.textContent!==css)st.textContent=css;
}
W.__sdKunci=function(){try{locks()}catch(e){}};
function apply(){try{banner();locks();fitur();owner();dcf();theme();capWrap();logoNota();loginImgs();hbShow();notaVars();aksesApply();W.__ndSegarkan&&W.__ndSegarkan()}catch(e){}}
/* dipanggil saat Firebase mengirim perubahan pengaturan (realtime) */
W.__sdCfgTerima=function(d){if(!d||typeof d!=="object")return;var s=JSON.stringify(d);if(s===JSON.stringify(cfg))return;cfg=d;ls(KEY,s);flat();apply()};

/* ---------- penanda owner (menampilkan menu Pusat Kontrol) ---------- */
function owner(){D.documentElement.classList.toggle("is-owner",isOwner())}
(function(){
  try{
    var _s=Storage.prototype.setItem,_r=Storage.prototype.removeItem;
    Storage.prototype.setItem=function(k){var r=_s.apply(this,arguments);if(k==="sahabatku_session"&&this===localStorage)setTimeout(function(){try{owner();locks();banner();fitur()}catch(e){}},0);return r};
    Storage.prototype.removeItem=function(k){var r=_r.apply(this,arguments);if(k==="sahabatku_session"&&this===localStorage)setTimeout(function(){try{owner();locks()}catch(e){}},0);return r};
  }catch(e){}
})();

/* ---------- indikator offline ---------- */
function pill(){
  var off=navigator.onLine===false,el=$("sd-off");
  if(off){if(!el){el=D.createElement("div");el.id="sd-off";D.body.appendChild(el)}el.className="";el.innerHTML="<i></i>Offline \u2022 menampilkan data tersimpan"}
  else if(el&&!el.__t){el.className="on";el.innerHTML="<i></i>Kembali online";el.__t=setTimeout(function(){el.remove()},2200);fetchCfg(true)}
}
W.addEventListener("offline",pill);W.addEventListener("online",pill);

/* ---------- login offline (khusus Driver, hanya hash di perangkat sendiri) ---------- */
function sha(s){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(s)).then(function(b){return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,"0")}).join("")})}
if(F==="driver"&&W.crypto&&crypto.subtle){
  var _set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
    _set.apply(this,arguments);
    if(k==="sahabatku_session"&&this===localStorage&&W.__lg&&Date.now()-W.__lg.t<15000){
      try{var s=JSON.parse(v),lg=W.__lg;
        if(s&&s.role==="kurir"&&String(s.username||"").trim().toLowerCase()===lg.u){W.__lg=null;sha("sdoff:"+lg.u+":"+lg.p).then(function(h){_set.call(localStorage,"sd_off_cred",JSON.stringify({u:lg.u,h:h,s:v}))})}}catch(e){}
    }
  };
  W.sdOffLogin=function(u,p){
    W.__lg={u:u,p:p,t:Date.now()};
    if(navigator.onLine!==false)return false;
    var c;try{c=JSON.parse(ls("sd_off_cred")||"null")}catch(e){c=null}
    if(!c||c.u!==u)return false;
    sha("sdoff:"+u+":"+p).then(function(h){
      if(h===c.h){ls("sahabatku_session",c.s);location.reload()}
      else{W.toast&&toast("Username & Password salah!");var b=$("btn-login-submit");b&&(b.disabled=false)}
    });
    return true;
  };
}

/* ---------- gambar (logo nota / layar login): disimpan di cache perangkat ---------- */
var IMGK="sd_img:";
function ikey(u){return IMGK+String(u).slice(-48)}
function cacheImg(url){
  if(!url)return Promise.resolve("");
  if(/^data:/.test(url))return Promise.resolve(url);
  var c=ls(ikey(url));if(c)return Promise.resolve(c);
  return fetch(url).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){
    return new Promise(function(ok,no){var fr=new FileReader();fr.onload=function(){ok(fr.result)};fr.onerror=no;fr.readAsDataURL(b)})
  }).then(function(d){if(d.length<450000)ls(ikey(url),d);return d}).catch(function(){return url});
}
var logoImg=null,logoSrc="";
function logoNota(){
  var u=um().logoNota,dt=um().logoNotaData||"";
  if(!u){if(logoSrc){logoImg=null;logoSrc="";W.__sdLogoVer=(W.__sdLogoVer||0)+1}return}
  var key=u+"|"+dt.length;if(key===logoSrc)return;logoSrc=key;
  var setImg=function(src){var im=new Image();if(!/^data:/.test(src))im.crossOrigin="anonymous";im.onload=function(){if(logoSrc!==key)return;logoImg=im;W.__sdLogoVer=(W.__sdLogoVer||0)+1;W.__ndSegarkan&&W.__ndSegarkan()};im.onerror=function(){if(logoSrc===key)logoSrc=""};im.src=src};
  var src=dt||ls(ikey(u));
  if(src)setImg(src);else cacheImg(u).then(setImg);
}
W.__drawLogoNota=function(ctx,x,y,u){
  var im=logoImg;if(!im||!im.naturalWidth)return;
  var s=u(52),px=x+u(18),py=y+u(30);
  ctx.save();ctx.fillStyle="#fff";ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(px,py,s,s,u(12));else ctx.rect(px,py,s,s);
  ctx.fill();ctx.clip();
  /* gambar persegi mengisi bingkai penuh; gambar lama yang memanjang tetap utuh */
  var rasio=im.naturalWidth/im.naturalHeight,r=(rasio>.9&&rasio<1.12?Math.max:Math.min)(s/im.naturalWidth,s/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;
  ctx.drawImage(im,px+(s-w)/2,py+(s-h)/2,w,h);ctx.restore();
};
function loginImgs(){
  var u=um(),hero=D.querySelector("#screen-login .lg-hero-img"),lg=D.querySelector("#screen-login .lg-logo img");
  function swap(el,url){
    if(!el)return;if(el.__d===undefined)el.__d=el.getAttribute("src");
    if(!url){if(el.getAttribute("src")!==el.__d)el.setAttribute("src",el.__d);return}
    var c=ls(ikey(url));
    if(c){if(el.getAttribute("src")!==c)el.setAttribute("src",c)}
    else cacheImg(url).then(function(s){if(el.__want===url&&s)el.setAttribute("src",s)});
    el.__want=url;
  }
  swap(hero,F==="driver"?u.heroDriver:u.heroOps);
  swap(lg,F==="driver"?u.logoDriver:u.logoOps);
  D.documentElement.classList.toggle("lg-static",u.animHero==="diam");
}
/* ---------- ucapan ulang tahun (isi bisa diubah dari Pusat Kontrol) ---------- */
var BD_DEF={judul:"HAPPY BIRTHDAY!",sub:"SPECIAL DAY \u2022 SAHABATKU GROUP",pesan:"Selamat ulang tahun! \ud83c\udf82\nSegenap keluarga besar Sahabatku Group mengucapkan selamat ulang tahun. Semoga di usia yang baru ini, senantiasa diberikan kesehatan, kebahagiaan, kelancaran rezeki, serta kesuksesan dalam setiap langkah.\nTerima kasih telah menjadi bagian dari perjalanan Sahabatku. Tetap semangat, terus bertumbuh, dan terus menjadi pribadi yang memberikan manfaat bagi sesama."};
function ultahFix(ov){
  var c=cfg.ultah||{};
  if(c.aktif===false){ov.remove();return}
  if(ov.__fx)return;ov.__fx=1;
  var h=ov.querySelector(".bd-hd h2"),p=ov.querySelector(".bd-hd p"),tx=ov.querySelector(".bd-tx"),nm=ov.querySelector(".bd-nm"),age=ov.querySelector(".bd-age");
  var nama=nm?nm.textContent.trim():"",umur=age?(age.textContent.match(/\d+/)||[""])[0]:"";
  if(c.judul&&h)h.textContent=c.judul;
  if(c.sub&&p)p.textContent=c.sub;
  if(c.pesan&&tx){var ps=String(c.pesan).replace(/\{nama\}/g,nama).replace(/\{umur\}/g,umur).split(/\n+/).filter(Boolean);tx.innerHTML=ps.map(function(s,i){return"<p>"+(i===0?"<b>"+esc(s)+"</b>":esc(s))+"</p>"}).join("")}
}
new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var a=ms[i].addedNodes;for(var j=0;j<a.length;j++){var n=a[j];if(n.nodeType===1&&n.classList&&n.classList.contains("bd-ov"))ultahFix(n)}}}).observe(D.documentElement,{childList:true,subtree:true});
/* ---------- ucapan hari besar (otomatis, dikontrol dari Pusat Kontrol) ---------- */
var HB=[["tahunbaru","01-01","Tahun Baru","\ud83c\udf86","Selamat Tahun Baru! Semoga tahun ini membawa rezeki, kesehatan, dan semangat baru untuk kita semua."],
 ["buruh","05-01","Hari Buruh","\ud83d\udcaa","Selamat Hari Buruh! Terima kasih atas kerja keras dan dedikasi seluruh keluarga Sahabatku."],
 ["kartini","04-21","Hari Kartini","\ud83c\udf38","Selamat Hari Kartini! Terus semangat berkarya dan menginspirasi."],
 ["pancasila","06-01","Hari Lahir Pancasila","\ud83c\uddee\ud83c\udde9","Selamat Hari Lahir Pancasila! Mari terus menjaga persatuan dan kebersamaan."],
 ["kemerdekaan","08-17","Hari Kemerdekaan RI","\ud83c\uddee\ud83c\udde9","Dirgahayu Republik Indonesia! Merdeka! Semoga Sahabatku terus melaju bersama Indonesia."],
 ["sumpah","10-28","Hari Sumpah Pemuda","\u270a","Selamat Hari Sumpah Pemuda! Semangat muda untuk terus bergerak dan berkarya."],
 ["pahlawan","11-10","Hari Pahlawan","\ud83c\udf96\ufe0f","Selamat Hari Pahlawan! Terima kasih kepada semua pahlawan di jalanan, kurir Sahabatku."],
 ["guru","11-25","Hari Guru","\ud83d\udcda","Selamat Hari Guru! Terima kasih atas ilmu dan bimbingannya."],
 ["ibu","12-22","Hari Ibu","\ud83d\udc90","Selamat Hari Ibu! Terima kasih untuk kasih sayang dan doa yang tak pernah putus."],
 ["natal","12-25","Hari Natal","\ud83c\udf84","Selamat Hari Natal bagi yang merayakan. Semoga damai dan sukacita menyertai kita semua."]];
function wibDate(){var d=new Date(Date.now()+7*36e5);return d.toISOString().slice(0,10)}
function hbList(){
  var h=cfg.hariBesar||{},off=h.nonaktif||{},today=wibDate(),md=today.slice(5),out=[];
  if(h.aktif===false)return out;
  HB.forEach(function(x){if(x[1]===md&&!off[x[0]]){var o=(h.edit||{})[x[0]]||{};out.push({id:x[0]+"-"+today.slice(0,4),nama:o.nama||x[2],emoji:x[3],pesan:o.pesan||x[4]})}});
  (h.custom||[]).forEach(function(c){if(c&&c.aktif!==false&&c.tgl&&(c.tgl===today||(c.tgl.length===5&&c.tgl===md)))out.push({id:"c"+c.id+"-"+today,nama:c.nama||"Hari Besar",emoji:"\ud83c\udf89",pesan:c.pesan||""})});
  return out;
}
function hbShow(){
  if(!sess()||$("hb-ov"))return;
  var list=hbList().filter(function(x){return ls("sd_hb_"+x.id)!=="1"});
  if(!list.length)return;
  var x=list[0];ls("sd_hb_"+x.id,"1");
  var o=D.createElement("div");o.id="hb-ov";o.className="sd-lock hb";
  o.innerHTML='<div class="hb-bx"><div class="hb-em">'+x.emoji+'</div><small>SAHABATKU GROUP</small><h3>Selamat '+esc(x.nama)+'</h3><p>'+esc(x.pesan)+'</p><button type="button">Terima kasih</button></div>';
  o.querySelector("button").onclick=function(){o.remove();hbShow()};
  D.body.appendChild(o);
}
/* ---------- jalan pintas (menu tekan-lama ikon aplikasi; bisa diseret ke layar utama HP) ---------- */
var PINTAS={
  driver:[["screen-nota","Buat Nota"],["screen-riwayat","Riwayat Nota"],["screen-rekap","Rekap Kerja"],["screen-mitra","Mitra"],["screen-ongkir","Cek Ongkir"],["screen-absensi-kurir","Jadwal Off & Absensi"],["screen-kurir-piket","Piket"],["screen-statistik","Statistik"],["screen-kurir-target","Target"],["screen-kurir-saving","Sahabatku Saving"],["screen-kurir-reward","Reward Kurir"],["screen-kas","Kas Tabungan"],["screen-jelajah-kedai","Jelajah Kedai"],["screen-kurir-sop","Informasi Sahabatku"],["screen-kurir-testimonial","Testimoni"],["screen-kehadiran","Absen Wajah"],["screen-pengaturan","Profil & Pengaturan"]],
  ops:[["screen-admin-order-deposit","Input Deposit"],["screen-kas","Kas Tabungan"],["screen-admin-ongkir#o","Ongkir"],["screen-admin-ongkir#w","Wilayah Ongkir"],["screen-admin-saving","Sahabatku Saving"],["screen-admin-reward","Reward Kurir"],["screen-admin-nota","Semua Nota Kurir"],["screen-admin-absensi","Absensi Kurir"],["screen-admin-mitra","Kelola Mitra"],["screen-admin-rekap","Rekap Monitoring"],["screen-admin-kurir","Data Akun Kurir"],["screen-admin-manajemen","Manajemen"],["screen-admin-status-pengajuan","Status Pengajuan"],["screen-admin-pusat","Pusat Kontrol"],["screen-admin-leader","Leader & Penilaian"],["screen-admin-calon-kurir","Calon Kurir"],["screen-admin-laporan","Laporan"],["screen-admin-kpi","KPI Kurir"],["screen-admin-tracking","Lacak Kurir"],["screen-admin-piket","Piket"],["screen-admin-testimonial","Testimoni"],["screen-admin-sop","SOP & Informasi"],["screen-admin-notifikasi","Notifikasi"],["screen-admin-mitra-data","Data Mitra"],["screen-admin-mitra-approval","Persetujuan Mitra"],["screen-admin-logaktivitas","Log Aktivitas"],["screen-pengaturan","Profil & Pengaturan"]]
};
var PINTAS_DEF={driver:["screen-nota","screen-riwayat"],ops:["screen-admin-order-deposit","screen-kas","screen-admin-ongkir#w","screen-admin-saving"]};
var PIN_OLD={"screen-admin-ongkir":"screen-admin-ongkir#w",nota:"screen-nota",riwayat:"screen-riwayat",rekap:"screen-rekap",mitra:"screen-mitra",ongkir:"screen-ongkir",absensi:"screen-absensi-kurir",saving:"screen-kurir-saving",reward:"screen-kurir-reward",deposit:"screen-admin-order-deposit",kas:"screen-kas"};
function pinCat(key){
  var base=PINTAS[key].slice();
  if(key==="ops"){menuOps().forEach(function(m){if(m[0]!=="screen-admin-ongkir"&&!base.some(function(x){return x[0]===m[0]}))base.push([m[0],m[1]])})}
  return base;
}
/* manajemen non-owner hanya mendapat pintasan menu yang memang boleh ia lihat */
function boleh(id){id=String(id).split("#")[0];var b=D.querySelectorAll('#screen-admin-dashboard [onclick*="\''+id+'\'"],#screen-admin-dashboard [data-go="'+id+'"]');return [].some.call(b,function(x){return !x.classList.contains("hidden")&&getComputedStyle(x).display!=="none"})}
W.sdPintasList=function(){
  var s=sess();if(!s)return[];
  var kurir=s.role==="kurir";if(!kurir&&s.role!=="owner"&&s.role!=="manajemen")return[];
  var key=kurir?"driver":"ops",cat=pinCat(key),sel=((cfg.pintas||{})[key]);
  if(!Array.isArray(sel))sel=PINTAS_DEF[key];
  var out=[];sel.forEach(function(id){id=PIN_OLD[id]||id;for(var i=0;i<cat.length;i++)if(cat[i][0]===id&&out.length<5&&(kurir||isOwner()||boleh(id))){out.push({id:id.replace(/^screen-/,""),label:cat[i][1],go:id});break}});
  return out;
};

/* ---------- penanda perubahan data profil kurir (Status Pengajuan & Data Akun Kurir) ---------- */
var DLAB={namaLengkap:"Nama Lengkap",nik:"NIK",tempatLahir:"Tempat Lahir",tanggalLahir:"Tanggal Lahir",noHpWa:"No. HP/WA",noHpKurir:"No. HP Kurir",alamatDomisili:"Alamat Domisili",pekerjaanLain:"Pekerjaan Lain",noBpjs:"No. BPJS",kelasBpjs:"Kelas BPJS",biayaBpjs:"Biaya BPJS",kontakDaruratNama:"Kontak Darurat",kontakDaruratNoHp:"No. Kontak Darurat",rekening:"Rekening / E-wallet"};
W.__diffProfil=function(p,u){
  p=p||{};u=u||{};var out=[];
  Object.keys(DLAB).forEach(function(k){
    if(!(k in p))return;
    var nv=p[k],ov=k==="namaLengkap"?(u.namaLengkap||u.nama):u[k];
    if(k==="rekening"){var a=JSON.stringify(nv||[]),b=JSON.stringify(ov||[]);if(a!==b)out.push({k:k,label:DLAB[k],o:(ov||[]).length?(ov||[]).length+" rekening":"-",n:(nv||[]).length?(nv||[]).length+" rekening":"-"});return}
    var o=String(ov==null?"":ov).trim(),n=String(nv==null?"":nv).trim();
    if(o!==n)out.push({k:k,label:DLAB[k],o:o||"-",n:n||"-"});
  });
  return out;
};
W.__diffHtml=function(d){
  if(!d||!d.length)return '<div class="sp-diff none">Tidak ada perbedaan data terdeteksi</div>';
  return '<div class="sp-diff"><div class="sp-diff-t"><i></i>'+d.length+' data berubah</div>'+d.map(function(x){return '<div class="sp-diff-r"><b>'+esc(x.label)+'</b><span class="o">'+esc(x.o)+'</span><em>\u2192</em><span class="n">'+esc(x.n)+'</span></div>'}).join("")+'</div>';
};
W.__diffText=function(key,item){
  try{var p=(W.getCloudProfilPendingList&&W.getCloudProfilPendingList()||{})[key];if(!p)return"";var d=W.__diffProfil(p,item);return d.length?" \u2022 "+d.slice(0,3).map(function(x){return x.label}).join(", ")+(d.length>3?" +"+(d.length-3):""):""}catch(e){return""}
};

/* ---------- model nota (template tampilan) ---------- */
var NOTA_TPL={
  bawaan:{n:"Biru Klasik",a:"#0058E6",b:"#14A0FF",t:"#ffffff",s:"rgba(255,255,255,0.85)",acc:"#0066FF"},
  hijau:{n:"Hijau Segar",a:"#047857",b:"#34D399",t:"#ffffff",s:"rgba(255,255,255,0.88)",acc:"#059669"},
  ungu:{n:"Ungu Modern",a:"#5B21B6",b:"#A78BFA",t:"#ffffff",s:"rgba(255,255,255,0.88)",acc:"#7C3AED"},
  oranye:{n:"Oranye Hangat",a:"#C2410C",b:"#FDBA74",t:"#ffffff",s:"rgba(255,255,255,0.9)",acc:"#EA580C"},
  merah:{n:"Merah Tegas",a:"#9F1239",b:"#FB7185",t:"#ffffff",s:"rgba(255,255,255,0.9)",acc:"#E11D48"},
  elegan:{n:"Gelap Elegan",a:"#0F172A",b:"#334155",t:"#FDE68A",s:"rgba(253,230,138,0.85)",acc:"#B45309"},
  minimal:{n:"Putih Minimal",a:"#FFFFFF",b:"#E2E8F0",t:"#0F172A",s:"#64748B",acc:"#0F172A"}
};
W.__nt=function(){var k=(cfg.notaTpl||"bawaan");return NOTA_TPL[k]||NOTA_TPL.bawaan};
function notaVars(){
  var c=W.__nt(),st=$("sd-nota-vars");
  var css=':root{--nota-a:'+c.a+';--nota-b:'+c.b+';--nota-t:'+c.t+';--nota-s:'+c.s+'}';
  if(!st){st=D.createElement("style");st.id="sd-nota-vars";D.head.appendChild(st)}
  if(st.textContent!==css)st.textContent=css;
}
/* ---------- akses menu per kategori manajemen (menyembunyikan menu) ---------- */
function slug(s){return String(s||"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")}
function aksesApply(){
  var s=sess(),cl=D.documentElement.classList;
  [].slice.call(cl).forEach(function(c){if(c.indexOf("sd-cat-")===0)cl.remove(c)});
  var cat=s&&s.role==="manajemen"&&!isOwner()?slug(s.kategori):"";
  if(cat)cl.add("sd-cat-"+cat);
  var css="",ak=cfg.akses||{};
  Object.keys(ak).forEach(function(k){(ak[k]||[]).forEach(function(tg2){css+='html.sd-cat-'+slug(k)+' [onclick*="'+tg2+'"],html.sd-cat-'+slug(k)+' #'+tg2+'{display:none!important}'})});
  var st=$("sd-akses");if(!css){st&&st.remove();return}
  if(!st){st=D.createElement("style");st.id="sd-akses";D.head.appendChild(st)}
  if(st.textContent!==css)st.textContent=css;
}
var KAT=["Head Operasional","HRD","Petugas Kemitraan","Korlap","Trainer","Leader"];
function menuOps(){
  var out=[],seen={};
  D.querySelectorAll("#screen-admin-dashboard .sd-row[onclick]").forEach(function(b){
    var m=(b.getAttribute("onclick")||"").match(/navigateTo\('([a-z0-9-]+)'\)/);if(!m||seen[m[1]])return;seen[m[1]]=1;
    var l=b.querySelector(".sd-row-t");out.push([m[1],(l?l.textContent:m[1]).replace(/\s+/g," ").trim()]);
  });
  return out;
}
/* ---------- navigasi: cek kunci/owner setelah pindah layar ---------- */
function hookNav(){
  var n=W.navigateTo;if(typeof n!=="function"||n.__pc)return;
  var w=function(){var r=n.apply(this,arguments);try{locks();owner();dcf();capWrap()}catch(e){}return r};w.__pc=1;W.navigateTo=w;
}

/* ---------- Pusat Kontrol (UI admin/owner, khusus OPS) ---------- */
var pkTab="siaran";
function tg(id,label,sub,on){return '<label class="pk-sw"><span class="pk-sw-t"><b>'+label+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</span><input type="checkbox" id="'+id+'"'+(on?' checked':'')+'><i></i></label>'}
function seg(id,opts,val){return '<div class="pk-seg" id="'+id+'" data-v="'+esc(val)+'">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" class="'+(o[0]===val?'on':'')+'">'+o[1]+'</button>'}).join("")+'</div>'}
function themes(id,val){
  var keys=["default"].concat(Object.keys(TEMA));
  return '<div class="pk-themes" id="'+id+'" data-v="'+esc(val||"default")+'">'+keys.map(function(k){
    var c=TEMA[k];return '<button type="button" data-v="'+k+'" class="'+((val||"default")===k?'on':'')+'"><i style="background:'+(c?'linear-gradient(135deg,'+c[0]+','+c[5]+')':'linear-gradient(135deg,#94a3b8,#e2e8f0)')+'"></i><span>'+(c?c[6]:'Bawaan')+'</span></button>'}).join("")+'</div>';
}
function inp(id,label,ph,v,max){return '<div class="pk-l">'+label+'</div><input class="pk-in" id="'+id+'" maxlength="'+(max||80)+'" placeholder="'+esc(ph||"")+'" value="'+esc(v||"")+'">'}
function card(ic,t,sub,body,tone){return '<section class="pk-card" data-tone="'+(tone||"")+'"><div class="pk-h"><span class="pk-ic"><i data-lucide="'+ic+'"></i></span><div><b>'+t+'</b><small>'+sub+'</small></div></div>'+body+'</section>'}

function imgField(id,label,hint,url,shape,prev){
  return '<div class="pk-img" data-id="'+id+'"><div class="pk-img-p '+(shape||"")+'">'+(url?'<img alt="" src="'+esc(prev||url)+'">':'<span>Bawaan</span>')+'</div><div class="pk-img-b"><b>'+label+'</b><small>'+hint+'</small><input type="hidden" id="'+id+'" value="'+esc(url||"")+'"><div class="pk-img-a"><button type="button" data-pick="'+id+'"><i data-lucide="image-plus"></i>Pilih gambar</button><button type="button" class="x" data-clear="'+id+'"'+(url?'':' hidden')+'>Pakai bawaan</button></div><em class="pk-img-s" id="'+id+'-s"></em></div></div>';
}
function hbRows(){
  var h=cfg.hariBesar||{},off=h.nonaktif||{};
  return HB.map(function(x){return tg("pk-hb-"+x[0],x[3]+" "+x[2],x[1].split("-").reverse().join("/")+" setiap tahun",!off[x[0]])}).join("");
}
function hbCustomRow(c){
  c=c||{};
  return '<div class="pk-hbc" data-id="'+esc(c.id||Date.now()+Math.floor(Math.random()*99))+'"><div class="pk-hbc-h"><input class="pk-in" data-f="nama" maxlength="40" placeholder="Nama hari besar (mis. Idul Fitri)" value="'+esc(c.nama||"")+'"><button type="button" class="pk-hbc-x" aria-label="Hapus"><i data-lucide="trash-2"></i></button></div><input class="pk-in" data-f="tgl" type="date" value="'+(c.tgl&&c.tgl.length===10?c.tgl:"")+'"><textarea class="pk-in" data-f="pesan" rows="2" maxlength="200" placeholder="Pesan ucapan...">'+esc(c.pesan||"")+'</textarea></div>';
}
function pintasBox(key,title,sel){
  var cat=pinCat(key),cur=(Array.isArray(sel)?sel:PINTAS_DEF[key]).map(function(x){return PIN_OLD[x]||x});
  return '<div class="pk-l">'+title+' <em class="pk-cnt" data-cnt="'+key+'">'+cur.length+'/5</em></div><div class="pk-pin" data-key="'+key+'">'+cat.map(function(c){return '<button type="button" data-id="'+c[0]+'" class="'+(cur.indexOf(c[0])>=0?'on':'')+'"><i data-lucide="check"></i>'+esc(c[1])+'</button>'}).join("")+'</div>';
}

var tplSemua=false;
/* ---------- warna nota (1-5 warna, gradasi) ---------- */
var WARNA=[["Bawaan model",[]],["Laut",["#0EA5E9","#2563EB"]],["Senja",["#F97316","#EC4899"]],["Zamrud",["#047857","#34D399"]],["Anggur",["#6D28D9","#DB2777"]],["Teal",["#0F766E","#22D3EE"]],["Ceri",["#BE123C","#FB7185"]],["Emas",["#92400E","#F59E0B"]],["Malam",["#0F172A","#334155","#6366F1"]],["Pelangi",["#F43F5E","#F59E0B","#10B981","#3B82F6"]],["Hitam",["#111111","#404040"]]];
var warnaState=[];
var HEX=/^#[0-9A-F]{6}$/i;
function warnaSah(){return warnaState.filter(function(x){return HEX.test(x)}).map(function(x){return x.toUpperCase()})}
function gradCss(a){return a.length?'linear-gradient(90deg,'+(a.length===1?[a[0],a[0]]:a).join(",")+')':'repeating-linear-gradient(45deg,#e2e8f0 0 8px,#f1f5f9 8px 16px)'}
function warnaBaris(){
  return warnaState.map(function(h,i){var ok=HEX.test(h);return '<div class="nw-row" data-i="'+i+'"><label class="nw-sw" style="background:'+(ok?h:'transparent')+'"><input type="color" value="'+(ok?h:'#2563eb')+'" aria-label="Pilih warna '+(i+1)+'"></label><input type="text" class="pk-in nw-hex" maxlength="7" autocapitalize="characters" spellcheck="false" placeholder="#FFFFFF" value="'+esc(h)+'"><button type="button" class="nw-x" aria-label="Hapus warna"><i data-lucide="x"></i></button></div>'}).join("")+
    (warnaState.length<5?'<button type="button" class="nw-add"><i data-lucide="plus"></i>Tambah warna</button>':'');
}
function warnaBox(){
  var w=(cfg.notaWarna&&!Array.isArray(cfg.notaWarna)?Object.values(cfg.notaWarna):cfg.notaWarna)||[];warnaState=w.slice(0,5);
  return '<div id="nw-box"><div class="pk-l">Warna nota</div><div class="nw-pre">'+WARNA.map(function(p,i){return '<button type="button" data-p="'+i+'"><i style="background:'+gradCss(p[1])+'"></i><span>'+p[0]+'</span></button>'}).join("")+'</div><div class="pk-l">Atur sendiri (kode hex, maks. 5 warna = gradasi)</div><div class="nw-bar"></div><div class="nw-list">'+warnaBaris()+'</div><small class="pk-hint">Warna berlaku untuk semua model selain Biru Klasik (bawaan tetap warna aslinya).</small></div>';
}
var nwT=0;
function warnaTanda(){
  var box=$("nw-box");if(!box)return;var w=warnaSah(),s=w.join();
  box.querySelector(".nw-bar").style.background=gradCss(w);
  [].forEach.call(box.querySelectorAll(".nw-pre button"),function(b){b.classList.toggle("on",WARNA[b.dataset.p][1].join()===s)});
}
/* pratinjau digambar ulang sekali setelah berhenti mengetik (tidak berulang) */
function warnaPratinjau(){
  clearTimeout(nwT);nwT=setTimeout(function(){var tp=$("pk-tpl");if(!tp)return;[].forEach.call(tp.querySelectorAll("img[data-th]"),function(im){im.removeAttribute("src")});tplGambar()},220);
}
function warnaBind(){
  var box=$("nw-box");if(!box)return;var list=box.querySelector(".nw-list");
  var isi=function(){list.innerHTML=warnaBaris();warnaTanda();warnaPratinjau();W.lucide&&lucide.createIcons()};
  box.onclick=function(e){
    var p=e.target.closest(".nw-pre button");if(p){warnaState=WARNA[p.dataset.p][1].slice();isi();return}
    var x=e.target.closest(".nw-x");if(x){warnaState.splice(+x.closest(".nw-row").dataset.i,1);isi();return}
    if(e.target.closest(".nw-add")){warnaState.push(warnaState.length?"#FFFFFF":"#2563EB");isi()}
  };
  box.oninput=function(e){
    var row=e.target.closest(".nw-row");if(!row)return;var i=+row.dataset.i,t=e.target,v=t.value.trim().toUpperCase();
    if(t.classList.contains("nw-hex")){v=v.replace(/[^0-9A-F]/g,"").slice(0,6);v=v?"#"+v:"";if(t.value!==v)t.value=v;
      }
    else{row.querySelector(".nw-hex").value=v}
    warnaState[i]=v;var ok=HEX.test(v);row.querySelector(".nw-sw").style.background=ok?v:"transparent";row.classList.toggle("salah",!ok);
    if(ok){if(t.type!=="color")row.querySelector("input[type=color]").value=v.toLowerCase();warnaTanda();warnaPratinjau()}
  };
  warnaTanda();
}
/* ---------- logo tersimpan di Drive ---------- */
function galeri(){
  var g=cfg.logoGaleri||[];if(!Array.isArray(g))g=Object.values(g);g=g.filter(function(x){return x&&x.u});
  var u=(cfg.umum||{}).logoNota;if(u&&!g.some(function(x){return x.u===u}))g=[{u:u,t:(cfg.umum||{}).logoNotaData||""}].concat(g);
  return g;
}
function galHtml(aktif){
  var g=galeri();if(!g.length)return '';
  return '<div class="pk-l">Logo tersimpan di Drive</div><div class="lg-gal">'+g.map(function(x){return '<div class="lg-it'+(x.u===aktif?' on':'')+'"><button type="button" class="lg-pakai" data-u="'+esc(x.u)+'"><img alt="Logo tersimpan" src="'+esc(x.t||x.u)+'"></button><button type="button" class="lg-hapus" data-u="'+esc(x.u)+'" aria-label="Hapus dari Drive"><i data-lucide="trash-2"></i></button></div>'}).join("")+'</div><small class="pk-hint">Ketuk gambar untuk memakainya lalu Simpan perubahan. Ikon tempat sampah menghapus gambar dari Drive juga.</small>';
}
function galSegar(){var el=$("pk-logo-gal"),inp=$("pk-img-nota");if(!el)return;el.innerHTML=galHtml(inp?inp.value:"");W.lucide&&lucide.createIcons()}
function patchCfg(obj){
  return fetch(DB+"/app_config.json",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(obj)}).then(function(r){if(!r.ok)throw new Error(r.status)});
}
function kecilkan(src){
  return new Promise(function(ok){var im=new Image();if(!/^data:/.test(src))im.crossOrigin="anonymous";
    im.onload=function(){try{var r=Math.min(1,200/Math.max(im.naturalWidth,im.naturalHeight)),c=D.createElement("canvas");c.width=Math.max(1,Math.round(im.naturalWidth*r));c.height=Math.max(1,Math.round(im.naturalHeight*r));c.getContext("2d").drawImage(im,0,0,c.width,c.height);var d=c.toDataURL("image/webp",.85);if(d.indexOf("image/webp")<0)d=c.toDataURL("image/png");ok(d)}catch(e){ok("")}};
    im.onerror=function(){ok("")};im.src=src});
}
function galBind(){
  var el=$("pk-logo-gal");if(!el)return;
  el.onclick=function(e){
    var p=e.target.closest(".lg-pakai"),h=e.target.closest(".lg-hapus"),st=$("pk-img-nota-s");
    if(p){var it=galeri().filter(function(x){return x.u===p.dataset.u})[0]||{};setImg("pk-img-nota",p.dataset.u,it.t||"");galSegar();st&&(st.textContent="Logo dipilih \u2014 tekan Simpan perubahan");return}
    if(!h)return;var u=h.dataset.u;
    var lanjut=function(ok){
      if(!ok)return;var d=W.__drv;h.disabled=true;st&&(st.textContent="Menghapus dari Drive...");
      (d&&d.hapusDrive?d.hapusDrive(u):Promise.resolve(false)).then(function(berhasil){
        if(!berhasil){h.disabled=false;st&&(st.textContent="Gagal menghapus di Drive, coba lagi saat sinyal stabil");return}
        var sisa=galeri().filter(function(x){return x.u!==u}),um2=Object.assign({},cfg.umum||{}),obj={logoGaleri:sisa};
        if(um2.logoNota===u){delete um2.logoNota;delete um2.logoNotaData;obj.umum=um2}
        return patchCfg(obj).then(function(){
          cfg.logoGaleri=sisa;if(obj.umum)cfg.umum=um2;ls(KEY,JSON.stringify(cfg));flat();apply();
          if($("pk-img-nota").value===u)setImg("pk-img-nota","");galSegar();st&&(st.textContent="Logo terhapus dari Drive \u2713");
        }).catch(function(){st&&(st.textContent="File di Drive terhapus, tetapi daftar belum tersimpan. Tekan Simpan perubahan.")});
      });
    };
    W.showConfirm?showConfirm("Hapus logo ini? File di Google Drive ikut terhapus.",{title:"Hapus logo",okText:"Ya, hapus"}).then(lanjut):lanjut(confirm("Hapus logo ini dari Drive?"));
  };
}
function tplPicker(val){
  var nd=W.NotaDesain;if(!nd)return '<div class="pk-empty">Memuat model nota\u2026 buka ulang tab ini.</div>';
  var list=nd.list.slice(),aktif=list.map(function(d){return d.k}).indexOf(val);if(aktif<0){val="bawaan";aktif=0}
  return '<div class="pk-tpl nd-grid'+(tplSemua?' semua':'')+'" id="pk-tpl" data-v="'+esc(val)+'">'+list.map(function(d,i){var lebih=i>=6&&d.k!==val;return '<button type="button" data-v="'+d.k+'" class="'+(d.k===val?'on':'')+(lebih?' lebih':'')+'"><span class="nd-th"><img alt="" data-th="'+d.k+'"></span><span>'+d.n+'</span></button>'}).join("")+'</div>'+
    '<button type="button" class="nd-more" id="nd-more">'+(tplSemua?'Tampilkan lebih sedikit':'Lihat semua ('+list.length+' model)')+'</button><div class="pk-l">Pratinjau model terpilih</div><div class="nd-big"><img id="nd-big" alt="Pratinjau model nota"></div><small class="pk-hint">Tekan Simpan perubahan agar model ini dipakai di aplikasi Driver dan OPS.</small>';
}
/* gambar contoh dibuat bertahap supaya layar tetap lancar */
function tplGambar(){
  var box=$("pk-tpl"),nd=W.NotaDesain;if(!box||!nd)return;
  var q=[].filter.call(box.querySelectorAll("img[data-th]"),function(im){return !im.src&&(tplSemua||!im.closest("button").classList.contains("lebih"))});
  (function next(){var im=q.shift();if(!im||!im.isConnected)return;im.src=nd.thumb(im.dataset.th,.55,warnaSah());setTimeout(next,16)})();
  var big=$("nd-big");big&&(big.src=nd.thumb(box.dataset.v,1.6,warnaSah()));
}
var hbState=[],hbEdit=null,akState={},akCat=KAT[0];
function fmtTgl(s){try{var d=new Date(s+"T00:00:00");return d.toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"})}catch(e){return s}}
function hbListHtml(){
  if(!hbState.length)return '<div class="pk-empty">Belum ada hari besar tambahan. Isi form di atas lalu tekan <b>Simpan ke daftar</b>.</div>';
  return hbState.map(function(c){return '<div class="pk-hbi'+(c.aktif===false?' off':'')+'" data-id="'+esc(c.id)+'"><div class="pk-hbi-i"><span>\ud83c\udf89</span></div><div class="pk-hbi-t"><b>'+esc(c.nama)+'</b><small>'+esc(fmtTgl(c.tgl))+'</small>'+(c.pesan?'<em>'+esc(c.pesan)+'</em>':'')+'</div><div class="pk-hbi-a"><label class="pk-mini"><input type="checkbox" data-hbon'+(c.aktif!==false?' checked':'')+'><i></i></label><button type="button" data-hbedit aria-label="Ubah"><i data-lucide="pencil-line"></i></button><button type="button" class="x" data-hbdel aria-label="Hapus"><i data-lucide="trash-2"></i></button></div></div>'}).join("");
}
function hbCard(){
  return '<div class="pk-hbf"><input class="pk-in" id="pk-hbf-n" maxlength="40" placeholder="Nama hari besar (mis. Idul Fitri)"><input class="pk-in" id="pk-hbf-d" type="date"><textarea class="pk-in" id="pk-hbf-p" rows="3" maxlength="200" placeholder="Pesan ucapan..."></textarea><div class="pk-hbf-b"><button type="button" class="pk-b2" id="pk-hbf-c" hidden>Batal</button><button type="button" class="pk-b1" id="pk-hbf-s"><i data-lucide="check"></i><span>Simpan ke daftar</span></button></div></div><div class="pk-l">Daftar tersimpan <em class="pk-cnt" id="pk-hbl-n">'+hbState.length+'</em></div><div id="pk-hbl">'+hbListHtml()+'</div>';
}
function hbRefresh(){var l=$("pk-hbl");if(l){l.innerHTML=hbListHtml();var n=$("pk-hbl-n");n&&(n.textContent=hbState.length);W.lucide&&lucide.createIcons()}}
function hbReset(){hbEdit=null;["pk-hbf-n","pk-hbf-d","pk-hbf-p"].forEach(function(i){var e=$(i);e&&(e.value="")});var s=$("pk-hbf-s");s&&(s.querySelector("span").textContent="Simpan ke daftar");var c=$("pk-hbf-c");c&&(c.hidden=true)}
function akHtml(){
  var hid=akState[akCat]||[],menus=menuOps();
  return '<div class="pk-akc">'+KAT.map(function(k){return '<button type="button" data-k="'+esc(k)+'" class="'+(k===akCat?'on':'')+'">'+esc(k)+'</button>'}).join("")+'</div><div class="pk-l">Menu yang boleh dilihat <em class="pk-cnt">'+(menus.length-hid.length)+'/'+menus.length+'</em></div><div class="pk-ak">'+menus.map(function(m){return '<label class="pk-sw"><span class="pk-sw-t"><b>'+esc(m[1])+'</b></span><input type="checkbox" data-m="'+m[0]+'"'+(hid.indexOf(m[0])<0?' checked':'')+'><i></i></label>'}).join("")+'</div><small class="pk-hint">Matikan menu untuk menyembunyikannya dari kategori ini. Menu yang memang tidak tersedia untuk kategori tersebut tetap tersembunyi.</small>';
}
function akRefresh(){var b=$("pk-akbox");if(b)b.innerHTML=akHtml()}
/* ---------- Wajib Update: otomatis (nomor tertinggi di Drive) atau pilih manual ---------- */
var upNo=[];
function upOpsi(sel){
  var l=upNo.slice();if(sel>0&&l.indexOf(sel)<0)l.push(sel);
  l.sort(function(a,b){return b-a});
  return (l.length?'':'<option value="0">Belum ada daftar dari Drive</option>')+l.map(function(n){return'<option value="'+n+'"'+(n===sel?' selected':'')+'>UPDATE'+(n<10?'0':'')+n+' (V1.'+(n<10?'0':'')+n+'-PRO)'+(n===W.SD_BUILD?' \u2022 terpasang':'')+'</option>'}).join("");
}
function upKartu(u){
  var mode=u.mode==="manual"?"manual":"auto",sel=+u.versi||0,wj=u.mode?!!u.wajib:+u.minBuild>0;
  return seg("pk-u-mode",[["auto","Otomatis (terbaru)"],["manual","Pilih manual"]],mode)+
    '<div id="pk-u-man"'+(mode==="manual"?'':' style="display:none"')+'><div class="pk-l">Versi yang dipakai</div><select class="pk-in" id="pk-u-ver">'+upOpsi(sel)+'</select>'+
    tg("pk-u-turun","Tawarkan juga bila versinya lebih rendah","Ditawarkan saja, tidak bisa dikunci",u.turun===true)+
    '<small class="pk-hint">Android menolak menimpa aplikasi dengan versi lebih lama. Untuk turun versi, pengguna harus mengunduh, menghapus aplikasi, lalu memasang ulang.</small></div>'+
    tg("pk-u-wajib","Wajib Update","Kunci aplikasi sampai versi yang lebih baru dipasang",wj)+
    '<small class="pk-hint">Otomatis: nomor tertinggi di Drive langsung ditawarkan. Manual: hanya nomor yang dipilih. Owner tidak pernah dikunci.</small>';
}
function upMuat(){
  var m=$("pk-u-mode");if(!m)return;
  m.addEventListener("click",function(){setTimeout(function(){var d=$("pk-u-man");d&&(d.style.display=m.dataset.v==="manual"?"":"none")},0)});
  W.__upDaftar&&Promise.all([W.__upDaftar("driver"),W.__upDaftar("ops")]).then(function(r){
    upNo=[];r[0].concat(r[1]).forEach(function(f){upNo.indexOf(f.no)<0&&upNo.push(f.no)});
    var s=$("pk-u-ver");s&&(s.innerHTML=upOpsi(+s.value||+((cfg.update||{}).versi)||0));
  }).catch(function(){});
}
function render(){
  var box=$("pusat-body");
  hbState=((cfg.hariBesar||{}).custom||[]).map(function(c){return Object.assign({},c)});akState=JSON.parse(JSON.stringify(cfg.akses||{}));hbEdit=null;if(!box)return;
  var a=cfg.pengumuman||{},m=cfg.pemeliharaan||{},f=cfg.fitur||{},u=cfg.update||{},U=cfg.umum||{},P=cfg.pesan||{},T=cfg.tema||{};
  var TG=[["semua","Semua"],["driver","Driver"],["ops","OPS"]];
  var pane=function(k,html){return '<div class="pk-pane" data-p="'+k+'"'+(pkTab===k?'':' hidden')+'>'+html+'</div>'};
  var tabs=[["siaran","Siaran","megaphone"],["driver","Driver","layout-grid"],["nota","Nota","receipt"],["tampilan","Tampilan","palette"],["ucapan","Ucapan","gift"],["pintas","Pintasan","link"],["akses","Akses","shield-alert"]];
  box.innerHTML=
   '<div class="pk-tabs">'+tabs.map(function(x){return '<button type="button" data-p="'+x[0]+'" class="'+(pkTab===x[0]?'on':'')+'"><i data-lucide="'+x[2]+'"></i><span>'+x[1]+'</span></button>'}).join("")+'</div>'+
   pane("siaran",
     card("megaphone","Pengumuman","Tampil di beranda aplikasi, bisa ditutup pengguna",
       tg("pk-a-on","Tampilkan pengumuman","",a.aktif)+'<div class="pk-l">Untuk</div>'+seg("pk-a-t",TG,a.target||"semua")+
       '<div class="pk-l">Jenis</div>'+seg("pk-a-k",[["info","Info"],["sukses","Kabar baik"],["peringatan","Penting"]],a.tipe||"info")+
       inp("pk-a-j","Judul","Contoh: Libur Lebaran",a.judul,60)+
       '<div class="pk-l">Isi pesan</div><textarea class="pk-in" id="pk-a-i" rows="3" maxlength="240" placeholder="Tulis pengumuman singkat...">'+esc(a.isi||"")+'</textarea>',"blue")+
     card("shield-alert","Mode Pemeliharaan","Mengunci aplikasi sementara. Owner/admin tidak terkunci",
       tg("pk-m-on","Aktifkan pemeliharaan","",m.aktif)+'<div class="pk-l">Untuk</div>'+seg("pk-m-t",TG,m.target||"semua")+
       '<div class="pk-l">Pesan</div><textarea class="pk-in" id="pk-m-p" rows="2" maxlength="200" placeholder="Aplikasi sedang diperbarui, mohon tunggu...">'+esc(m.pesan||"")+'</textarea>',"amber")+
     card("download","Wajib Update","Nomor versi dibaca dari file APK di folder Update (Drive)",upKartu(u),"rose"))+
   pane("driver",
     card("layout-grid","Menu Utama Driver","Tombol besar di beranda kurir",
       '<div class="pk-grid">'+QUICK.map(function(x){return tg("pk-f-"+x[0],x[1],"",f[x[0]]!==false)}).join("")+'</div>',"blue")+
     card("sliders-horizontal","Layanan Driver","Matikan menu yang belum ingin dipakai kurir",
       '<div class="pk-grid">'+FITUR.map(function(x){return tg("pk-f-"+x[0],x[1],"",f[x[0]]!==false)}).join("")+'</div><small class="pk-hint">Menu yang dimatikan langsung hilang dari beranda Driver pada saat aplikasi dibuka atau tersinkron.</small>',"green"))+
   pane("nota",
     card("receipt","Kepala & Kaki Nota","Teks pada nota yang dilihat dan dibagikan kurir",
       inp("pk-n-nama","Nama usaha","SAHABATKU DELIVERY",U.namaNota,40)+inp("pk-n-a","Alamat / lokasi","Jatibarang, Indramayu",U.alamat,60)+
       inp("pk-n-f1","Kalimat penutup","Terima kasih telah menggunakan jasa Sahabatku Delivery.",U.footer1,90)+
       inp("pk-n-f2","Ajakan order","Pastikan Selalu Order Melalui WhatsApp Resmi Kami:",U.footer2,90)+
       inp("pk-n-wa","Nomor WhatsApp resmi","0821-1845-415",U.waNota,30)+'<small class="pk-hint">Kosongkan kolom untuk memakai teks bawaan.</small>',"violet")+
     card("palette","Model Nota","Pilih tampilan nota. Berlaku di gambar, unduhan, dan pratinjau semua kurir",tplPicker(cfg.notaTpl||"bawaan")+warnaBox(),"violet")+
     card("image","Logo di Nota","Tampil di kepala nota (gambar & unduhan). Tersimpan di Drive (Reward Kurir > Logo Nota) dan di-cache di setiap perangkat",imgField("pk-img-nota","Logo nota","Disarankan gambar persegi, latar putih",U.logoNota,"sq",U.logoNotaData)+'<div id="pk-logo-gal">'+galHtml(U.logoNota)+'</div>',"blue")+
     card("send","Pesan Saat Nota Dibagikan","Teks yang ikut terkirim bersama gambar nota",
       '<div class="pk-l">Template pesan</div><textarea class="pk-in pk-mono" id="pk-p-t" rows="9" placeholder="Kosongkan untuk memakai pesan bawaan">'+esc(P.template||"")+'</textarea>'+
       '<div class="pk-chips"><button type="button" data-ins="{nota}">{nota}</button><button type="button" data-ins="{kurir}">{kurir}</button><button type="button" data-ins="{total}">{total}</button><button type="button" data-ins="{transfer}">{transfer}</button><button type="button" data-ins="{extra}">{extra}</button><button type="button" id="pk-p-def">Isi bawaan</button></div>'+
       '<div class="pk-l">Pratinjau</div><pre class="pk-prev" id="pk-p-prev"></pre>',"blue"))+
   pane("tampilan",
     card("palette","Warna Aplikasi Driver","Seluruh aplikasi Driver ikut berganti warna",themes("pk-t-d",T.driver),"green")+
     card("palette","Warna Aplikasi OPS","Seluruh aplikasi OPS ikut berganti warna",themes("pk-t-o",T.ops),"violet")+
     card("image","Layar Awal Login","Kosongkan untuk memakai gambar bawaan aplikasi",imgField("pk-img-hd","Gambar tengah Driver","Pengganti ilustrasi kurir (PNG/WebP transparan terbaik)",U.heroDriver)+imgField("pk-img-ho","Gambar tengah OPS","Pengganti ilustrasi manajemen",U.heroOps)+imgField("pk-img-ld","Logo atas Driver","Ikon di bagian atas layar login Driver",U.logoDriver,"sq")+imgField("pk-img-lo","Logo atas OPS","Ikon di bagian atas layar login OPS",U.logoOps,"sq")+'<div class="pk-l">Gerak gambar tengah</div>'+seg("pk-anim",[["melayang","Melayang"],["diam","Diam"]],U.animHero||"melayang"),"rose")+
     card("file-text","Teks Layar Login","Kalimat kecil di bawah judul dan di kaki halaman login",
       inp("pk-l-d","Subjudul login Driver","Aplikasi Driver \u2022 khusus akun kurir",U.loginSubDriver,60)+inp("pk-l-o","Subjudul login OPS","Aplikasi OPS \u2022 khusus akun manajemen",U.loginSubOps,60)+inp("pk-l-f","Teks kaki login","\u00a9 2026 Sahabatku Delivery \u2022 Jatibarang",U.footerLogin,70),"amber"))+
   pane("ucapan",
     card("gift","Ucapan Ulang Tahun","Muncul otomatis di hari ulang tahun pemilik akun",
       tg("pk-bd-on","Tampilkan ucapan ulang tahun","",(cfg.ultah||{}).aktif!==false)+
       inp("pk-bd-j","Judul","HAPPY BIRTHDAY!",(cfg.ultah||{}).judul,40)+inp("pk-bd-s","Subjudul","SPECIAL DAY \u2022 SAHABATKU GROUP",(cfg.ultah||{}).sub,60)+
       '<div class="pk-l">Isi ucapan (satu paragraf per baris)</div><textarea class="pk-in" id="pk-bd-p" rows="6" placeholder="Kosongkan untuk memakai ucapan bawaan. Bisa pakai {nama} dan {umur}.">'+esc((cfg.ultah||{}).pesan||"")+'</textarea>',"rose")+
     card("party-popper","Ucapan Hari Besar","Muncul otomatis sekali pada tanggalnya untuk semua pengguna",
       tg("pk-hb-on","Aktifkan ucapan hari besar","",(cfg.hariBesar||{}).aktif!==false)+'<div class="pk-l">Hari besar nasional (otomatis tiap tahun)</div><div class="pk-grid1">'+hbRows()+'</div>',"amber")+
     card("calendar-heart","Hari Besar Tambahan","Untuk hari raya yang tanggalnya berubah tiap tahun (Idul Fitri, Idul Adha, Imlek, dll)",hbCard(),"violet"))+
   pane("pintas",
     card("link","Jalan Pintas Aplikasi","Menu yang muncul saat ikon aplikasi ditekan lama. Seret ke layar utama HP untuk pintasan langsung (maks. 5)",
       pintasBox("driver","Aplikasi Driver",(cfg.pintas||{}).driver)+pintasBox("ops","Aplikasi OPS (owner/admin)",(cfg.pintas||{}).ops)+'<small class="pk-hint">Cara memakai: tekan lama ikon Sahabatku di layar HP, lalu seret pintasan yang diinginkan ke layar utama. Perubahan tersinkron saat aplikasi dibuka.</small>',"green"))+
   pane("akses",card("shield-alert","Hak Akses Menu OPS","Atur menu yang tampil untuk setiap kategori manajemen",'<div id="pk-akbox">'+akHtml()+'</div>',"rose"))+
   '<div class="pk-meta">'+(cfg.meta&&cfg.meta.ts?'Terakhir disimpan oleh <b>'+esc(cfg.meta.by||"-")+'</b> \u2022 '+new Date(cfg.meta.ts).toLocaleString("id-ID",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}):'Belum pernah disimpan')+'</div>'+
   '<div class="pk-bar"><button type="button" class="pk-b2" onclick="sdPusatMuat()">Muat ulang</button><button type="button" class="pk-b1" id="pk-save" onclick="sdPusatSimpan()">Simpan perubahan</button></div>';
  function bindGroup(sel){box.querySelectorAll(sel).forEach(function(s){s.onclick=function(e){var b=e.target.closest("button");if(!b)return;s.dataset.v=b.dataset.v;s.querySelectorAll("button").forEach(function(x){x.classList.toggle("on",x===b)})}})}
  bindGroup(".pk-seg");bindGroup(".pk-themes");bindGroup(".pk-tpl");upMuat();
  box.querySelector(".pk-tabs").onclick=function(e){var b=e.target.closest("button");if(!b)return;pkTab=b.dataset.p;box.querySelectorAll(".pk-tabs button").forEach(function(x){x.classList.toggle("on",x===b)});box.querySelectorAll(".pk-pane").forEach(function(p){p.hidden=p.dataset.p!==pkTab});if(pkTab==="nota")setTimeout(tplGambar,30)};
  var ta=$("pk-p-t");
  function prev(){var tp=ta.value.trim()?ta.value:TPL_DEF;$("pk-p-prev").textContent=fillTpl(tp,{notaNum:"NT-20261221-0007",kurir:"Budi Santoso",total:125000,rekening:[{jenis:"BCA",nomor:"1234567890",pemilik:"Budi Santoso"}]},"")}
  ta.oninput=prev;prev();
  box.querySelectorAll("[data-ins]").forEach(function(b){b.onclick=function(){var s=ta.selectionStart||ta.value.length;ta.value=ta.value.slice(0,s)+b.dataset.ins+ta.value.slice(ta.selectionEnd||s);ta.focus();prev()}});
  $("pk-p-def").onclick=function(){ta.value=TPL_DEF.replace(/\\n/g,"\n");prev()};
  bindPusat(box);
  var tp=$("pk-tpl");if(tp){tp.addEventListener("click",function(){setTimeout(function(){var b=$("nd-big");b&&W.NotaDesain&&(b.src=W.NotaDesain.thumb(tp.dataset.v,1.6,warnaSah()))},0)});
    $("nd-more").onclick=function(){tplSemua=!tplSemua;tp.classList.toggle("semua",tplSemua);this.textContent=tplSemua?"Tampilkan lebih sedikit":"Lihat semua ("+W.NotaDesain.list.length+" model)";tplGambar()};
    if(pkTab==="nota")setTimeout(tplGambar,60)}
  warnaBind();galBind();
  W.lucide&&lucide.createIcons();
}

function setImg(id,url,prev){
  var inp=$(id);if(!inp)return;inp.value=url||"";
  var wrap=inp.closest(".pk-img"),p=wrap.querySelector(".pk-img-p"),src=prev||url;
  p.innerHTML=src?'<img alt="" src="'+esc(src)+'">':'<span>Bawaan</span>';
  wrap.querySelector("[data-clear]").hidden=!url;
}
function prepImg(file,maxSide){
  return new Promise(function(ok,no){
    var u=URL.createObjectURL(file),im=new Image();
    im.onload=function(){
      var r=Math.min(1,maxSide/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.max(1,Math.round(im.naturalWidth*r)),h=Math.max(1,Math.round(im.naturalHeight*r));
      var c=D.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);URL.revokeObjectURL(u);
      var d=c.toDataURL("image/webp",.82);if(d.indexOf("image/webp")<0)d=c.toDataURL("image/png");
      ok(d);
    };
    im.onerror=function(){URL.revokeObjectURL(u);no(new Error("Gambar tidak bisa dibaca"))};
    im.src=u;
  });
}
/* atur potongan logo 1:1: geser & perbesar, hasilnya persis seperti yang terlihat di bingkai */
function cropLogo(file){
  return new Promise(function(ok,no){
    var url=URL.createObjectURL(file),im=new Image();
    im.onerror=function(){URL.revokeObjectURL(url);no(new Error("Gambar tidak bisa dibaca"))};
    im.onload=function(){
      var iw=im.naturalWidth,ih=im.naturalHeight,OUT=400,fit=Math.min(OUT/iw,OUT/ih),fill=Math.max(OUT/iw,OUT/ih),sc=fill,dx=0,dy=0;
      /* gambar besar diperkecil sekali agar geser & zoom tetap ringan */
      var src=im,k=Math.min(1,1600/Math.max(iw,ih));if(k<1){src=D.createElement("canvas");src.width=Math.round(iw*k);src.height=Math.round(ih*k);src.getContext("2d").drawImage(im,0,0,src.width,src.height)}
      var ov=D.createElement("div");ov.className="cr-ov";
      ov.innerHTML='<div class="cr-box" role="dialog" aria-label="Atur logo"><b>Atur logo nota</b><small>Geser gambar, lalu perbesar atau perkecil. Yang ada di dalam bingkai itulah yang tampil di nota.</small><div class="cr-stage"><canvas width="'+OUT+'" height="'+OUT+'"></canvas></div><input type="range" class="cr-zoom" min="0" max="1000" aria-label="Perbesar"><div class="cr-chips"><button type="button" data-z="fill">Penuhi bingkai</button><button type="button" data-z="fit">Tampilkan utuh</button></div><div class="cr-pre"><canvas width="104" height="104"></canvas><div><b>'+esc(um().namaNota||"SAHABATKU DELIVERY")+'</b><span>'+esc(um().alamat||"Jatibarang, Indramayu")+'</span></div></div><div class="cr-act"><button type="button" class="cr-no">Batal</button><button type="button" class="cr-ya">Pakai logo</button></div></div>';
      D.body.appendChild(ov);
      var cv=ov.querySelector(".cr-stage canvas"),c=cv.getContext("2d"),mini=ov.querySelector(".cr-pre canvas").getContext("2d"),rg=ov.querySelector(".cr-zoom");
      var min=fit*.8,max=fill*5,keSlider=function(){return Math.round(1000*Math.log(sc/min)/Math.log(max/min))},antre=0;
      var batas=function(){var w=iw*sc,h=ih*sc,mx=Math.abs(w-OUT)/2,my=Math.abs(h-OUT)/2;dx=Math.max(-mx,Math.min(mx,dx));dy=Math.max(-my,Math.min(my,dy))};
      var gambar=function(){antre=0;var w=iw*sc,h=ih*sc;c.fillStyle="#fff";c.fillRect(0,0,OUT,OUT);c.imageSmoothingQuality="high";c.drawImage(src,(OUT-w)/2+dx,(OUT-h)/2+dy,w,h);mini.clearRect(0,0,104,104);mini.drawImage(cv,0,0,104,104)};
      var segar=function(){batas();if(!antre)antre=requestAnimationFrame(gambar)};
      var zoom=function(v){sc=Math.max(min,Math.min(max,v));rg.value=keSlider();segar()};
      var pts={},jarak=0;
      cv.onpointerdown=function(e){pts[e.pointerId]=[e.clientX,e.clientY];jarak=0;try{cv.setPointerCapture(e.pointerId)}catch(x){}};
      cv.onpointermove=function(e){var p=pts[e.pointerId];if(!p)return;var ids=Object.keys(pts),skala=OUT/cv.getBoundingClientRect().width;
        if(ids.length===1){dx+=(e.clientX-p[0])*skala;dy+=(e.clientY-p[1])*skala;pts[e.pointerId]=[e.clientX,e.clientY];segar()}
        else{pts[e.pointerId]=[e.clientX,e.clientY];var a=pts[ids[0]],b=pts[ids[1]],j=Math.hypot(a[0]-b[0],a[1]-b[1]);if(jarak)zoom(sc*j/jarak);jarak=j}};
      cv.onpointerup=cv.onpointercancel=function(e){delete pts[e.pointerId];jarak=0};
      rg.oninput=function(){sc=min*Math.pow(max/min,rg.value/1000);segar()};
      var tutup=function(hasil){ov.remove();URL.revokeObjectURL(url);ok(hasil)};
      ov.__close=function(){tutup(null)};
      ov.querySelector(".cr-no").onclick=ov.__close;
      ov.querySelector(".cr-ya").onclick=function(){cancelAnimationFrame(antre);gambar();var d=cv.toDataURL("image/webp",.86);if(d.indexOf("image/webp")<0)d=cv.toDataURL("image/png");tutup(d)};
      ov.querySelector(".cr-chips").onclick=function(e){var z=e.target.dataset.z;if(!z)return;dx=dy=0;zoom(z==="fill"?fill:fit)};
      rg.value=keSlider();gambar();
    };
    im.src=url;
  });
}
function upImg(data,name){
  var d=W.__drv;if(!d||!d.UP)return Promise.reject(new Error("Modul unggah belum siap"));
  var mime=data.slice(5,data.indexOf(";"))||"image/webp";
  return fetch(d.UP,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({folderId:d.FOLDER.reward,subFolder:"Logo Nota",fileName:name+(mime==="image/png"?".png":".webp"),mimeType:mime,base64:data.split(",")[1]||""})})
   .then(function(r){return r.text()}).then(function(tx){var j;try{j=JSON.parse(tx)}catch(e){throw new Error("Script belum di-deploy versi terbaru")}if(!j.success||!j.url)throw new Error(j.error||"Script menolak");return j.url});
}
function pickImg(id){
  var d=W.__drv,st=$(id+"-s");
  if(!d||!d.pilihFile){W.toast&&toast("Fitur unggah belum siap, coba lagi sebentar");return}
  d.pilihFile(false).then(function(fs){
    var f=fs&&fs[0];if(!f)return;
    var big=(id==="pk-img-hd"||id==="pk-img-ho");
    st.textContent="Memproses gambar...";
    return (id==="pk-img-nota"?cropLogo(f):prepImg(f,big?760:360)).then(function(data){
      if(!data){st.textContent="";return}
      setImg(id,"",data);st.textContent="Mengunggah ke Drive...";
      return upImg(data,id.replace("pk-img-","")+"_"+Date.now()).then(function(url){
        ls(ikey(url),data);setImg(id,url,data);st.textContent="Tersimpan di Drive \u2713  \u2014 tekan Simpan perubahan";
        if(id==="pk-img-nota")return kecilkan(data).then(function(t){
          var g=[{u:url,t:t,ts:Date.now()}].concat(galeri().filter(function(x){return x.u!==url})).slice(0,8);cfg.logoGaleri=g;galSegar();
          return patchCfg({logoGaleri:g}).catch(function(){});
        });
      });
    });
  }).catch(function(e){st.textContent="Gagal: "+(e&&e.message||"unggah gagal");setImg(id,$(id).value||"",null)});
}
function bindHbc(){
  D.querySelectorAll("#pk-hbc-list .pk-hbc-x").forEach(function(b){b.onclick=function(){var r=b.closest(".pk-hbc");r&&r.remove()}});
}

function bindMore(box){
  var s=$("pk-hbf-s");
  if(s)s.onclick=function(){
    var n=val("pk-hbf-n"),d=val("pk-hbf-d"),p=$("pk-hbf-p").value.trim();
    if(!n||!d){W.toast&&toast("Nama dan tanggal wajib diisi","warning");return}
    if(hbEdit){hbState=hbState.map(function(c){return c.id===hbEdit?Object.assign({},c,{nama:n,tgl:d,pesan:p}):c})}
    else hbState.push({id:String(Date.now()),nama:n,tgl:d,pesan:p,aktif:true});
    hbState.sort(function(a,b){return String(a.tgl).localeCompare(String(b.tgl))});
    hbReset();hbRefresh();W.toast&&toast("Masuk ke daftar. Tekan Simpan perubahan untuk menerapkan.","success");
  };
  var c=$("pk-hbf-c");if(c)c.onclick=hbReset;
  var l=$("pk-hbl");
  if(l)l.onclick=function(e){
    var row=e.target.closest(".pk-hbi");if(!row)return;var id=row.dataset.id;
    if(e.target.closest("[data-hbdel]")){hbState=hbState.filter(function(x){return x.id!==id});hbRefresh();return}
    if(e.target.closest("[data-hbedit]")){var it=hbState.filter(function(x){return x.id===id})[0];if(!it)return;hbEdit=id;$("pk-hbf-n").value=it.nama;$("pk-hbf-d").value=it.tgl;$("pk-hbf-p").value=it.pesan||"";$("pk-hbf-s").querySelector("span").textContent="Perbarui di daftar";$("pk-hbf-c").hidden=false;$("pk-hbf-n").scrollIntoView({block:"center",behavior:"smooth"})}
  };
  if(l)l.onchange=function(e){var inp=e.target.closest("[data-hbon]");if(!inp)return;var row=inp.closest(".pk-hbi"),id=row.dataset.id;hbState.forEach(function(x){if(x.id===id)x.aktif=inp.checked});row.classList.toggle("off",!inp.checked)};
  var ak=$("pk-akbox");
  if(ak){
    ak.onclick=function(e){var b=e.target.closest(".pk-akc button");if(!b)return;akCat=b.dataset.k;akRefresh()};
    ak.onchange=function(e){var inp=e.target.closest("[data-m]");if(!inp)return;var h=akState[akCat]||[],m=inp.dataset.m;h=h.filter(function(x){return x!==m});if(!inp.checked)h.push(m);if(h.length)akState[akCat]=h;else delete akState[akCat];var cnt=ak.querySelector(".pk-cnt");if(cnt){var tot=ak.querySelectorAll("[data-m]").length;cnt.textContent=(tot-(akState[akCat]||[]).length)+"/"+tot}};
  }
}
function bindPusat(box){
  bindMore(box);
  box.querySelectorAll("[data-pick]").forEach(function(b){b.onclick=function(){pickImg(b.dataset.pick)}});
  box.querySelectorAll("[data-clear]").forEach(function(b){b.onclick=function(){setImg(b.dataset.clear,"");b.dataset.clear==="pk-img-nota"&&galSegar();var s=$(b.dataset.clear+"-s");s&&(s.textContent="Akan memakai gambar bawaan setelah disimpan")}});
  box.querySelectorAll(".pk-pin").forEach(function(g){g.onclick=function(e){
    var b=e.target.closest("button");if(!b)return;var on=g.querySelectorAll("button.on").length;
    if(!b.classList.contains("on")&&on>=5){W.toast&&toast("Maksimal 5 jalan pintas","warning");return}
    b.classList.toggle("on");var c=box.querySelector('[data-cnt="'+g.dataset.key+'"]');c&&(c.textContent=g.querySelectorAll("button.on").length+"/5");
  }});
  var add=$("pk-hbc-add");if(add)add.onclick=function(){$("pk-hbc-list").insertAdjacentHTML("beforeend",hbCustomRow());bindHbc();W.lucide&&lucide.createIcons()};
  bindHbc();
}
function val(id){var e=$(id);return e?e.value.trim():""}
function chk(id){var e=$(id);return !!(e&&e.checked)}
function sv(id){var e=$(id);return e?e.dataset.v:""}
W.sdPusatMuat=function(){fetchCfg(true).then(function(){render();W.toast&&toast("Data terbaru dimuat","info")})};
W.sdPusatSimpan=function(){
  var s=sess(),mt=chk("pk-m-on");
  var upM=sv("pk-u-mode")==="manual"?"manual":"auto",upV=+(($("pk-u-ver")||{}).value)||0,upW=chk("pk-u-wajib");
  if(upM==="manual"&&!upV){W.toast&&toast("Pilih nomor versinya dulu");return}
  /* minBuild tetap diisi agar aplikasi versi lama (belum mengenal mode ini) ikut terkunci bila wajib */
  var minB=upW?(upM==="manual"?upV:(upNo.length?Math.max.apply(null,upNo):+((cfg.update||{}).minBuild)||0)):0;
  var old=cfg.pengumuman||{};
  var aId=old.id,ch=old.judul!==val("pk-a-j")||old.isi!==val("pk-a-i")||!!old.aktif!==chk("pk-a-on");
  if(ch||!aId)aId=Date.now();
  var umum={};
  [["alamat","pk-n-a"],["namaNota","pk-n-nama"],["footer1","pk-n-f1"],["footer2","pk-n-f2"],["waNota","pk-n-wa"],["loginSubDriver","pk-l-d"],["loginSubOps","pk-l-o"],["footerLogin","pk-l-f"]].forEach(function(x){var v=val(x[1]);if(v)umum[x[0]]=v});
  [["logoNota","pk-img-nota"],["logoDriver","pk-img-ld"],["logoOps","pk-img-lo"],["heroDriver","pk-img-hd"],["heroOps","pk-img-ho"]].forEach(function(x){var v=val(x[1]);if(v)umum[x[0]]=v});
  if(sv("pk-anim")==="diam")umum.animHero="diam";
  var pilihan=umum.logoNota?galeri().filter(function(x){return x.u===umum.logoNota})[0]:null;
  var hbOff={};HB.forEach(function(x){if(!chk("pk-hb-"+x[0]))hbOff[x[0]]=true});
  var pin={};D.querySelectorAll(".pk-pin").forEach(function(g){pin[g.dataset.key]=[].map.call(g.querySelectorAll("button.on"),function(b){return b.dataset.id})});
  var tema={};var td=sv("pk-t-d"),to=sv("pk-t-o");if(td&&td!=="default")tema.driver=td;if(to&&to!=="default")tema.ops=to;
  var next={
    pengumuman:{aktif:chk("pk-a-on"),target:sv("pk-a-t"),tipe:sv("pk-a-k"),judul:val("pk-a-j"),isi:val("pk-a-i"),id:aId},
    pemeliharaan:{aktif:mt,target:sv("pk-m-t"),pesan:val("pk-m-p")},
    fitur:{},update:{mode:upM,versi:upM==="manual"?upV:0,wajib:upW,turun:chk("pk-u-turun"),minBuild:minB},umum:umum,tema:tema,
    pesan:{template:$("pk-p-t")?$("pk-p-t").value.trim():""},
    ultah:{aktif:chk("pk-bd-on"),judul:val("pk-bd-j"),sub:val("pk-bd-s"),pesan:$("pk-bd-p")?$("pk-bd-p").value.trim():""},
    hariBesar:{aktif:chk("pk-hb-on"),nonaktif:hbOff,custom:hbState},notaTpl:sv("pk-tpl")||"bawaan",akses:akState,notaWarna:warnaSah(),logoGaleri:galeri().slice(0,8),
    pintas:pin,
    meta:{by:(s&&s.nama)||"Owner",ts:Date.now()}
  };
  FITUR.concat(QUICK).forEach(function(x){next.fitur[x[0]]=chk("pk-f-"+x[0])});
  var risky=(mt&&!(cfg.pemeliharaan||{}).aktif)||(minB>(+((cfg.update||{}).minBuild)||0))||(next.fitur.qnota===false&&(cfg.fitur||{}).qnota!==false);
  var go=function(){
    var b=$("pk-save");b&&(b.disabled=true,b.textContent="Menyimpan...");
    /* salinan logo ikut disimpan di pengaturan: Driver & OPS langsung menampilkannya tanpa mengunduh dari Drive */
    var logoU=umum.logoNota,logoD=logoU?(logoU===(cfg.umum||{}).logoNota&&(cfg.umum||{}).logoNotaData||""):"";
    var siap=!logoU||logoD?Promise.resolve(logoD):kecilkan(ls(ikey(logoU))||(pilihan&&pilihan.t)||logoU);
    siap.then(function(dt){if(dt)umum.logoNotaData=dt;return fetch(DB+"/app_config.json",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(next)})}).then(function(r){
      if(!r.ok)throw new Error(r.status);return r.json();
    }).then(function(){cfg=next;ls(KEY,JSON.stringify(cfg));flat();apply();W.toast&&toast("Pengaturan berhasil disimpan dan langsung berlaku di aplikasi","success");render()}).catch(function(e){
      W.toast&&toast("Gagal menyimpan ("+(e&&e.message||"jaringan")+"). Periksa koneksi atau Rules Firebase untuk node app_config.","warning");
      var b=$("pk-save");b&&(b.disabled=false,b.textContent="Simpan perubahan");
    });
  };
  if(risky&&W.showConfirm)showConfirm("Perubahan ini akan langsung berlaku untuk pengguna aplikasi (mis. pemeliharaan, wajib update, atau menu utama dimatikan). Lanjutkan?",{title:"Konfirmasi",okText:"Ya, simpan"}).then(function(ok){ok&&go()});
  else go();
};
W.sdPusatOpen=function(){
  if(!isOwner()){W.toast&&toast("Menu Pusat Kontrol hanya untuk owner/admin.","warning");return}
  if(typeof W.navigateTo==="function")W.navigateTo("screen-admin-pusat");
  render();fetchCfg(true).then(function(){var a=D.activeElement;if(!a||a.tagName==="BODY"||!/INPUT|TEXTAREA/.test(a.tagName))render()});
};

function init(){
  hookNav();owner();apply();pill();
  setTimeout(function(){hookNav();apply()},1800);
  setTimeout(fetchCfg,900);
  setInterval(function(){if(!D.hidden)fetchCfg(true)},240000);
  D.addEventListener("visibilitychange",function(){if(!D.hidden){fetchCfg();apply()}});
  W.addEventListener("storage",function(e){if(e.key==="sahabatku_session")apply()});
  W.addEventListener("load",function(){setTimeout(apply,600)});
}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",init);else init();
})();
