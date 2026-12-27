/* Model nota: desain yang benar-benar berbeda (bukan hanya warna).
   Dipakai untuk pratinjau, unduh, dan bagikan di Driver & OPS, serta thumbnail di Pusat Kontrol. */
import{db,ref,onValue}from"./drive.js";
const W=window,D=document;
const SANS="'DM Sans',Inter,system-ui,sans-serif",MONO="'Courier New',ui-monospace,monospace",SERIF="Georgia,'Times New Roman',serif";

/* kepala, info, item, total + palet (c = warna gradasi bawaan model) */
const DESAIN=[
 {k:"bawaan",n:"Biru Klasik",a:"#0058E6",b:"#14A0FF",c:["#0058E6","#14A0FF"]},
 {k:"struk",n:"Struk Modern",h:"struk",i:"baris",t:"struk",s:"struk",c:["#111827","#4B5563"],font:MONO,paper:"#FFFEFA",bg:"#E7E5DF",r:6,kode:1},
 {k:"minimal",n:"Minimal Pro",h:"minimal",i:"kolom",t:"nomor",s:"besar",c:["#0F172A","#475569"],bg:"#F1F5F9",r:24},
 {k:"oranye",n:"Tiket Premium",h:"tiket",i:"kolom",t:"nomor",s:"pil",c:["#FF5F1F","#FF9A3C","#FFC24B"],bg:"#FFF1E6",r:26,kode:1},
 {k:"elegan",n:"Black Gold",h:"emas",i:"baris",t:"nomor",s:"emas",c:["#B8892B","#F6DC93","#C89B3C"],paper:"#10131A",bg:"#05070B",ink:"#F6F0E0",muted:"#9D9580",line:"#2E2B22",soft:"#191D27",font:SERIF,r:20},
 {k:"hijau",n:"Aurora",h:"aurora",i:"chip",t:"kartu",s:"kaca",c:["#059669","#10B981","#22D3EE"],bg:"#E6FAF3",r:28},
 {k:"ungu",n:"Glass Card",h:"kaca",i:"grid",t:"kartu",s:"kaca",c:["#4F46E5","#9333EA","#EC4899"],paper:"#F7F5FF",bg:"#E9E5FF",soft:"#FFFFFF",r:28},
 {k:"faktur",n:"Invoice Bisnis",h:"faktur",i:"grid",t:"tabel",s:"baris",c:["#1E3A8A","#2563EB"],bg:"#EEF2F8",r:14},
 {k:"merah",n:"Sporty Stripe",h:"sporty",i:"kolom",t:"tabel",s:"miring",c:["#E11D48","#FB5E4B"],bg:"#FFF0F2",r:18},
 {k:"surat",n:"Editorial",h:"editorial",i:"baris",t:"nomor",s:"besar",c:["#7C2D12","#D97706"],font:SERIF,paper:"#FFFBF3",bg:"#F3EBD8",line:"#E7D9BC",soft:"#FBF1DC",r:10},
 {k:"split",n:"Diagonal",h:"diagonal",i:"chip",t:"kartu",s:"miring",c:["#0F766E","#0EA5A4","#38BDF8"],bg:"#E8F7F7",r:24},
 {k:"sorot",n:"Total Sorot",h:"sorot",i:"grid",t:"nomor",s:"baris",c:["#1D4ED8","#4338CA","#7C3AED"],bg:"#EEF0FF",r:30},
 {k:"malam",n:"Neon Malam",h:"neon",i:"grid",t:"kartu",s:"neon",c:["#22D3EE","#818CF8","#E879F9"],paper:"#0B1020",bg:"#030510",ink:"#F1F5FF",muted:"#8D9ABB",line:"#222C4A",soft:"#141B33",r:26},
 {k:"ceria",n:"Gradient Pop",h:"pop",i:"chip",t:"kartu",s:"pil",c:["#F43F5E","#F97316","#FACC15"],bg:"#FFF5EC",soft:"#FFF3F6",r:32}
];
const cari=k=>DESAIN.find(d=>d.k===k)||DESAIN[0];
const kunci=()=>cari((W.SD_CFG_ALL||{}).notaTpl).k;
const cf=(k,d)=>{const v=(W.SD_CFG||{})[k];return v&&String(v).trim()?String(v):d};
const rp=v=>(Number(v)||0).toLocaleString("id-ID");
const HEX=/^#[0-9A-F]{6}$/i;
/* warna pilihan dari Pusat Kontrol (1-5 warna); kosong = warna bawaan model */
const warnaCfg=()=>{let w=(W.SD_CFG_ALL||{}).notaWarna;if(w&&!Array.isArray(w))w=Object.values(w);return(w||[]).filter(x=>HEX.test(x)).slice(0,5)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const hex=a=>"#"+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("");
const campur=(x,y,t)=>{const a=rgb(x),b=rgb(y);return hex(a.map((v,i)=>v+(b[i]-v)*t))};
const terang=h=>{const[r,g,b]=rgb(h);return(.299*r+.587*g+.114*b)/255};
const alpha=(h,a)=>h+Math.round(a*255).toString(16).padStart(2,"0");

function gambar(canvas,data,S,rows,key,warna){
  const d=Object.assign({paper:"#FFFFFF",bg:"#F1F5F9",ink:"#172036",muted:"#7A869E",line:"#E6EAF2",soft:"#F6F8FC",font:SANS,r:20},cari(key));
  const w=warna===undefined?warnaCfg():warna.filter(x=>HEX.test(x));
  const col=w.length?(w.length===1?[w[0],campur(w[0],terang(w[0])>.5?"#000000":"#FFFFFF",.22)]:w):d.c;
  const A=col[0],B=col[col.length-1];
  const gelap=terang(d.paper)<.35;
  /* teks di atas gradasi: putih atau gelap mengikuti terang warna */
  const terangRata=col.reduce((s,x)=>s+terang(x),0)/col.length;
  const on=terangRata>.66?"#111827":"#FFFFFF",on2=alpha(on,.82);
  /* warna aksen di atas kertas selalu terbaca */
  const baca=x=>{let n=0;while(n++<8&&(gelap?terang(x)<.5:terang(x)>.55))x=campur(x,gelap?"#FFFFFF":"#000000",.18);return x};
  const tua=col.slice().sort((x,y)=>terang(x)-terang(y))[0];
  const ac=baca(w.length?tua:A),ac2=baca(B);
  const u=v=>v*S,ops=[],M=14,CW=380,X=M,PX=d.h==="sporty"?30:20,L=X+PX,R=X+CW-20,IW=R-L,CX=X+CW/2;
  const c=canvas.getContext("2d");let y=M,coverY=0;
  const F=(wt,s,it,fam)=>`${it?"italic ":""}${wt} ${u(s)}px ${fam||d.font}`;
  const add=f=>ops.push(f);
  const rr=(x,yy,wd,h,r)=>{c.beginPath();r=Math.max(0,Math.min(r,wd/2,h/2));c.moveTo(u(x+r),u(yy));c.arcTo(u(x+wd),u(yy),u(x+wd),u(yy+h),u(r));c.arcTo(u(x+wd),u(yy+h),u(x),u(yy+h),u(r));c.arcTo(u(x),u(yy+h),u(x),u(yy),u(r));c.arcTo(u(x),u(yy),u(x+wd),u(yy),u(r));c.closePath()};
  const grad=(x,y1,wd,y2,cs)=>{const g=c.createLinearGradient(u(x),u(y1),u(x+wd),u(y2)),l=cs||col;l.forEach((v,i)=>g.addColorStop(l.length>1?i/(l.length-1):0,v));return g};
  const box=(x,yy,wd,h,r,fill,stroke,lw)=>add(()=>{rr(x,yy,wd,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=u(lw||1);c.stroke()}});
  const gbox=(x,yy,wd,h,r,cs,kilap)=>add(()=>{rr(x,yy,wd,h,r);c.fillStyle=grad(x,yy,wd,yy+h,cs);c.fill();if(kilap){c.save();c.clip();c.fillStyle="rgba(255,255,255,.13)";c.beginPath();c.arc(u(x+wd-30),u(yy-6),u(h*.75),0,7);c.fill();c.beginPath();c.arc(u(x+wd-86),u(yy+h+14),u(h*.45),0,7);c.fill();c.restore()}});
  const bayang=(x,yy,wd,h,r,fill)=>add(()=>{c.save();c.shadowColor=gelap?"rgba(0,0,0,.45)":"rgba(30,41,90,.13)";c.shadowBlur=u(14);c.shadowOffsetY=u(5);rr(x,yy,wd,h,r);c.fillStyle=fill;c.fill();c.restore()});
  const bulat=(x,yy,r,fill)=>add(()=>{c.fillStyle=fill;c.beginPath();c.arc(u(x),u(yy),u(r),0,7);c.fill()});
  const line=(x1,y1,x2,y2,cl,lw,dash)=>add(()=>{c.save();c.strokeStyle=cl||d.line;c.lineWidth=u(lw||1);dash&&c.setLineDash(dash.map(u));c.beginPath();c.moveTo(u(x1),u(y1));c.lineTo(u(x2),u(y2));c.stroke();c.restore()});
  /* teks satu baris; otomatis mengecil bila melebihi lebar */
  const txt=(s,x,yy,o)=>add(()=>{
    let size=o.s||12;s=String(s==null?"":s);c.font=F(o.w||500,size,o.it,o.fam);
    if(o.max){while(c.measureText(s).width>u(o.max)&&size>(o.s||12)*.62){size-=.5;c.font=F(o.w||500,size,o.it,o.fam)}
      if(c.measureText(s).width>u(o.max)){while(s.length>1&&c.measureText(s+"\u2026").width>u(o.max))s=s.slice(0,-1);s+="\u2026"}}
    c.fillStyle=o.c||d.ink;c.textAlign=o.al||"left";c.textBaseline="middle";c.fillText(s,u(x),u(yy));
  });
  const lebar=(s,font)=>{c.font=font;return c.measureText(s).width/S};
  const lencana=(s,x,yy,fill,cl,al)=>{const wd=lebar(s,F(800,9.5))+20,x0=al==="right"?x-wd:al==="center"?x-wd/2:x;box(x0,yy,wd,20,10,fill);txt(s,x0+wd/2,yy+10.5,{s:9.5,w:800,c:cl,al:"center"})};
  const bungkus=(s,font,max)=>{c.font=font;const out=[];let cur="";String(s||"-").split(/\s+/).forEach(wd=>{const t=cur?cur+" "+wd:wd;if(c.measureText(t).width<=u(max)){cur=t;return}cur&&out.push(cur);cur=wd;while(c.measureText(cur).width>u(max)&&cur.length>1){let i=cur.length-1;while(i>1&&c.measureText(cur.slice(0,i)).width>u(max))i--;out.push(cur.slice(0,i));cur=cur.slice(i)}});cur&&out.push(cur);return out.slice(0,5)};
  const kode=(x,yy,wd,h,cl)=>add(()=>{const s=String(data.notaNum||"0");let p=x,i=0;c.fillStyle=cl;while(p<x+wd-3){const n=s.charCodeAt(i%s.length)+i,t=1+n%3;c.fillRect(u(p),u(yy),u(t*.8),u(h));p+=t*.8+1+(n>>2)%3*.8;i++}});

  const adaLogo=!!cf("logoNota","");
  const logo=(x,yy)=>{if(adaLogo)add(()=>W.__drawLogoNota&&W.__drawLogoNota(c,u(x)-Math.round(u(18)),u(yy)-Math.round(u(30)),v=>Math.round(u(v))))};
  const nama=cf("namaNota","SAHABATKU DELIVERY"),alamat=cf("alamat","Jatibarang, Indramayu");
  const cardTop=y;
  /* kepala rata tengah: logo di ATAS nama, sehingga tidak pernah menimpa teks */
  const tengah=(t,o)=>{let yy=t+(o.atas||20);if(adaLogo){logo(CX-26,yy);yy+=62}yy+=14;txt(nama,CX,yy,{s:o.s||21,w:900,c:o.c||on,al:"center",max:CW-56});yy+=25;txt(alamat,CX,yy,{s:11.5,w:600,c:o.c2||on2,al:"center",max:CW-56,it:o.it});return yy+16};
  /* kepala rata kiri: logo di kiri, teks mulai setelah logo */
  const kiri=(t,o)=>{const x0=o.x||L,x=adaLogo?x0+64:x0,maks=(o.kanan||R)-x;logo(x0,t);txt(nama,x,t+16,{s:o.s||18,w:900,c:o.c||on,max:maks});txt(alamat,x,t+39,{s:11,w:600,c:o.c2||on2,max:maks})};

  /* ---------- KEPALA ---------- */
  const H={
    struk(){add(()=>{c.fillStyle=grad(X,cardTop,CW,cardTop);c.fillRect(u(X),u(cardTop),u(CW),u(8))});y=tengah(y,{atas:28,c:d.ink,c2:d.muted,s:19});line(L,y,R,y,d.ink,1.2,[4,3]);y+=14},
    minimal(){const t=y;gbox(L,t+24,44,6,3);kiri(t+44,{c:d.ink,c2:d.muted,s:20});y+=116;line(L,y,R,y,d.line,1);y+=18},
    tiket(){const t=y,hh=(adaLogo?150:92)+46;add(()=>{c.fillStyle=grad(X,t,CW,t+hh);c.fillRect(u(X),u(t),u(CW),u(hh))});bulat(X+CW-24,t+14,52,"rgba(255,255,255,.12)");bulat(X+30,t+hh-20,34,"rgba(255,255,255,.10)");
      const e=tengah(t,{atas:18});lencana("BUKTI PESANAN",CX,e+2,alpha(on,.2),on,"center");y=t+hh;
      bulat(X,y,13,d.bg);bulat(X+CW,y,13,d.bg);line(X+20,y,X+CW-20,y,alpha(ac,.45),1.6,[6,5]);y+=20},
    emas(){const t=y,hh=(adaLogo?152:100)+22;add(()=>{rr(X+11,t+11,CW-22,hh,14);c.strokeStyle=grad(X,t,CW,t+hh);c.lineWidth=u(1.6);c.stroke()});box(X+16,t+16,CW-32,hh-10,10,null,alpha(A,.35),1);
      [[X+11,t+11],[X+CW-11,t+11],[X+11,t+11+hh],[X+CW-11,t+11+hh]].forEach(p=>add(()=>{c.fillStyle=A;c.save();c.translate(u(p[0]),u(p[1]));c.rotate(Math.PI/4);c.fillRect(u(-4),u(-4),u(8),u(8));c.restore()}));
      const e=tengah(t,{atas:30,c:ac,c2:d.muted,it:1,s:22});gbox(CX-34,e+4,68,2,1);y=t+hh+30},
    aurora(){const t=y,hh=(adaLogo?150:104)+44;add(()=>{c.save();c.beginPath();c.moveTo(u(X),u(t));c.lineTo(u(X+CW),u(t));c.lineTo(u(X+CW),u(t+hh-30));c.bezierCurveTo(u(X+CW*.72),u(t+hh+16),u(X+CW*.34),u(t+hh-58),u(X),u(t+hh-6));c.closePath();c.fillStyle=grad(X,t,CW,t+hh);c.fill();c.clip();
        [[X+50,t+10,70,.14],[X+CW-40,t+60,56,.12],[X+CW*.55,t-20,44,.10]].forEach(p=>{c.fillStyle="rgba(255,255,255,"+p[3]+")";c.beginPath();c.arc(u(p[0]),u(p[1]),u(p[2]),0,7);c.fill()});c.restore()});
      tengah(t,{atas:20});y=t+hh+10},
    kaca(){const t=y,hh=(adaLogo?150:100)+38;gbox(X+10,t+10,CW-20,hh,d.r-8,col,1);box(X+24,t+22,CW-48,hh-24,18,alpha("#FFFFFF",terangRata>.66?.45:.14),alpha("#FFFFFF",.35),1);tengah(t+10,{atas:20});y=t+hh+26},
    faktur(){const t=y;add(()=>{c.fillStyle=grad(X,t,CW,t+104);c.fillRect(u(X),u(t),u(CW),u(104))});kiri(t+26,{kanan:R-84});lencana("INVOICE",R,t+24,on,baca(A)===on?"#111827":(terang(on)>.5?ac:"#FFFFFF"),"right");
      txt("#"+String(data.notaNum||"").split("-").pop(),R,t+62,{s:17,w:900,c:on,al:"right",max:74});y+=104;gbox(X,y,CW,5,0,[B,A]);y+=22},
    sporty(){const t=y;add(()=>{c.fillStyle=grad(X,t,CW,t+112);c.fillRect(u(X),u(t),u(CW),u(112));c.fillStyle="rgba(255,255,255,.14)";[0,34,68].forEach((o,i)=>{const x0=X+CW-118+o;c.beginPath();c.moveTo(u(x0+34),u(t));c.lineTo(u(x0+34+(22-i*4)),u(t));c.lineTo(u(x0+(22-i*4)-14),u(t+112));c.lineTo(u(x0-14),u(t+112));c.closePath();c.fill()})});
      kiri(t+30,{});y+=112;gbox(X,y,CW*.62,6,0,[A,B]);y+=24},
    editorial(){const t=y;gbox(X,t,CW,7,0);y+=22;txt("N O T A   P E S A N A N",CX,y+6,{s:9.5,w:700,c:ac,al:"center"});y+=16;y=tengah(y,{atas:4,c:d.ink,c2:d.muted,it:1,s:25});line(L,y,R,y,d.ink,1.6);line(L,y+4,R,y+4,d.ink,.6);y+=20},
    diagonal(){const t=y,hh=132;add(()=>{c.fillStyle=grad(X,t,CW,t+hh);c.beginPath();c.moveTo(u(X),u(t));c.lineTo(u(X+CW),u(t));c.lineTo(u(X+CW),u(t+hh-36));c.lineTo(u(X),u(t+hh));c.closePath();c.fill();
        c.fillStyle="rgba(255,255,255,.13)";c.beginPath();c.moveTo(u(X+CW-130),u(t));c.lineTo(u(X+CW-60),u(t));c.lineTo(u(X+CW-112),u(t+hh-18));c.lineTo(u(X+CW-182),u(t+hh-7));c.closePath();c.fill()});
      kiri(t+28,{s:19});y=t+hh+12},
    sorot(){const t=y,a0=adaLogo?64:0,hh=178+a0;add(()=>{c.fillStyle=grad(X,t,CW,t+hh);c.fillRect(u(X),u(t),u(CW),u(hh))});bulat(X+CW-20,t+hh-30,70,"rgba(255,255,255,.10)");bulat(X+24,t+24,40,"rgba(255,255,255,.08)");
      let e=tengah(t,{atas:16,s:17});box(CX-132,e+4,264,70,22,alpha(on,.14),alpha(on,.3),1);txt("TOTAL PEMBAYARAN",CX,e+22,{s:9.5,w:800,c:on2,al:"center"});txt("Rp "+rp(data.total),CX,e+50,{s:30,w:900,c:on,al:"center",max:240});y=Math.max(t+hh,e+90)+14},
    neon(){const t=y,hh=(adaLogo?148:98)+26;add(()=>{c.save();const g=c.createRadialGradient(u(CX),u(t),0,u(CX),u(t),u(220));g.addColorStop(0,alpha(A,.34));g.addColorStop(1,alpha(A,0));c.fillStyle=g;c.fillRect(u(X),u(t),u(CW),u(hh+40));c.restore()});
      add(()=>{c.save();c.shadowColor=B;c.shadowBlur=u(16);rr(X+16,t+16,CW-32,hh-14,20);c.strokeStyle=grad(X,t,CW,t+hh);c.lineWidth=u(2);c.stroke();c.restore()});
      tengah(t,{atas:30,c:d.ink,c2:d.muted});y=t+hh+22},
    pop(){const t=y,hh=(adaLogo?148:98)+32;gbox(X+12,t+12,CW-24,hh,30);add(()=>{c.fillStyle="rgba(255,255,255,.2)";[[X+54,t+40,16],[X+CW-50,t+34,28],[X+CW-92,t+hh-8,9],[X+40,t+hh-14,26],[X+96,t+26,6]].forEach(p=>{c.beginPath();c.arc(u(p[0]),u(p[1]),u(p[2]),0,7);c.fill()})});
      tengah(t+12,{atas:18});y=t+hh+28}
  };
  H[d.h]();

  /* ---------- INFO ---------- */
  const info=[["Nomor Nota",data.notaNum],["Tanggal",data.tanggal],["Kurir",data.kurir],["Status",data.status]];
  if(d.i==="baris"){info.forEach(([l,v])=>{txt(l,L,y+9,{s:11.5,c:d.muted});txt(v||"-",R,y+9,{s:12,w:800,al:"right",max:IW-95});y+=22});y+=6;line(L,y,R,y,d.line,1,[4,3]);y+=12}
  else if(d.i==="kolom"){info.forEach(([l,v],i)=>{const x=L+(i%2)*(IW/2+6),yy=y+Math.floor(i/2)*44;gbox(x,yy+3,3,30,1.5,[A,B]);txt(l.toUpperCase(),x+11,yy+9,{s:8.5,w:800,c:d.muted});txt(v||"-",x+11,yy+26,{s:12.5,w:800,max:IW/2-18})});y+=98}
  else if(d.i==="chip"){const wd=(IW-10)/2;info.forEach(([l,v],i)=>{const x=L+(i%2)*(wd+10),yy=y+Math.floor(i/2)*58;bayang(x,yy,wd,48,18,d.paper);box(x,yy,wd,48,18,alpha(ac,.07),alpha(ac,.18),1);txt(l.toUpperCase(),x+14,yy+16,{s:8.5,w:800,c:ac});txt(v||"-",x+14,yy+33,{s:12,w:800,max:wd-24})});y+=122}
  else{const wd=IW/2,h=48;bayang(L,y,IW,h*2+10,18,d.soft);line(L+14,y+h+5,R-14,y+h+5);line(CX,y+12,CX,y+h*2-2);info.forEach(([l,v],i)=>{const x=L+(i%2)*wd,yy=y+5+Math.floor(i/2)*h;txt(l.toUpperCase(),x+14,yy+15,{s:8.5,w:800,c:d.muted});txt(v||"-",x+14,yy+32,{s:12,w:800,max:wd-22})});y+=h*2+26}

  /* ---------- ITEM ---------- */
  const jml=rows.filter(r=>r.t!=="grp").length;
  gbox(L,y+4,14,14,5,[A,B]);txt("RINCIAN PESANAN",L+22,y+11.5,{s:10.5,w:800,c:d.ink});lencana(jml+" ITEM",R,y+1,alpha(ac,.12),ac,"right");y+=32;
  const qx=L+IW*.53,hx=L+IW*.77;
  if(d.t==="tabel"){gbox(L,y-3,IW,26,9);txt("ITEM",L+10,y+10,{s:9.5,w:800,c:on});txt("QTY",qx,y+10,{s:9.5,w:800,c:on,al:"center"});txt("HARGA",hx,y+10,{s:9.5,w:800,c:on,al:"right"});txt("TOTAL",R-10,y+10,{s:9.5,w:800,c:on,al:"right"});y+=28}
  if(!rows.length){txt("- Tidak ada rincian -",CX,y+16,{s:12,it:1,c:d.muted,al:"center"});y+=34}
  let z=0,no=0;
  rows.forEach(r=>{
    if(r.t==="grp"){const ls=bungkus(r.label,F(800,11.5),IW-34);y+=r.sep?8:2;const h=ls.length*15+11;
      if(d.t==="struk"){ls.forEach((s,i)=>txt("== "+s+" ==",CX,y+12+i*15,{s:11.5,w:800,al:"center",max:IW}))}
      else{box(L,y,IW,h,11,alpha(ac,.11));bulat(L+14,y+h/2,4,ac);ls.forEach((s,i)=>txt(s,L+26,y+13+i*15,{s:11.5,w:800,c:d.ink}))}y+=h+6;z=0;return}
    if(r.t==="note"){const ls=bungkus(r.nama,F(600,12,1),IW-22),h=ls.length*16+10;box(L,y,IW,h,10,alpha("#F59E0B",gelap?.14:.11));ls.forEach((s,i)=>txt(s,L+11,y+13+i*16,{s:12,w:600,it:1,c:d.muted}));y+=h+6;return}
    const it=r.it;no++;
    if(d.t==="struk"){const ls=bungkus(it.nama,F(700,12),IW);ls.forEach((s,i)=>txt(s,L,y+9+i*15,{s:12,w:700}));y+=ls.length*15+3;txt(it.qty+" x "+rp(it.harga),L+12,y+8,{s:11.5});txt(rp(it.subtotal),R,y+8,{s:12,w:800,al:"right"});y+=24;return}
    if(d.t==="kartu"){const ls=bungkus(it.nama,F(800,12),IW-150),h=Math.max(52,ls.length*15+33);bayang(L,y,IW,h,16,d.soft);box(L,y,IW,h,16,null,d.line,1);
      gbox(L+10,y+h/2-16,32,32,11);txt(it.qty+"x",L+26,y+h/2+.5,{s:12,w:900,c:on,al:"center",max:28});
      ls.forEach((s,i)=>txt(s,L+52,y+17+i*15,{s:12,w:800}));txt("@ Rp "+rp(it.harga),L+52,y+h-13,{s:10.5,c:d.muted});txt(rp(it.subtotal),R-14,y+h/2,{s:13.5,w:900,c:ac,al:"right",max:90});y+=h+8;return}
    if(d.t==="nomor"){const ls=bungkus(it.nama,F(800,12),IW-140),h=Math.max(46,ls.length*15+30);bulat(L+12,y+h/2,12,alpha(ac,.13));txt(no,L+12,y+h/2+.5,{s:10.5,w:900,c:ac,al:"center"});
      ls.forEach((s,i)=>txt(s,L+34,y+14+i*15,{s:12,w:800}));txt(it.qty+" \u00d7 Rp "+rp(it.harga),L+34,y+h-11,{s:10.5,c:d.muted});txt(rp(it.subtotal),R,y+h/2,{s:13,w:900,al:"right",max:92});y+=h;line(L+34,y,R,y,d.line);y+=4;return}
    const ls=bungkus(it.nama,F(700,11.5),IW*.45),h=Math.max(32,ls.length*15+16),mid=y+h/2;
    if(z++%2===0)box(L,y,IW,h,9,d.soft);
    ls.forEach((s,i)=>txt(s,L+10,mid-(ls.length-1)*7.5+i*15,{s:11.5,w:700}));
    txt(it.qty,qx,mid,{s:11.5,al:"center"});txt(rp(it.harga),hx,mid,{s:11.5,al:"right",max:IW*.2});txt(rp(it.subtotal),R-10,mid,{s:11.5,w:900,c:ac,al:"right",max:IW*.2});
    y+=h+2;
  });
  y+=10;

  /* ---------- TOTAL ---------- */
  coverY=y-6;line(L,y,R,y,d.line,1,d.t==="struk"?[4,3]:null);y+=10;
  const biaya=data.biayaList||[],tb=biaya.reduce((a,b)=>a+(b.nominal||0),0);
  [["Subtotal Item",data.subtotal],["Ongkir",data.ongkir],["Tambahan Biaya",tb]].forEach(([l,v])=>{txt(l,L,y+10,{s:12,c:d.muted});txt(rp(v),R,y+10,{s:12,w:700,al:"right"});y+=23});
  biaya.forEach(b=>{txt("+ "+b.nama,L+10,y+8,{s:10.5,it:1,c:d.muted,max:IW*.6});txt(rp(b.nominal),R,y+8,{s:10.5,it:1,c:d.muted,al:"right"});y+=19});
  y+=10;
  const T="Rp "+rp(data.total);
  if(d.s==="pil"){bayang(L,y,IW,58,29,A);gbox(L,y,IW,58,29,col,1);txt("TOTAL",L+26,y+29,{s:12,w:900,c:on});txt(T,R-24,y+29,{s:22,w:900,c:on,al:"right",max:IW-110});y+=72}
  else if(d.s==="kaca"){bayang(L,y,IW,76,22,A);gbox(L,y,IW,76,22,col,1);txt("TOTAL PEMBAYARAN",L+20,y+22,{s:10,w:800,c:on2});txt(T,L+20,y+51,{s:28,w:900,c:on,max:IW-40});y+=90}
  else if(d.s==="miring"){const t=y;add(()=>{rr(L,t,IW,60,14);c.save();c.clip();c.fillStyle=d.soft;c.fillRect(u(L),u(t),u(IW),u(60));c.fillStyle=grad(L,t,IW,t+60);c.beginPath();c.moveTo(u(L+IW*.42),u(t));c.lineTo(u(R),u(t));c.lineTo(u(R),u(t+60));c.lineTo(u(L+IW*.34),u(t+60));c.closePath();c.fill();c.restore()});
    txt("TOTAL",L+18,y+30,{s:13,w:900,c:d.ink});txt(T,R-16,y+30,{s:22,w:900,c:on,al:"right",max:IW*.52});y+=74}
  else if(d.s==="baris"){bayang(L,y,IW,60,16,d.soft);gbox(L,y,7,60,3,[A,B]);txt("TOTAL BAYAR",L+22,y+30,{s:11,w:900,c:d.muted});txt(T,R-18,y+30,{s:22,w:900,c:ac,al:"right",max:IW-130});y+=74}
  else if(d.s==="besar"){line(L,y,R,y,d.ink,1.5);txt("T O T A L",CX,y+20,{s:9.5,w:800,c:d.muted,al:"center"});txt(T,CX,y+52,{s:34,w:900,c:ac,al:"center",max:IW});gbox(CX-30,y+75,60,4,2,[A,B]);y+=96}
  else if(d.s==="emas"){gbox(L,y,IW,66,12);box(L+4,y+4,IW-8,58,9,null,alpha(on,.4),1);txt("TOTAL",L+22,y+33,{s:13,w:900,c:on});txt(T,R-20,y+33,{s:23,w:900,c:on,al:"right",max:IW-110});y+=80}
  else if(d.s==="neon"){const t=y;add(()=>{c.save();c.shadowColor=A;c.shadowBlur=u(18);rr(L,t,IW,66,20);c.fillStyle=d.soft;c.fill();c.strokeStyle=grad(L,t,IW,t+66);c.lineWidth=u(2);c.stroke();c.restore()});txt("TOTAL",L+20,y+33,{s:12,w:900,c:d.muted});txt(T,R-20,y+33,{s:25,w:900,c:ac2,al:"right",max:IW-100});y+=82}
  else{line(L,y,R,y,d.ink,1.2,[4,3]);txt("TOTAL",L,y+24,{s:15,w:900});txt(T,R,y+24,{s:21,w:900,al:"right",max:IW-80});y+=46;line(L,y,R,y,d.ink,1.2,[4,3]);y+=14}

  /* ---------- PEMBAYARAN ---------- */
  const rek=(data.rekening||[]).filter(r=>r&&String(r.nomor||"").trim());
  if(rek.length){txt("INFO PEMBAYARAN (TRANSFER KE)",L,y+9,{s:10.5,w:800,c:d.muted});y+=24;
    rek.forEach(r=>{box(L,y,IW,60,Math.min(16,d.r),alpha(ac,.08),alpha(ac,.3),1);const j=String(r.jenis||"LAINNYA");
      txt((/^(BCA|BRI|BNI|Mandiri|BSI|CIMB|Permata)$/i.test(j)?"BANK ":"")+j.toUpperCase(),L+14,y+15,{s:10,w:800,c:ac,max:IW-28});txt(r.nomor,L+14,y+33,{s:15,w:900,max:IW-28});r.pemilik&&txt("a.n "+r.pemilik,L+14,y+50,{s:10.5,c:d.muted,max:IW-28});y+=68});y+=4}

  /* ---------- KAKI ---------- */
  if(d.kode){kode(L+30,y,IW-60,30,d.ink);y+=36;txt(data.notaNum||"",CX,y+6,{s:9.5,w:700,c:d.muted,al:"center"});y+=20}
  line(L,y,R,y,d.line,1,[4,3]);y+=12;
  bungkus(cf("footer1","Terima kasih telah menggunakan jasa Sahabatku Delivery."),F(500,10.5,1),IW).forEach(s=>{txt(s,CX,y+8,{s:10.5,it:1,c:d.muted,al:"center"});y+=15});y+=8;
  bungkus(cf("footer2","Pastikan Selalu Order Melalui WhatsApp Resmi Kami:"),F(700,10.5),IW).forEach(s=>{txt(s,CX,y+8,{s:10.5,w:700,al:"center"});y+=15});y+=6;
  {const no_=cf("waNota","0821-1845-415"),wd=Math.min(IW,lebar(no_,F(900,15))+44);box(CX-wd/2,y,wd,32,16,alpha(ac,.11));txt(no_,CX,y+16.5,{s:15,w:900,c:ac,al:"center",max:wd-24});y+=42}

  /* ---------- HISTORY ONGKIR (hanya pratinjau admin) ---------- */
  if(data.history){line(L,y,R,y);y+=10;txt("ONGKIR HISTORY",L,y+9,{s:10.5,w:800,c:d.muted});txt(data.history.length+" item",R,y+9,{s:10.5,c:d.muted,al:"right"});y+=24;
    if(!data.history.length){txt("Belum ada history ongkir.",CX,y+14,{s:11,it:1,c:d.muted,al:"center"});y+=34}
    data.history.forEach(h=>{box(L,y,IW,48,Math.min(12,d.r),d.soft);txt(h.asal+" \u2192 "+h.tujuan,L+12,y+17,{s:11,w:800,max:IW*.6});txt(h.tgl,L+12,y+34,{s:10,c:d.muted});txt("Rp "+h.val,R-12,y+24,{s:11,w:800,c:ac,al:"right"});y+=55})}
  y+=12;

  const cardH=y-cardTop;
  canvas.width=Math.round(u(CW+M*2));canvas.height=Math.round(u(y+M));
  c.fillStyle=d.bg;c.fillRect(0,0,canvas.width,canvas.height);
  c.save();c.shadowColor="rgba(15,23,42,.16)";c.shadowBlur=u(14);c.shadowOffsetY=u(4);rr(X,cardTop,CW,cardH,d.r);c.fillStyle=d.paper;c.fill();c.restore();
  c.save();rr(X,cardTop,CW,cardH,d.r);c.clip();
  if(d.h==="sporty"){c.fillStyle=grad(X,cardTop,10,cardTop+cardH);c.fillRect(u(X),u(cardTop),u(10),u(cardH))}
  ops.forEach(f=>f());
  c.restore();
  rr(X,cardTop,CW,cardH,d.r);c.strokeStyle=d.line;c.lineWidth=u(1);c.stroke();
  canvas.__coverTop=Math.round(u(coverY));
  return canvas;
}

/* baris item untuk contoh */
const CONTOH={notaNum:"NT-20261224-0007",tanggal:"24/12/2026 10.15",kurir:"Budi Santoso",status:"Admin",subtotal:44000,ongkir:10000,total:56000,biayaList:[{nama:"Parkir",nominal:2000}],rekening:[{jenis:"BCA",nomor:"1234567890",pemilik:"Budi Santoso"}],history:null,items:[{nama:"Ayam Geprek Sambal Matah",qty:2,harga:18000,subtotal:36000,kedai:"Warung Bu Sari"},{nama:"Es Teh Manis",qty:2,harga:4000,subtotal:8000,kedai:"Warung Bu Sari"}],keterangan:[]};
const CROWS=[{t:"grp",label:"Warung Bu Sari"},{t:"item",it:{nama:"Ayam Geprek Sambal Matah",qty:2,harga:18000,subtotal:36000}},{t:"item",it:{nama:"Es Teh Manis",qty:2,harga:4000,subtotal:8000}}];
const tmem={};
let tn=0;
function thumb(k,S,warna){
  const um=W.SD_CFG||{},sig=[k,S,(warna||warnaCfg()).join(),um.namaNota,um.alamat,um.footer1,um.footer2,um.waNota,um.logoNota,W.__sdLogoVer||0].join("|");if(tmem[sig])return tmem[sig];
  if(++tn>80){tn=0;for(const x in tmem)delete tmem[x]}
  const c=D.createElement("canvas");
  if(cari(k).k==="bawaan"){if(!W.__gambarNotaBawaan)return"";W.__gambarNotaBawaan(c,CONTOH,S||.55)}else gambar(c,CONTOH,S||.55,CROWS,k,warna);return tmem[sig]=c.toDataURL("image/jpeg",.85);
}

W.NotaDesain={list:DESAIN,kunci,gambar,thumb,warna:warnaCfg,
  /* "bawaan" tetap memakai tata letak asli aplikasi */
  pakai:()=>kunci()!=="bawaan"};

/* Pengaturan Pusat Kontrol langsung diterima semua perangkat (realtime), lalu disimpan di cache */
try{onValue(ref(db,"app_config"),s=>{const v=s.val();v&&W.__sdCfgTerima&&W.__sdCfgTerima(v)})}catch(e){}
