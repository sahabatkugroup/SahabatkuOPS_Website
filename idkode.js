/* Kode ID tetap untuk kurir (KR-001), mitra (MT-001), dan kedai Jelajah (KD-001).
   - OPS memberi kode otomatis berurutan; bisa diubah manual dengan mengetuk kode.
   - Kode menempel pada data, bukan pada nama. Bila nama/username diganti, riwayat lama
     ikut diselaraskan ke nama baru sehingga tidak "hilang". */
import{getApps,getApp,initializeApp}from"./fb.js";
import{getDatabase,ref,get,update,onValue,runTransaction}from"./fb.js";

const cfg={apiKey:"AIzaSyDweL8xXcOu6ZODYzCa1KpqZVPLH5Ocijk",authDomain:"aplikasi-sahabatkugroup.firebaseapp.com",databaseURL:"https://aplikasi-sahabatkugroup-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"aplikasi-sahabatkugroup",storageBucket:"aplikasi-sahabatkugroup.firebasestorage.app",messagingSenderId:"323288632862",appId:"1:323288632862:web:57f12fbb5b18ad0fbd680f"};
const W=window,D=document,LS="sd_kode_v1",OPS=W.SD_FLAVOR==="ops";
const AWAL={k:"KR",m:"MT",d:"KD"},NAMA={k:"Kurir",m:"Mitra",d:"Kedai"};
const data={k:null,m:null,d:null};
let db=null,simpanan={k:{},m:{},d:{}};
try{simpanan=Object.assign(simpanan,JSON.parse(localStorage.getItem(LS)||"{}"))}catch{}

const sesi=()=>{try{return JSON.parse(localStorage.getItem("sahabatku_session")||"null")}catch{return null}};
const kelola=()=>{const s=sesi();return OPS&&!!s&&(s.role==="owner"||s.role==="manajemen")};
const rapi=v=>String(v??"").trim();
const kecil=v=>rapi(v).toLowerCase().replace(/\s+/g," ");
const uKey=u=>rapi(u).toLowerCase().replace(/[.#$\[\]\/\s]/g,"_");
const esc=v=>rapi(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const toast=t=>W.toast&&W.toast(t);
const jalur=(t,id)=>t==="k"?"users/"+id:t==="m"?"mitra/"+id:"kedai_list/"+id;
const dbJenis=t=>t==="d"?W.__jel&&W.__jel.db:db;

/* ---------- simpanan di HP (hanya kode & nama, tanpa data rahasia) ---------- */
function ingat(t){
  const o={};
  Object.entries(data[t]||{}).forEach(([id,x])=>{x&&x.kode&&(o[id]=[x.kode,x.nama||""])});
  simpanan[t]=o;
  try{localStorage.setItem(LS,JSON.stringify(simpanan))}catch{}
}
const daftar=t=>{
  if(data[t])return Object.entries(data[t]).map(([id,x])=>({id,kode:x&&x.kode,nama:x&&x.nama}));
  return Object.entries(simpanan[t]||{}).map(([id,v])=>({id,kode:v[0],nama:v[1]}));
};

/* ---------- pemberian kode otomatis (khusus OPS) ---------- */
const angka=(kode,p)=>{const m=new RegExp("^"+p+"-(\\d+)$").exec(rapi(kode));return m?+m[1]:0};
const bentuk=(p,n)=>p+"-"+String(n).padStart(3,"0");
let sibuk=!1,ulang=!1;
async function beriKode(){
  if(!kelola())return;
  if(sibuk){ulang=!0;return}
  sibuk=!0;
  try{
    for(const t of["k","m","d"]){
      const isi=data[t],basis=dbJenis(t);
      if(!isi||!basis)continue;
      const p=AWAL[t],pakai=new Set,kurang=[];
      Object.entries(isi).filter(([,x])=>x&&x.nama)
        .sort((a,b)=>rapi(a[1].tglGabung||a[1].createdAt).localeCompare(rapi(b[1].tglGabung||b[1].createdAt))||a[0].localeCompare(b[0]))
        .forEach(([id,x])=>{const k=rapi(x.kode);k&&!pakai.has(k)?pakai.add(k):kurang.push([id,x])});
      const patch={};
      if(kurang.length){
        let tertinggi=0;pakai.forEach(k=>tertinggi=Math.max(tertinggi,angka(k,p)));
        let mulai=tertinggi;
        /* nomor yang pernah dipakai tidak dipakai lagi walau datanya sudah dihapus */
        try{const r=await runTransaction(ref(db,"kode_urut/"+p),v=>Math.max(+v||0,tertinggi)+kurang.length);mulai=r.snapshot.val()-kurang.length}catch{}
        kurang.forEach(([id,x])=>{
          let k;do k=bentuk(p,++mulai);while(pakai.has(k));pakai.add(k);
          patch[id+"/kode"]=k;
        });
      }
      /* catat nama saat ini sebagai acuan bila kelak diganti */
      if(t!=="d")Object.entries(isi).forEach(([id,x])=>{x&&x.nama&&!x.jejak&&(patch[id+"/jejak"]=t==="k"?{n:x.nama,u:x.username||""}:{n:x.nama})});
      if(Object.keys(patch).length)await update(ref(basis,t==="k"?"users":t==="m"?"mitra":"kedai_list"),patch);
    }
  }catch(e){console.warn("kode ID:",e&&e.message||e)}
  sibuk=!1,ulang&&(ulang=!1,jadwal())
}

/* ---------- selaraskan riwayat bila nama / username berubah ---------- */
const KUNCI_NAMA=["kurirNama","namaKurir","kurirTukar","namaKurirTukar"],KUNCI_USER=["kurirUsername","usernameKurir"];
const NODE_KURIR=["nota","absensi_sahabatku","jadwal_off","pengajuan","riwayat_pengajuan","log_mitra","mitra","calon_mitra","perubahan_mitra","hapus_trx_mitra","nota_edit_requests","testimonials","reward_klaim","piket_jadwal","piket_konfirmasi","piket_tukar"];
const NODE_MITRA=["log_mitra","hapus_trx_mitra","perubahan_mitra","menu_pengajuan"];

function telusuri(v,path,aturan,patch,dalam){
  if(!v||typeof v!=="object"||dalam>5)return;
  for(const[k,x]of Object.entries(v)){
    const p=path+"/"+k,baru=aturan.nilai(k,x,path);
    if(baru!==void 0){patch[p]=baru;continue}
    telusuri(x,p,aturan,patch,dalam+1);
  }
}
async function selaraskanKurir(id,x){
  const lamaN=rapi(x.jejak.n),lamaU=rapi(x.jejak.u),baruN=rapi(x.nama),baruU=rapi(x.username);
  const lain=Object.entries(data.k).filter(([i,o])=>i!==id&&o&&o.role==="kurir").map(([,o])=>o);
  /* bila nama/username lama masih dipakai orang lain, jangan disentuh (bisa tertukar) */
  const gantiN=lamaN&&baruN&&lamaN!==baruN&&!lain.some(o=>kecil(o.nama)===kecil(lamaN));
  const gantiU=lamaU&&baruU&&lamaU!==baruU&&!lain.some(o=>kecil(o.username)===kecil(lamaU));
  const patch={};
  if(gantiN||gantiU){
    for(const node of NODE_KURIR){
      const v=(await get(ref(db,node))).val();
      if(!v)continue;
      const piket=node.indexOf("piket_")===0;
      telusuri(v,node,{nilai(k,val){
        if(typeof val!=="string")return;
        if(gantiN&&kecil(val)===kecil(lamaN)&&(KUNCI_NAMA.includes(k)||k==="nama"&&(piket||node==="jadwal_off")))return baruN;
        if(gantiU&&kecil(val)===kecil(lamaU)&&(KUNCI_USER.includes(k)||k==="username"&&piket))return baruU;
      }},patch,0);
      /* jadwal piket memakai username sebagai kunci */
      if(gantiU&&piket)pindahKunci(v,node,lamaU,baruU,patch,0);
    }
    if(gantiN){
      const kas=(await get(ref(db,"kas_tabungan"))).val()||{};
      Object.entries(kas).forEach(([bln,b])=>{b&&b.bayar&&b.bayar[id]&&(patch["kas_tabungan/"+bln+"/bayar/"+id+"/nama"]=baruN)});
    }
    if(gantiU&&uKey(lamaU)!==uKey(baruU)){
      for(const j of["peserta","pengajuan","trx","tarik","ttd"]){
        const a=(await get(ref(db,"saving/"+j+"/"+uKey(lamaU)))).val();
        if(a===null||a===void 0)continue;
        if((await get(ref(db,"saving/"+j+"/"+uKey(baruU)))).val()!==null)continue;
        a&&typeof a==="object"&&a.username&&(a.username=baruU);
        patch["saving/"+j+"/"+uKey(baruU)]=a;patch["saving/"+j+"/"+uKey(lamaU)]=null;
      }
    }
  }
  patch["users/"+id+"/jejak"]={n:baruN,u:baruU};
  await update(ref(db),patch);
  const jml=Object.keys(patch).length-1;
  jml&&toast("Riwayat "+baruN+" diselaraskan ke nama baru");
}
function pindahKunci(v,path,lama,baru,patch,dalam){
  if(!v||typeof v!=="object"||dalam>4)return;
  for(const[k,x]of Object.entries(v)){
    if(kecil(k)===kecil(lama)&&!v[baru]){
      const isi=JSON.parse(JSON.stringify(x));
      isi&&typeof isi==="object"&&isi.username&&(isi.username=baru);
      /* perubahan di dalam kunci lama digabung ke kunci baru */
      Object.keys(patch).filter(p=>p.indexOf(path+"/"+k+"/")===0).forEach(p=>{isi[p.slice(path.length+k.length+2)]=patch[p];delete patch[p]});
      patch[path+"/"+baru]=isi;patch[path+"/"+k]=null;
    }else pindahKunci(x,path+"/"+k,lama,baru,patch,dalam+1);
  }
}
async function selaraskanMitra(id,x){
  const lama=rapi(x.jejak.n),baru=rapi(x.nama),patch={};
  const dipakai=Object.entries(data.m).some(([i,o])=>i!==id&&o&&kecil(o.nama)===kecil(lama));
  if(lama&&baru&&lama!==baru&&!dipakai){
    for(const node of NODE_MITRA){
      const v=(await get(ref(db,node))).val();
      v&&telusuri(v,node,{nilai(k,val){if(typeof val==="string"&&(k==="mitraNama"||k==="namaMitra")&&kecil(val)===kecil(lama))return baru}},patch,0);
    }
  }
  patch["mitra/"+id+"/jejak"]={n:baru};
  await update(ref(db),patch);
  Object.keys(patch).length>1&&toast("Riwayat "+baru+" diselaraskan ke nama baru");
}
let selaras=!1;
async function periksaNama(){
  if(selaras)return;
  const s=sesi();if(!s)return;
  selaras=!0;
  try{
    for(const[id,x]of Object.entries(data.k||{})){
      if(!x||x.role!=="kurir"||!x.jejak||!(kelola()||s.id===id))continue;
      (rapi(x.jejak.n)!==rapi(x.nama)||rapi(x.jejak.u)!==rapi(x.username))&&await selaraskanKurir(id,x);
    }
    if(kelola())for(const[id,x]of Object.entries(data.m||{})){
      x&&x.jejak&&rapi(x.jejak.n)!==rapi(x.nama)&&await selaraskanMitra(id,x);
    }
  }catch(e){console.warn("selaraskan nama:",e&&e.message||e)}
  selaras=!1
}

/* ---------- tampilan: label kode pada kartu ---------- */
const DAFTAR=[
  ["container-admin-kurir","k",".kc-m > b"],
  ["container-admin-daftar-mitra","m","h5"],
  ["container-mitra-list","m","h5"],
  ["pm-daftar-list","m","h4,h5,.pm-name,.pm-title,b"],
  ["container-jelajah-kedai","d","p.leading-tight"]
];
const css=D.createElement("style");
css.textContent=".sdk-chip{display:inline-flex;align-items:center;gap:4px;margin:2px 0;padding:1px 7px;border-radius:7px;border:1px solid rgba(37,99,235,.28);background:rgba(37,99,235,.09);color:#1d4ed8;font:800 9.5px/1.6 ui-monospace,Menlo,monospace;letter-spacing:.04em;width:max-content;max-width:100%}.dark .sdk-chip{color:#93c5fd;background:rgba(96,165,250,.14);border-color:rgba(147,197,253,.3)}button.sdk-chip{cursor:pointer}button.sdk-chip:after{content:'\\270E';font-size:9px;opacity:.7}.sdk-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0;padding:10px 12px;border-radius:14px;border:1px solid rgba(37,99,235,.2);background:rgba(37,99,235,.06);font-size:11px;font-weight:700}.sdk-row .sdk-chip{font-size:12px;padding:3px 10px}.sdk-ov{position:fixed;inset:0;z-index:9995;background:rgba(2,6,23,.6);display:flex;align-items:center;justify-content:center;padding:20px}.sdk-box{width:100%;max-width:340px;background:#fff;color:#0f172a;border-radius:22px;padding:18px}.dark .sdk-box{background:#1e293b;color:#f1f5f9}.sdk-box h4{margin:0;font-size:14px;font-weight:900}.sdk-box p{margin:4px 0 12px;font-size:11px;color:#94a3b8}.sdk-box input{width:100%;padding:12px;border-radius:14px;border:1.5px solid rgba(148,163,184,.45);background:transparent;color:inherit;font:800 16px ui-monospace,Menlo,monospace;text-transform:uppercase;letter-spacing:.06em}.sdk-box .e{min-height:16px;margin-top:6px;font-size:11px;font-weight:700;color:#e11d48}.sdk-box div.b{display:flex;gap:8px;margin-top:8px}.sdk-box div.b button{flex:1;padding:11px;border:0;border-radius:13px;font-weight:900;font-size:12px;background:rgba(148,163,184,.2);color:inherit}.sdk-box div.b button.p{background:linear-gradient(135deg,#2563eb,#0ea5e9);color:#fff}";
D.head.appendChild(css);

function chip(t,x){
  const el=D.createElement(kelola()?"button":"span");
  el.className="sdk-chip",el.textContent=x.kode,el.dataset.t=t,el.dataset.id=x.id;
  el.tagName==="BUTTON"&&(el.type="button",el.setAttribute("aria-label","Ubah kode "+x.kode));
  return el;
}
function hias(){
  for(const[cid,t,sel]of DAFTAR){
    const root=D.getElementById(cid);if(!root)continue;
    const d=daftar(t).filter(x=>x.kode);if(!d.length)continue;
    const byId=new Map(d.map(x=>[x.id,x])),byNama=new Map(d.map(x=>[kecil(x.nama),x]));
    root.querySelectorAll(sel).forEach(h=>{
      let kartu=h;while(kartu.parentElement&&kartu.parentElement!==root&&kartu.parentElement.id!==cid+"-inner")kartu=kartu.parentElement;
      let x=null;
      const oc=kartu.querySelectorAll("[onclick]");
      for(let i=0;i<oc.length&&!x;i++){const m=oc[i].getAttribute("onclick").match(/'([^']+)'/g);m&&m.some(q=>(x=byId.get(q.slice(1,-1))))}
      x=x||byNama.get(kecil(h.textContent));
      const ada=kartu.querySelector(".sdk-chip");
      if(!x)return;
      if(ada){ada.textContent!==x.kode&&(ada.textContent=x.kode);return}
      const w=D.createElement("div");w.appendChild(chip(t,x));
      h.insertAdjacentElement("afterend",w);
    });
  }
  profil();
}
function profil(){
  const acuan=D.getElementById("kf-id-card-display-pg"),s=sesi();
  if(!acuan||!s||s.role!=="kurir")return;
  const x=daftar("k").find(o=>o.id===s.id);
  let row=D.getElementById("sdk-profil");
  if(!x||!x.kode){row&&row.remove();return}
  if(!row){
    const view=D.getElementById("profil-saya-view-mode-pg");if(!view)return;
    row=D.createElement("div"),row.id="sdk-profil",row.className="sdk-row";
    row.innerHTML="<span>ID Kurir</span>",row.appendChild(chip("k",x));
    view.insertBefore(row,view.firstChild);
  }else{const c=row.querySelector(".sdk-chip");c.textContent!==x.kode&&(c.textContent=x.kode)}
}
let antre=0;
const gambar=()=>{antre||(antre=1,requestAnimationFrame(()=>{antre=0,hias()}))};
new MutationObserver(gambar).observe(D.body,{childList:!0,subtree:!0});

/* ---------- ubah kode manual ---------- */
function ubah(t,id){
  const x=daftar(t).find(o=>o.id===id);if(!x||!dbJenis(t))return;
  const o=D.createElement("div");o.className="sdk-ov up-ov";o.style.alignItems="center";
  o.innerHTML='<div class="sdk-box" role="dialog"><h4>Ubah ID '+NAMA[t]+'</h4><p>'+esc(x.nama)+' \u2022 contoh '+AWAL[t]+'-001</p><input maxlength="12" autocomplete="off" value="'+esc(x.kode)+'"><div class="e"></div><div class="b"><button type="button" data-a="x">Batal</button><button type="button" class="p" data-a="s">Simpan</button></div></div>';
  o.__close=()=>o.remove();
  o.addEventListener("click",async e=>{
    if(e.target===o)return o.remove();
    const b=e.target.closest("[data-a]");if(!b)return;
    if(b.dataset.a==="x")return o.remove();
    const k=rapi(o.querySelector("input").value).toUpperCase(),err=o.querySelector(".e");
    if(!/^[A-Z0-9][A-Z0-9-]{1,11}$/.test(k))return err.textContent="Gunakan 2\u201312 huruf, angka, atau tanda -";
    const bentrok=daftar(t).find(y=>y.id!==id&&rapi(y.kode).toUpperCase()===k);
    if(bentrok)return err.textContent="Sudah dipakai: "+bentrok.nama;
    b.disabled=!0;
    try{await update(ref(dbJenis(t),jalur(t,id)),{kode:k}),o.remove(),toast("ID disimpan: "+k)}
    catch(z){b.disabled=!1,err.textContent="Gagal menyimpan, coba lagi"}
  });
  D.body.appendChild(o);
}
D.addEventListener("click",e=>{
  const c=e.target.closest&&e.target.closest("button.sdk-chip");
  c&&(e.preventDefault(),e.stopPropagation(),ubah(c.dataset.t,c.dataset.id));
},!0);

/* ---------- data ---------- */
let tmr=0;
function jadwal(){clearTimeout(tmr),tmr=setTimeout(async()=>{await beriKode(),await periksaNama()},1500)}
function terima(t,v){
  const o=v||{};
  data[t]=t==="k"?Object.fromEntries(Object.entries(o).filter(([,x])=>x&&x.role==="kurir")):o;
  ingat(t),gambar(),jadwal();
}
let pasangUtama=!1,pasangKedai=!1,akun="";
function pasang(){
  const s=sesi();if(!s||!s.role)return;
  if(!pasangUtama){
    pasangUtama=!0;
    db=getDatabase(getApps().length?getApp():initializeApp(cfg));
    onValue(ref(db,"users"),n=>terima("k",n.val()),()=>pasangUtama=!1);
    onValue(ref(db,"mitra"),n=>terima("m",n.val()),()=>{});
  }
  if(!pasangKedai&&W.__jel&&W.__jel.db){
    pasangKedai=!0;
    onValue(ref(W.__jel.db,"kedai_list"),n=>terima("d",n.val()),()=>pasangKedai=!1);
  }
  const a=s.role+(s.id||"");a!==akun&&(akun=a,jadwal(),gambar());
}
setTimeout(pasang,600),setInterval(()=>{D.hidden||pasang()},3e3);
gambar();
W.sdKode={untuk:(t,id)=>{const x=daftar(t).find(o=>o.id===id);return x&&x.kode||""}};
