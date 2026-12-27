/* Jadwal Off & Absensi (kurir): "Rekap Saya" + pop-up rincian, dan daftar "tidak bertugas hari ini" */
(function(){"use strict";
var W=window,D=document;
var HARI=["Min","Sen","Sel","Rab","Kam","Jum","Sab"],BLN=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"],PANJANG=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function pecah(t){var m=/^(\d{4})-(\d{2})-(\d{2})/.exec(t||"");if(!m)return{tgl:"--",bln:"",hari:""};var d=new Date(+m[1],+m[2]-1,+m[3]);return{tgl:m[3],bln:BLN[+m[2]-1],hari:HARI[d.getDay()]}}
/* rentang tanggal -> daftar hari */
function hariDalam(j){
  var a=String(j.tanggalMulai||j.tanggal||""),b=String(j.tanggalSelesai||a),out=[];if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return out;
  var x=Date.parse(a+"T00:00:00Z"),y=Date.parse(b+"T00:00:00Z");if(!(y>=x))y=x;
  for(var i=0;x<=y&&i<62;i++,x+=864e5)out.push(new Date(x).toISOString().slice(0,10));
  return out;
}
W.__hariDalam=hariDalam;
function durasi(a,b){var p=function(t){var m=/(\d{1,2})[:.](\d{2})/.exec(t||"");return m?+m[1]*60+ +m[2]:null},x=p(a),y=p(b);if(x==null||y==null)return"";var n=y-x;if(n<0)n+=1440;return Math.floor(n/60)+"j "+(n%60)+"m"}

var ICON={
 "Masuk":"M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3",
 "Pulang":"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
 "Off":"M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
 "Izin":"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 15l2 2 4-4",
 "Sakit":"M22 12h-4l-3 9L9 3l-3 9H2",
 "Tidak Ambil Off":"M20 6 9 17l-5-5",
 "Alfa":"M18 6 6 18M6 6l12 12",
 "Lupa Masuk":"M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
 "Lupa Pulang":"M12 6v6l4 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0z",
 "Tdk Piket":"M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
};
var WARNA={"Masuk":"#10B981","Pulang":"#3B82F6","Off":"#6366F1","Izin":"#F59E0B","Sakit":"#EF4444","Tidak Ambil Off":"#64748B","Alfa":"#E11D48","Lupa Masuk":"#F97316","Lupa Pulang":"#F97316","Tdk Piket":"#D946EF"};
function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="'+ICON[k]+'"/></svg>'}
var DATA={},BULAN="",SIG="";

function baris(t,judul,sub,kanan){var p=pecah(t);return '<div class="rs-r"><div class="rs-tg"><b>'+p.tgl+'</b><small>'+p.bln+'</small></div><div class="rs-tx"><b>'+esc(judul)+'</b><small>'+esc(sub||"")+'</small></div>'+(kanan?'<em>'+esc(kanan)+'</em>':'')+'</div>'}
function popup(k){
  var lama=D.getElementById("kr-pop");lama&&lama.remove();
  var list=DATA[k]||[],o=D.createElement("div");o.id="kr-pop";o.className="rs-ov";
  o.innerHTML='<div class="rs-sheet" role="dialog" style="--c:'+WARNA[k]+'"><div class="rs-sh"><span class="rs-ic">'+svg(k)+'</span><div><b>'+esc(k==="Off"?"Off Reguler":k)+'</b><small>'+esc(BULAN)+' \u2022 '+list.length+' hari</small></div><button type="button" aria-label="Tutup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div><div class="rs-sl">'+
    (list.length?list.map(function(x){return baris(x.t,x.judul,x.sub,x.kanan)}).join(""):'<div class="rs-kosong">Tidak ada data '+esc(k.toLowerCase())+' di bulan ini.</div>')+'</div></div>';
  o.onclick=function(e){if(e.target===o||e.target.closest(".rs-sh button"))o.remove()};
  D.body.appendChild(o);
}
function ubin(k,label){var n=(DATA[k]||[]).length;return '<button type="button" class="rs-t'+(n?'':' nol')+'" data-rs="'+k+'" style="--c:'+WARNA[k]+'"><span class="rs-ic">'+svg(k)+'</span><b>'+n+'</b><small>'+label+'</small></button>'}

/* c: {bulan:"YYYY-MM", nama, leader, kedis, absen:[], jadwal:[], alfa:[], lupaMasuk:[], lupaPulang:[], tdkPiket:[]} */
W.__rekapSaya=function(box,c){
  var sig=JSON.stringify(c);if(sig===SIG&&box.firstChild)return;SIG=sig;
  var y=+c.bulan.slice(0,4),m=+c.bulan.slice(5,7);BULAN=PANJANG[m-1]+" "+y;
  var absen=c.absen.slice().sort(function(a,b){return String(b.tanggal).localeCompare(String(a.tanggal))});
  function hari(t){return HARI[new Date(t+"T00:00:00").getDay()]||""}
  DATA={};
  DATA["Masuk"]=absen.filter(function(a){return a.jamMasuk}).map(function(a){return{t:a.tanggal,judul:"Jam masuk "+a.jamMasuk,sub:hari(a.tanggal)+(a.jamPulang?" \u2022 pulang "+a.jamPulang:" \u2022 belum absen pulang"),kanan:a.jamMasuk}});
  DATA["Pulang"]=absen.filter(function(a){return a.jamPulang}).map(function(a){var d=durasi(a.jamMasuk,a.jamPulang);return{t:a.tanggal,judul:"Jam pulang "+a.jamPulang,sub:hari(a.tanggal)+(d?" \u2022 kerja "+d:""),kanan:a.jamPulang}});
  [["Off","Off Reguler"],["Izin","Izin"],["Sakit","Sakit"],["Tidak Ambil Off","Tidak Ambil Off"]].forEach(function(p){
    var seen={},out=[];c.jadwal.filter(function(j){return j.jenisOff===p[1]}).forEach(function(j){hariDalam(j).forEach(function(t){if(t.slice(0,7)===c.bulan&&!seen[t]){seen[t]=1;out.push({t:t,judul:p[1],sub:hari(t)+(j.keterangan?" \u2022 "+j.keterangan:""),kanan:""})}})});
    DATA[p[0]]=out.sort(function(a,b){return b.t.localeCompare(a.t)});
  });
  [["Alfa",c.alfa,"Tidak absen & tidak ada jadwal off"],["Lupa Masuk",c.lupaMasuk,"Tidak absen masuk"],["Lupa Pulang",c.lupaPulang,"Tidak absen pulang"],["Tdk Piket",c.tdkPiket,"Tidak melaksanakan piket"]].forEach(function(p){
    DATA[p[0]]=(p[1]||[]).slice().sort().reverse().map(function(t){t=String(t).slice(0,10);return{t:t,judul:p[0],sub:hari(t)+" \u2022 "+p[2],kanan:""}});
  });
  var persen=Math.max(0,Math.min(100,c.kedis/18*100)),ini=String(c.nama||"-").trim().split(/\s+/).map(function(w){return w[0]}).join("").slice(0,2).toUpperCase();
  var masalah=DATA["Alfa"].length+DATA["Lupa Masuk"].length+DATA["Lupa Pulang"].length+DATA["Tdk Piket"].length;
  box.innerHTML='<div class="rs-bln"><button type="button" data-geser="kurir-prev" aria-label="Bulan sebelumnya">\u2039</button><b>'+BULAN+'</b><button type="button" data-geser="kurir-next" aria-label="Bulan berikutnya">\u203a</button></div>'+
    '<div class="rs-hero"><span class="rs-av">'+esc(ini)+'</span><div class="rs-hn"><b>'+esc(c.nama)+'</b><small>'+(c.leader&&c.leader!=="-"?"Leader "+esc(c.leader):"Kurir Sahabatku")+'</small></div><div class="rs-ring" style="--p:'+persen+'"><div><b>'+c.kedis.toFixed(1)+'</b><small>/ 18</small></div></div></div>'+
    '<h5 class="rs-h">Kehadiran</h5><div class="rs-g g2">'+ubin("Masuk","Masuk")+ubin("Pulang","Pulang")+'</div>'+
    '<h5 class="rs-h">Jadwal libur</h5><div class="rs-g g4">'+ubin("Off","Off")+ubin("Izin","Izin")+ubin("Sakit","Sakit")+ubin("Tidak Ambil Off","Tdk Off")+'</div>'+
    '<h5 class="rs-h">Kedisiplinan</h5><div class="rs-g g4">'+ubin("Alfa","Alfa")+ubin("Lupa Masuk","Lupa Masuk")+ubin("Lupa Pulang","Lupa Pulang")+ubin("Tdk Piket","Tdk Piket")+'</div>'+
    (masalah?'':'<div class="rs-ok">Tidak ada pelanggaran bulan ini \ud83d\udc4d</div>')+'<p class="rs-hint">Ketuk kotak untuk melihat rincian tanggalnya.</p>';
};
D.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest("[data-rs]");if(t){popup(t.dataset.rs);return}
  var g=e.target.closest&&e.target.closest("[data-geser]");if(g){var b=D.getElementById(g.dataset.geser);b&&b.click()}
});

/* daftar kurir yang off / izin / sakit hari ini */
W.__liburHariIni=function(wrap,items,saya){
  var JEN={"Off Reguler":["Off","#6366F1"],"Izin":["Izin","#F59E0B"],"Sakit":["Sakit","#EF4444"]},seen={},list=[];
  var me=String(saya||"").trim().toLowerCase();
  items.forEach(function(j){var k=String(j.nama||"").trim().toLowerCase();if(!JEN[j.jenisOff]||!k||seen[k])return;seen[k]=1;list.push({nama:j.nama,j:JEN[j.jenisOff],ket:j.keterangan||"",me:k===me})});
  list.sort(function(a,b){return(b.me-a.me)||a.j[0].localeCompare(b.j[0])||a.nama.localeCompare(b.nama)});
  var html;
  if(!list.length)html='<div class="lh lh-kosong"><span></span>Semua kurir bertugas hari ini.</div>';
  else{
    var n={};list.forEach(function(x){n[x.j[0]]=(n[x.j[0]]||0)+1});
    html='<div class="lh'+(W.__lhBuka?' buka':'')+'"><button type="button" class="lh-h" aria-expanded="'+!!W.__lhBuka+'"><div><b>Tidak bertugas hari ini</b><small>'+list.length+' kurir</small></div><div class="lh-c">'+["Off","Izin","Sakit"].filter(function(k){return n[k]}).map(function(k){var col=k==="Off"?"#6366F1":k==="Izin"?"#F59E0B":"#EF4444";return '<i style="--c:'+col+'">'+k+' '+n[k]+'</i>'}).join("")+'</div><span class="lh-v">›</span></button><div class="lh-b">'+
      list.map(function(x){return '<div class="lh-r'+(x.me?' me':'')+'" style="--c:'+x.j[1]+'"><span class="lh-av">'+esc(x.nama.trim().charAt(0).toUpperCase())+'</span><div><b>'+esc(x.nama)+(x.me?' <u>Anda</u>':'')+'</b>'+(x.ket&&x.me?'<small>'+esc(x.ket)+'</small>':'')+'</div><em>'+x.j[0]+'</em></div>'}).join("")+'</div></div>';
  }
  if(wrap.__h!==html||!wrap.firstChild){wrap.__h=html;wrap.innerHTML=html;var h=wrap.querySelector("button.lh-h");if(h)h.onclick=function(){W.__lhBuka=!W.__lhBuka;h.parentNode.classList.toggle("buka",W.__lhBuka);h.setAttribute("aria-expanded",W.__lhBuka)}}
};
var css=D.createElement("style");css.id="rs-css";css.textContent=[
"#kurir-rekap-card{--sf:#F5F8FF;--ln:#E6ECF7;--tx:#12203B;--mu:#7685A3}html.dark #kurir-rekap-card{--sf:#1A2744;--ln:#2B3B61;--tx:#EEF3FF;--mu:#98A8C9}",
".rs-bln{display:flex;align-items:center;justify-content:space-between;background:var(--sf);border:1px solid var(--ln);border-radius:14px;padding:4px;margin-bottom:10px}.rs-bln b{font-size:12.5px;font-weight:900;color:var(--tx)}.rs-bln button{width:34px;height:30px;border:0;border-radius:10px;background:transparent;color:var(--tx);font-size:19px;font-weight:800}",
".rs-hero{display:flex;align-items:center;gap:12px;padding:14px;border-radius:22px;color:#fff;background:var(--sd-hero,linear-gradient(145deg,#1B2E86,#1E4FD6 55%,#4A93FF))}.rs-av{flex:none;width:44px;height:44px;border-radius:15px;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;font-weight:900}.rs-hn{flex:1;min-width:0}.rs-hn b{display:block;font-size:15px;font-weight:900;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rs-hn small{font-size:11px;opacity:.85}",
".rs-ring{flex:none;width:62px;height:62px;border-radius:50%;padding:5px;background:conic-gradient(#fff calc(var(--p)*1%),rgba(255,255,255,.22) 0)}.rs-ring>div{width:100%;height:100%;border-radius:50%;background:#1E45B8;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.05}.rs-ring b{font-size:15px;font-weight:900}.rs-ring small{font-size:8.5px;opacity:.75}",
".rs-h{margin:14px 2px 7px;font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--mu)}.rs-g{display:grid;gap:7px}.rs-g.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.rs-g.g4{grid-template-columns:repeat(4,minmax(0,1fr))}",
".rs-t{display:flex;flex-direction:column;align-items:center;gap:3px;padding:11px 2px 9px;border:1px solid var(--ln);border-radius:18px;background:var(--sf);min-width:0}.rs-t:active{transform:scale(.96)}.rs-t b{font-size:19px;font-weight:900;color:var(--tx);line-height:1.1}.rs-t small{font-size:9px;font-weight:800;text-transform:uppercase;color:var(--mu);text-align:center;line-height:1.2}.rs-t.nol .rs-ic{opacity:.45}",
".rs-ic{width:30px;height:30px;border-radius:11px;display:flex;align-items:center;justify-content:center;color:var(--c);background:color-mix(in srgb,var(--c) 16%,transparent)}.rs-ic svg{width:16px;height:16px}",
".rs-g.g2 .rs-t{flex-direction:row;justify-content:flex-start;gap:10px;padding:12px}.rs-g.g2 .rs-t small{margin-left:auto;padding-right:2px}",
".rs-ok{margin-top:10px;text-align:center;font-size:11.5px;font-weight:800;color:#059669;background:rgba(16,185,129,.12);border-radius:14px;padding:10px}.rs-hint{margin:10px 0 0;text-align:center;font-size:10px;color:var(--mu)}",
".rs-ov{position:fixed;inset:0;z-index:9995;background:rgba(5,10,25,.62);display:flex;align-items:flex-end;justify-content:center}.rs-sheet{--bg:#fff;--sf:#F5F8FF;--ln:#E6ECF7;--tx:#12203B;--mu:#7685A3;width:100%;max-width:480px;max-height:80vh;display:flex;flex-direction:column;background:var(--bg);border-radius:26px 26px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px))}html.dark .rs-sheet{--bg:#121C33;--sf:#1A2744;--ln:#2B3B61;--tx:#EEF3FF;--mu:#98A8C9}",
".rs-sh{display:flex;align-items:center;gap:11px;padding-bottom:12px;border-bottom:1px solid var(--ln)}.rs-sh>div{flex:1}.rs-sh b{display:block;font-size:15px;font-weight:900;color:var(--tx)}.rs-sh small{font-size:11px;color:var(--mu)}.rs-sh button{width:34px;height:34px;border:0;border-radius:50%;background:var(--sf);color:var(--mu);display:flex;align-items:center;justify-content:center}.rs-sh button svg{width:16px;height:16px}",
".rs-sl{overflow-y:auto;padding-top:10px;display:flex;flex-direction:column;gap:8px}.rs-r{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:16px;background:var(--sf);border:1px solid var(--ln);flex:none}.rs-tg{flex:none;width:44px;text-align:center;border-right:2px solid var(--c);padding-right:8px}.rs-tg b{display:block;font-size:17px;font-weight:900;color:var(--tx);line-height:1.1}.rs-tg small{font-size:9.5px;font-weight:800;color:var(--mu);text-transform:uppercase}.rs-tx{flex:1;min-width:0}.rs-tx b{display:block;font-size:12.5px;font-weight:800;color:var(--tx)}.rs-tx small{display:block;font-size:11px;color:var(--mu);overflow-wrap:anywhere}.rs-r em{font-style:normal;font-size:12px;font-weight:900;color:var(--c)}.rs-kosong{padding:30px 10px;text-align:center;font-size:12px;color:var(--mu)}",
".lh{--sf:#fff;--ln:#E6ECF7;--tx:#12203B;--mu:#7685A3;background:var(--sf);border:1px solid var(--ln);border-radius:22px;padding:13px}html.dark .lh{--sf:#121C33;--ln:#283757;--tx:#EEF3FF;--mu:#98A8C9}",
".lh-h{display:flex;width:100%;border:0;background:none;padding:0;text-align:left;align-items:center;justify-content:space-between;gap:8px}.lh-h>div:first-child{flex:1}.lh-v{font-size:20px;line-height:1;font-weight:800;color:var(--mu);transition:transform .18s}.lh.buka .lh-v{transform:rotate(90deg)}.lh-b{display:none;margin-top:8px}.lh.buka .lh-b{display:block}.lh-h b{display:block;font-size:12.5px;font-weight:900;color:var(--tx)}.lh-h small{font-size:10.5px;color:var(--mu)}.lh-c{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.lh-c i,.lh-r em{font-style:normal;font-size:10px;font-weight:900;color:var(--c);background:color-mix(in srgb,var(--c) 15%,transparent);border-radius:99px;padding:4px 9px;white-space:nowrap}",
".lh-r{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid var(--ln)}.lh-r>div{flex:1;min-width:0}.lh-r b{display:block;font-size:12px;font-weight:800;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lh-r small{display:block;font-size:10.5px;color:var(--mu)}.lh-r u{text-decoration:none;font-size:8.5px;font-weight:900;color:#fff;background:var(--c);border-radius:99px;padding:2px 7px;vertical-align:middle}.lh-av{flex:none;width:32px;height:32px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:#fff;background:var(--c)}",
".lh-kosong{display:flex;align-items:center;gap:9px;font-size:11.5px;font-weight:800;color:#059669;padding:12px 14px}.lh-kosong span{width:9px;height:9px;border-radius:50%;background:#10B981}",
/* kartu pengajuan & jadwal yang rapi di mode gelap */
"html.dark #screen-absensi-kurir .absensi-glass,html.dark #screen-absensi-kurir section>div.rounded-2xl,html.dark #kurir-jadwal-list-wrap input,html.dark #screen-absensi-kurir section>button:not(.lh-h){background:#121C33!important;border-color:#283757!important;color:#EEF3FF}",
"html.dark #screen-absensi-kurir select,html.dark #screen-absensi-kurir section input,html.dark #screen-absensi-kurir textarea{background:#1A2744!important;border:1px solid #2B3B61!important;color:#EEF3FF!important;color-scheme:dark}",
"html.dark #kurir-pengajuan-list>div,html.dark #kurir-jadwal-list>div{background:#1A2744!important;border:1px solid #2B3B61!important;color:#EEF3FF}",
"#kurir-pengajuan-list>div,#kurir-jadwal-list>div{border-radius:18px}#screen-absensi-kurir label{margin-bottom:6px}"
].join("");
D.head.appendChild(css);
})();
