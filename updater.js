/* Pembaruan aplikasi dari folder Update di Drive (nomor versi diambil dari nama file: UPDATE10, dst).
   Pengaturan di Pusat Kontrol:
     auto   : nomor tertinggi di Drive dianggap pembaruan.
     manual : hanya nomor yang dipilih; bila lebih rendah dari yang terpasang, hanya ditawarkan
              (Android tidak bisa menimpa dengan versi lama, jadi tidak pernah dikunci). */
const D=document,W=window,BUILD=10,APP=W.SD_FLAVOR||"",LS="sd_apk_list",LS_TURUN="sd_up_turun";
const p2=n=>String(n).padStart(2,"0"),vlabel=n=>"V1."+p2(n)+"-PRO";
const cocok=(n,app)=>{n=String(n||"").toLowerCase();return app==="driver"?n.indexOf("driver")>=0:app==="ops"?n.indexOf("ops")>=0&&n.indexOf("driver")<0:!0};
const nomor=n=>{const m=String(n||"").match(/UPDATE\s*[-_]?(\d+)/i);return m?+m[1]:0};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const C=W.Capacitor,native=!!(C&&C.isNativePlatform&&C.isNativePlatform());
const plug=()=>C&&(C.Plugins&&C.Plugins.SdUpdate||C.registerPlugin&&C.registerPlugin("SdUpdate"))||null;
const mb=n=>(n/1048576).toFixed(1)+" MB";
const tgl=t=>{try{return new Date(t).toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Jakarta"})}catch{return""}};
const unduhUrl=id=>["https://drive.usercontent.google.com/download?id="+id+"&export=download&confirm=t","https://drive.google.com/uc?export=download&id="+id+"&confirm=t"];
let daftar=[],sudahCek=!1,busy=!1,terakhir=0,popShown="";
try{daftar=JSON.parse(localStorage.getItem(LS)||"[]")||[]}catch{}

/* ---------- daftar file di Drive ---------- */
async function ambilDaftar(app){
  const UP=W.__drv&&W.__drv.UP;
  const d=await(await fetch(UP,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"daftarApk",app})})).json();
  if(!d||!d.success)throw new Error("gagal");
  return(d.files||[]).filter(x=>cocok(x.name,app)).map(x=>({...x,no:nomor(x.name)})).filter(x=>x.no>0).sort((a,b)=>b.no-a.no||b.at-a.at);
}
async function ambil(paksa){
  if(!native){daftar=[],sudahCek=!0;segar();return}
  if(!paksa&&Date.now()-terakhir<45e3)return;
  terakhir=Date.now();
  try{daftar=await ambilDaftar(APP),sudahCek=!0;try{localStorage.setItem(LS,JSON.stringify(daftar))}catch{}}catch{}
  segar();
}

/* ---------- menentukan pembaruan ---------- */
const atur=()=>{try{return JSON.parse(localStorage.getItem("sd_cfg_v1")||"{}").update||{}}catch{return{}}};
function sasaran(){
  const u=atur();
  if(u.mode==="manual"&&+u.versi>0)return daftar.find(x=>x.no===+u.versi)||null;
  return daftar[0]||null;
}
const baru=()=>{const t=sasaran();return t&&t.no>BUILD?t:null};
const turun=()=>{const u=atur(),t=sasaran();return u.mode==="manual"&&u.turun&&t&&t.no<BUILD?t:null};
/* dipakai layar "Update Wajib": hanya bila file penggantinya memang ada dan bisa dipasang */
W.__upWajib=()=>{const u=atur(),t=baru();if(!t)return!1;try{if((JSON.parse(localStorage.getItem("sahabatku_session")||"null")||{}).role==="owner")return!1}catch{}return u.mode?!!u.wajib:+u.minBuild>BUILD};
W.__upDaftar=ambilDaftar;

/* ---------- tampilan ---------- */
const css=D.createElement("style");
css.textContent=`
.up-ov{position:fixed;inset:0;z-index:9999;background:rgba(2,6,23,.62);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center}
.um-box{width:100%;max-width:440px;max-height:92vh;display:flex;flex-direction:column;background:#fff;color:#0f172a;border-radius:28px 28px 0 0;overflow:hidden;box-shadow:0 -18px 50px rgba(2,6,23,.35);animation:umIn .32s cubic-bezier(.2,.9,.3,1)}
@keyframes umIn{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
.dark .um-box{background:#131c30;color:#eef2ff}
.um-hero{position:relative;flex:none;padding:22px 20px 20px;color:#fff;background:linear-gradient(135deg,var(--sd-primary,#1d4ed8),var(--sd-primary-2,#3b82f6));overflow:hidden}
.um-hero:before,.um-hero:after{content:"";position:absolute;border-radius:99px;background:rgba(255,255,255,.12)}.um-hero:before{width:150px;height:150px;right:-44px;top:-62px}.um-hero:after{width:80px;height:80px;right:56px;bottom:-48px}
.um-ic{width:50px;height:50px;border-radius:17px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.3);display:flex;align-items:center;justify-content:center;margin-bottom:12px}
.um-ic svg{width:25px;height:25px}
.um-hero h4{margin:0;font-size:18px;font-weight:900;line-height:1.25}.um-hero p{margin:3px 0 0;font-size:11.5px;opacity:.85}
.um-x{position:absolute;z-index:2;top:14px;right:14px;width:32px;height:32px;border:0;border-radius:99px;background:rgba(255,255,255,.2);color:#fff;font-size:15px}
.um-body{padding:16px 18px calc(18px + env(safe-area-inset-bottom,0px));overflow:auto}
.um-ver{display:flex;align-items:center;gap:8px}
.um-ver div{flex:1;text-align:center;padding:10px 6px;border-radius:16px;background:rgba(148,163,184,.13)}
.um-ver small{display:block;font-size:9.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#94a3b8}
.um-ver b{display:block;margin-top:2px;font-size:13.5px;font-weight:900}
.um-ver div.n{background:rgba(16,185,129,.14);color:#059669}.dark .um-ver div.n{color:#6ee7b7}
.um-ver i{font-style:normal;color:#94a3b8;font-weight:900}
.um-meta{margin-top:8px;text-align:center;font-size:10.5px;color:#94a3b8;word-break:break-all}
.um-list{margin:12px 0 0;padding:0;list-style:none}
.um-list li{display:flex;gap:9px;padding:5px 0;font-size:12px;line-height:1.4}
.um-list li:before{content:"\\2713";flex:none;width:17px;height:17px;border-radius:99px;background:rgba(16,185,129,.16);color:#059669;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center}
.um-warn{margin-top:12px;padding:11px 13px;border-radius:14px;background:rgba(245,158,11,.13);border:1px solid rgba(245,158,11,.3);font-size:11.5px;line-height:1.45}
.um-st{margin-top:10px;min-height:0;font-size:11.5px;font-weight:700;text-align:center}
.um-bar{height:9px;border-radius:99px;background:rgba(148,163,184,.25);overflow:hidden;margin-top:8px}.um-bar i{display:block;height:100%;width:0;border-radius:99px;background:linear-gradient(90deg,#10b981,var(--sd-primary,#2563eb));transition:width .25s}
.um-bar.ind i{width:40%;animation:umBar 1.1s infinite ease-in-out}@keyframes umBar{0%{margin-left:-40%}100%{margin-left:100%}}
.um-btn{width:100%;margin-top:12px;padding:14px;border:0;border-radius:16px;font-size:13px;font-weight:900;color:#fff;background:linear-gradient(135deg,var(--sd-primary,#2563eb),var(--sd-primary-2,#0ea5e9));box-shadow:0 10px 20px -10px rgba(37,99,235,.8)}
.um-btn.s{background:none;box-shadow:none;color:#94a3b8;margin-top:4px;padding:11px}
.sd-nav-i.has-up:after{content:"";position:absolute;top:9px;left:calc(50% + 7px);width:10px;height:10px;border-radius:99px;background:#ef4444;border:2px solid var(--sd-surface,#fff)}`;
D.head.appendChild(css);

const IKON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14"/></svg>';
const lapisan=()=>D.getElementById("up-ov");
function catatan(f){
  const n=String(f.desc||"").split(/\r?\n/).map(s=>s.replace(/^[\s\-\u2022*]+/,"").trim()).filter(Boolean).slice(0,6);
  return n.length?n:["Penyempurnaan tampilan dan performa aplikasi"];
}
function gambar(o,st){
  if(!D.body.contains(o))return;
  st=st||{};
  const n=baru(),t=n||turun(),lama=!n&&!!t,wajib=W.__upWajib();
  const judul=t?(lama?"Versi "+vlabel(t.no)+" dipilih":"Pembaruan tersedia"):!sudahCek&&!daftar.length?"Memeriksa pembaruan\u2026":"Aplikasi sudah terbaru";
  const sub=t?(lama?"Admin memilih versi di bawah versi Anda":wajib?"Wajib dipasang untuk melanjutkan":"Aplikasi "+(APP==="ops"?"OPS":"Driver")+" Sahabatku"):"Versi terpasang "+vlabel(BUILD);
  let isi='<div class="um-ver"><div><small>Terpasang</small><b>'+vlabel(BUILD)+"</b></div>"+(t?'<i>\u2192</i><div class="n"><small>'+(lama?"Dipilih":"Terbaru")+"</small><b>"+vlabel(t.no)+"</b></div>":"")+"</div>";
  if(t){
    isi+='<div class="um-meta">'+[t.size?mb(t.size):"",tgl(t.at),esc(t.name)].filter(Boolean).join(" \u2022 ")+"</div>";
    if(lama)isi+='<div class="um-warn"><b>Android tidak bisa menimpa dengan versi lebih lama.</b><br>1. Unduh APK-nya (tersimpan di folder Download).<br>2. Hapus aplikasi ini.<br>3. Buka APK dari folder Download untuk memasang.<br>Data di server aman; Anda hanya perlu login lagi.</div><button type="button" class="um-btn" data-a="lama">Unduh '+vlabel(t.no)+"</button>";
    else{
      isi+='<ul class="um-list">'+catatan(t).map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>";
      isi+='<div class="um-st">'+esc(st.t||"")+'</div><div class="um-bar'+(st.ind?" ind":"")+'" style="'+(st.show?"":"display:none")+'"><i style="width:'+(st.p||0)+'%"></i></div>';
      if(st.izin)isi+='<button type="button" class="um-btn" data-a="izin">Izinkan pemasangan, lalu kembali</button>';
      if(st.pasang)isi+='<button type="button" class="um-btn" data-a="pasang">Pasang sekarang</button>';
      else if(!busy)isi+='<button type="button" class="um-btn" data-a="dl">'+(st.t?"Ulangi unduhan":"Unduh &amp; pasang")+"</button>";
    }
  }
  if(!busy&&!(t&&!lama&&wajib))isi+='<button type="button" class="um-btn s" data-a="x">'+(t?"Nanti saja":"Tutup")+"</button>";
  o.innerHTML='<div class="um-box" role="dialog" aria-modal="true"><div class="um-hero">'+(busy?"":'<button type="button" class="um-x" data-a="x" aria-label="Tutup">\u2715</button>')+'<div class="um-ic">'+IKON+"</div><h4>"+judul+"</h4><p>"+sub+'</p></div><div class="um-body">'+isi+"</div></div>";
}
function status(o,t,p,ind){
  const s=o.querySelector(".um-st"),b=o.querySelector(".um-bar");
  s&&(s.textContent=t);
  b&&(b.style.display="",b.classList.toggle("ind",!!ind),b.firstChild.style.width=(p||0)+"%");
}
function buka(){
  lapisan()&&!busy&&lapisan().remove();
  if(lapisan())return;
  const o=D.createElement("div");o.id="up-ov",o.className="up-ov";
  o.__close=()=>{busy||o.remove()};
  o.addEventListener("click",e=>{if(e.target===o)return o.__close();aksi(e,o)});
  D.body.appendChild(o),gambar(o),ambil(!0).then(()=>!busy&&gambar(o));
}
async function aksi(e,o){
  const b=e.target.closest("[data-a]");if(!b)return;
  const a=b.dataset.a,P=plug();
  if(a==="x")return o.__close();
  if(a==="lama"){const t=turun();t&&W.open(unduhUrl(t.id)[1],native?"_system":"_blank");return}
  if(busy&&a!=="pasang")return;
  if(a==="izin"){try{await P.izin()}catch{}return}
  if(a==="pasang"){
    try{
      if((await P.canInstall()).ok!=="1")return gambar(o,{t:"Izinkan dulu pemasangan dari aplikasi ini, lalu tekan Pasang lagi.",izin:1,pasang:1});
      await P.install();
    }catch(x){W.toast&&W.toast("Gagal membuka pemasang: "+(x&&x.message||x))}
    return;
  }
  if(a!=="dl")return;
  const n=baru();if(!n)return;
  if(!native||!P){W.open(unduhUrl(n.id)[1],"_blank");return}
  busy=!0,gambar(o,{t:"Menyiapkan unduhan\u2026",show:1,ind:1});
  let h=null;
  try{h=await P.addListener("prog",d=>{const t=+d.total,dn=+d.done;t>0?status(o,"Mengunduh\u2026 "+mb(dn)+" / "+mb(t),Math.round(dn/t*100)):status(o,"Mengunduh\u2026 "+mb(dn),0,1)})}catch{}
  try{
    await P.download({urls:unduhUrl(n.id)}),busy=!1,h&&h.remove&&h.remove();
    if((await P.canInstall()).ok!=="1")return gambar(o,{t:"Unduhan selesai. Izinkan pemasangan dari aplikasi ini terlebih dulu.",izin:1,pasang:1,show:1,p:100});
    gambar(o,{t:"Unduhan selesai, membuka pemasang\u2026",pasang:1,show:1,p:100}),await P.install();
  }catch(x){busy=!1,h&&h.remove&&h.remove(),gambar(o,{t:"Gagal: "+String(x&&x.message||x).replace(/^Unduhan gagal:\s*/,"")+". Coba lagi."})}
}

/* ---------- baris di menu Profil, titik merah, dan jendela otomatis ---------- */
W.__upDot=()=>{const n=baru()||turun();D.querySelectorAll('.sd-nav-i[data-nav="sistem"]').forEach(b=>b.classList.toggle("has-up",!!n))};
function label(){const e=D.getElementById("app-version-label");e&&e.textContent!==vlabel(BUILD)&&(e.textContent=vlabel(BUILD))}
function baris(){
  label(),W.__upDot();
  const row=D.getElementById("ph-update");if(!row)return;
  row.__up||(row.__up=1,row.addEventListener("click",buka));
  const n=baru(),l=turun();
  row.classList.toggle("has-new",!!n);
  const sub=row.querySelector(".ph-sub"),t=n?"Update tersedia: "+vlabel(n.no)+(n.size?" \u00b7 "+mb(n.size):"")+" \u2014 ketuk untuk pasang":l?"Admin memilih "+vlabel(l.no)+" \u2014 ketuk untuk melihat":"Aplikasi sudah versi terbaru";
  sub&&sub.textContent!==t&&(sub.textContent=t);
}
W.__phUp=baris;
/* sekali tiap pembukaan aplikasi; versi lebih lama cukup sekali per pilihan agar tidak berulang */
function otomatis(){
  const n=baru(),l=n?null:turun(),t=n||l;
  if(!t||lapisan()||busy)return;
  const kunci=t.id+":"+t.no;
  if(popShown===kunci)return;
  if(l){try{if(localStorage.getItem(LS_TURUN)===kunci)return;localStorage.setItem(LS_TURUN,kunci)}catch{}}
  popShown=kunci,buka();
}
function segar(){
  baris(),W.__sdKunci&&W.__sdKunci();
  const o=lapisan();o&&!busy&&!o.classList.contains("sdk-ov")&&gambar(o);
  sudahCek&&otomatis();
}
/* pengaturan Pusat Kontrol berubah saat aplikasi terbuka */
let jejak=JSON.stringify(atur());
setInterval(()=>{const j=JSON.stringify(atur());j!==jejak&&(jejak=j,popShown="",ambil(!0))},3e3);

W.SD_BUILD=BUILD;
const nav=W.navigateTo;
if(typeof nav=="function"&&!nav.__up){const w=function(id){const r=nav.apply(this,arguments);return id==="screen-pengaturan"&&(setTimeout(baris,150),ambil()),r};w.__up=1,W.navigateTo=w}
label();
setTimeout(()=>{segar(),ambil(!0)},2500),setInterval(()=>{D.hidden||ambil()},6e5);
D.addEventListener("visibilitychange",()=>{D.hidden||ambil()});
setTimeout(W.__upDot,300),W.sdUpdateBuka=buka;
