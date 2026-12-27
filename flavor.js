/* Penanda varian aplikasi: "driver" (khusus kurir) atau "ops" (khusus manajemen/owner/admin). Dimuat sebelum script lain. */
(function(){
  var F=window.SD_FLAVOR="ops";
  document.documentElement.setAttribute("data-flavor",F);
  /* Sesi lama yang tidak cocok dengan aplikasi ini dibersihkan supaya tidak langsung masuk ke mode yang salah. */
  try{
    var s=JSON.parse(localStorage.getItem("sahabatku_session")||"null");
    if(s){
      var ok=F==="driver"?s.role==="kurir":(s.role==="owner"||s.role==="manajemen");
      if(!ok)localStorage.removeItem("sahabatku_session");
    }
  }catch(e){}
  /* Tampilan layar awal: logo launcher lebih besar & rapi; OPS memakai warna berbeda (navy-indigo) */
  var css='@media(min-height:621px){#screen-login .lg-logo{width:112px;height:112px;border-radius:32px}}'
   +'#screen-login .lg-logo img{object-fit:cover}';
  if(F==="ops"){
    css+='html[data-flavor=ops] #screen-login.login-gradient-bg{background:radial-gradient(120% 80% at 18% 0%,#3446d6 0%,transparent 55%),radial-gradient(90% 60% at 95% 20%,#6a5cff 0%,transparent 50%),linear-gradient(165deg,#050a26,#0f1b66 48%,#2438b8)!important}'
     +'html[data-flavor=ops] #screen-login.login-gradient-bg:before{background:radial-gradient(circle at 18% 12%,rgba(120,140,255,.28),transparent 45%),radial-gradient(circle at 88% 78%,rgba(255,255,255,.10),transparent 50%)}'
     +'html[data-flavor=ops] .lg-go{background:linear-gradient(135deg,#1a2a9c,#5468ff)!important;box-shadow:0 16px 26px -14px rgba(60,80,255,.9),inset 0 1px 0 rgba(255,255,255,.25)!important}'
     +'html[data-flavor=ops] #screen-login .lg-hero-img{filter:none!important;will-change:transform}'
     +'html[data-flavor=ops] #screen-login .lg-glow{background:rgba(0,4,40,.45)}';
  }
  var st=document.createElement("style");st.id="flavor-style";st.textContent=css;(document.head||document.documentElement).appendChild(st);
  /* Teks kecil di halaman login */
  function brand(){
    try{
      var p=document.querySelector("#screen-login .lg-sub");
      if(p)p.textContent=F==="driver"?"Aplikasi Driver \u2022 khusus akun kurir":"Aplikasi OPS \u2022 khusus akun manajemen";
    }catch(e){}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",brand);else brand();
})();
