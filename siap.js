/* Siapkan data semua menu sejak aplikasi dibuka: tiap data dipasang pendengar realtime di latar belakang.
   Hasilnya, menu yang dibuka tidak menunggu server lagi (selalu data terbaru), dan simpanannya tersedia di HP.
   Hanya membaca; tidak ada data yang diubah. */
import{getApps,getApp,initializeApp}from"./fb.js";
import{getDatabase,ref,query,orderByKey,startAt,endAt}from"./fb.js";
import{onValue}from"./cepat.js";
const cfg={apiKey:"AIzaSyDweL8xXcOu6ZODYzCa1KpqZVPLH5Ocijk",authDomain:"aplikasi-sahabatkugroup.firebaseapp.com",databaseURL:"https://aplikasi-sahabatkugroup-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"aplikasi-sahabatkugroup",storageBucket:"aplikasi-sahabatkugroup.firebasestorage.app",messagingSenderId:"323288632862",appId:"1:323288632862:web:57f12fbb5b18ad0fbd680f"};
const BERSAMA=["users","manajemen_sahabatku","mitra","mitra_out","jadwal_off","testimonials","leader_list","pengajuan","riwayat_pengajuan","nota_edit_requests","perubahan_mitra","hapus_trx_mitra","piket_jadwal","piket_shift_config","piket_tukar","piket_konfirmasi","sop_list","kas_ringkas","reward_config","reward_iklan","reward_program","reward_pk"];
const KURIR=["saving/config","saving/kebijakan"];
/* kunci nama pengguna sama persis dengan yang dipakai Sahabatku Saving */
const uKey=u=>String(u||"").trim().toLowerCase().replace(/[.#$\[\]\/\s]/g,"_");
const KELOLA=["admin_meta","calon_kurir","calon_mitra","profil_kurir_pending","penilaian_calon_kurir","panduan_trainer","log_mitra","saving/config","saving/kebijakan","saving/peserta","saving/pengajuan","saving/tarik","saving/trx"];
const sudah=new Set;
const sesi=()=>{try{return JSON.parse(localStorage.getItem("sahabatku_session")||"null")}catch{return null}};
function pasang(){
  const s=sesi();if(!s||!s.role)return;
  const db=getDatabase(getApps().length?getApp():initializeApp(cfg)),kurir=s.role==="kurir",bln=new Date(Date.now()+7*36e5).toISOString().slice(0,7),id=s.id||"";
  const daftar=BERSAMA.map(p=>[p,()=>ref(db,p)]);
  (kurir?KURIR.concat(id?["target_pribadi/"+id]:[],s.username?["peserta","pengajuan","trx","tarik"].map(j=>"saving/"+j+"/"+uKey(s.username)):[]):KELOLA).forEach(p=>daftar.push([p,()=>ref(db,p)]));
  daftar.push(["kas_tabungan/"+bln,()=>ref(db,"kas_tabungan/"+bln)]);
  kurir||daftar.push(["reward_klaim@"+bln,()=>query(ref(db,"reward_klaim"),orderByKey(),startAt(bln+"-01"),endAt(bln+"-31"))]);
  let n=0;
  daftar.forEach(([k,buat])=>{if(sudah.has(k))return;sudah.add(k);
    setTimeout(()=>{try{onValue(buat(),()=>{},()=>sudah.delete(k))}catch{sudah.delete(k)}},40*n++)});
}
/* sesudah tampilan awal selesai; diulang bila pengguna baru masuk (login) */
setTimeout(pasang,900);
setInterval(()=>{document.hidden||pasang()},4e3);
