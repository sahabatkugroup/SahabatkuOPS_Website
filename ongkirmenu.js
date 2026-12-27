/* Daftar Ongkir: dipisah menjadi menu "Ongkir" dan "Wilayah" */
(function(){"use strict";
var W=window,D=document,ID="screen-admin-ongkir",sc=D.getElementById(ID);if(!sc)return;
var kids=[].slice.call(sc.children),head=kids[0],bar=kids[1],popup=D.getElementById("admin-ongkir-popup");
if(!head||!bar||!popup)return;
kids.slice(1).forEach(function(el){if(el!==popup)el.setAttribute("data-om",el===bar?"o":"w")});
/* isi Cek Ongkir / Hitung Jarak / 2+ Arah tampil di bawah tombol, bukan popup */
bar.after(popup);popup.classList.add("om-inline");popup.setAttribute("data-om","o");
bar.classList.add("om-bar");
var css=D.createElement("style");css.textContent=
"#"+ID+" [data-om]{display:none}"+
"#"+ID+"[data-view=o] [data-om=o]{display:grid!important}#"+ID+"[data-view=w] [data-om=w]{display:block}#"+ID+"[data-view=w] [data-om=w]#admin-ongkir-kurir-box:empty{display:none}"+
"#"+ID+" .om-menu{display:none}#"+ID+"[data-view=''] .om-menu{display:grid;gap:10px}"+
".om-item{display:flex;align-items:center;gap:13px;width:100%;text-align:left;padding:16px;border-radius:20px;border:1px solid rgba(148,163,184,.22);background:#fff;box-shadow:0 4px 14px rgba(15,23,42,.05);transition:transform .12s}html.dark .om-item{background:#111a2e;border-color:#243049}.om-item:active{transform:scale(.98)}"+
".om-ic{flex:none;width:46px;height:46px;border-radius:15px;display:flex;align-items:center;justify-content:center;color:#fff;background:linear-gradient(135deg,#7C3AED,#A78BFA)}.om-item.w .om-ic{background:linear-gradient(135deg,#0E7490,#22D3EE)}.om-ic svg{width:21px;height:21px}"+
".om-tx{flex:1;min-width:0}.om-tx b{display:block;font-size:14px;font-weight:900;color:#0f172a}html.dark .om-tx b{color:#f1f5f9}.om-tx em{display:block;font-style:normal;font-size:11px;color:#8b99b3;margin-top:3px}.om-go{color:#94a3b8;flex:none;width:17px;height:17px}"+
"#"+ID+" .om-bar{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:6px}#"+ID+" .om-bar>button{width:100%;min-width:0;padding:9px 2px;border-radius:13px;font-size:11px;line-height:1.2;white-space:nowrap;display:flex;flex-direction:column;align-items:center;gap:5px;background:transparent!important;background-image:none!important;color:#64748b!important;box-shadow:none!important}#"+ID+" .om-bar>button svg{width:18px;height:18px}html.dark #"+ID+" .om-bar>button{color:#94a3b8!important}#"+ID+" .om-bar>button.on,html.dark #"+ID+" .om-bar>button.on{background:linear-gradient(135deg,#7C3AED,#9333EA)!important;color:#fff!important;box-shadow:0 6px 14px rgba(124,58,237,.28)!important}"+
"#"+ID+" .om-inline{position:static!important;background:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;padding:0!important;display:grid!important;grid-template-columns:minmax(0,1fr);justify-items:stretch!important;z-index:auto!important}#"+ID+":not([data-view=o]) .om-inline,#"+ID+" .om-inline.hidden{display:none!important}#"+ID+" .om-inline>div{width:100%!important;max-width:none!important;margin:0!important;border-radius:22px;padding:16px;box-shadow:0 4px 16px rgba(15,23,42,.06)}#"+ID+" .om-inline>div>button{display:none}#"+ID+" .om-inline>div>div{margin-top:0}#"+ID+" .om-inline input,#"+ID+" .om-inline select{padding:12px 13px;font-size:13px;border-radius:13px}";
D.head.appendChild(css);
function item(v,ic,t,s){return'<button type="button" class="om-item '+v+'" data-v="'+v+'"><span class="om-ic"><i data-lucide="'+ic+'"></i></span><span class="om-tx"><b>'+t+'</b><em>'+s+'</em></span><i data-lucide="chevron-right" class="om-go"></i></button>'}
var menu=D.createElement("div");menu.className="om-menu";menu.innerHTML=item("o","calculator","Ongkir","Cek Ongkir, Hitung Jarak, 2+ Arah")+item("w","map","Wilayah","Tambah wilayah, dilihat kurir, daftar wilayah");
head.after(menu);
var title=head.querySelector("h3"),sub=head.querySelector("p"),T={"":["Wilayah & Ongkir","Pilih menu"],o:["Ongkir","Cek tarif & hitung jarak"],w:["Wilayah","Kelola tarif antar wilayah"]};
var MODE=["normal","jarak","rahasia"],IKON=["search","map-pin","route"],tombol=[].slice.call(bar.children),asli=W.showAdminOngkirMode;
tombol.forEach(function(b,i){b.insertAdjacentHTML("afterbegin",'<i data-lucide="'+IKON[i]+'"></i>')});
function tandai(m){tombol.forEach(function(b,i){b.classList.toggle("on",MODE[i]===m)})}
W.showAdminOngkirMode=function(m){asli&&asli(m);tandai(m)};
/* judul header paling atas mengikuti menu yang sedang dibuka */
var APPBAR={"":"Daftar Ongkir",o:"Ongkir",w:"Wilayah Ongkir"};
function judulAtas(){var h=D.getElementById("app-bar-title"),t=APPBAR[sc.getAttribute("data-view")||""];sc.classList.contains("active")&&h&&h.textContent!==t&&(h.textContent=t)}
var ht=D.getElementById("app-bar-title");ht&&new MutationObserver(judulAtas).observe(ht,{childList:true,characterData:true,subtree:true});
function show(v){sc.setAttribute("data-view",v);if(v==="o"&&popup.classList.contains("hidden"))W.showAdminOngkirMode("normal");title&&(title.textContent=T[v][0]);sub&&(sub.textContent=T[v][1]);W.lucide&&W.lucide.createIcons();judulAtas()}
menu.onclick=function(e){var b=e.target.closest("[data-v]");b&&show(b.dataset.v)};
/* kembali (tombol HP / header): dari isi menu ke daftar menu dulu */
W.__omBack=function(){if(!sc.classList.contains("active"))return false;if(sc.getAttribute("data-view")){show("");return true}return false};
/* pintasan: langsung ke isi menu */
var target=null;
W.sdBukaOngkir=function(v){target=v;W.navigateTo&&W.navigateTo(ID);if(sc.classList.contains("active")){show(v);target=null;wasOn=true}};
var wasOn=sc.classList.contains("active");
new MutationObserver(function(){var on=sc.classList.contains("active");if(on&&!wasOn){show(target||"");target=null}wasOn=on;on&&setTimeout(judulAtas,0)}).observe(sc,{attributes:true,attributeFilter:["class"]});
show("");
})();
