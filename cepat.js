/* Cache per perangkat untuk data realtime: tampilkan simpanan terakhir seketika,
   lalu langsung diperbarui begitu data server masuk (listener tetap realtime). */
import{onValue as asli}from"./fb.js";
const P="sdq1:",MAKS=6e5,tunda=new Map;
/* data akun tidak disimpan di perangkat */
const RAHASIA=/\/(users|manajemen_sahabatku)(\/|$)/;
const kunci=q=>{try{const u=q.toString();if(RAHASIA.test(u))return"";const id=q._queryIdentifier;return P+u+(id&&id!=="default"?"|"+id:"")}catch{return""}};
const tiru=v=>({val:()=>v,exists:()=>v!==null&&v!==void 0,forEach(f){Object.keys(v||{}).some(k=>f(Object.assign(tiru(v[k]),{key:k}))===!0)}});
/* jatah simpanan dibatasi agar memori HP (localStorage) tidak penuh dan fitur lain tetap bisa menyimpan */
function penuh(k,str){let n=str.length;for(let i=0;i<localStorage.length;i++){const x=localStorage.key(i);x!==k&&x.startsWith(P)&&(n+=(localStorage.getItem(x)||"").length)}return n>25e5}
function simpan(k,s){tunda.set(k,s),tunda.size===1&&setTimeout(()=>{tunda.forEach((str,key)=>{try{str===null||penuh(key,str)?localStorage.removeItem(key):localStorage.setItem(key,str)}catch{try{Object.keys(localStorage).filter(x=>x.startsWith(P)).forEach(x=>localStorage.removeItem(x))}catch{}}}),tunda.clear()},600)}
export function onValue(q,cb,...lain){const k=kunci(q);if(!k)return asli(q,cb,...lain);let terakhir=null;
  try{const r=localStorage.getItem(k);if(r){terakhir=r;const v=JSON.parse(r);let batal=!1;queueMicrotask(()=>{batal||cb(tiru(v))});const lepas=asli(q,s=>{batal=!0,teruskan(s)},...lain);return()=>{batal=!0,lepas&&lepas()}}}catch{}
  return asli(q,teruskan,...lain);
  function teruskan(snap){let s=null;try{const v=snap.val();s=JSON.stringify(v===void 0?null:v)}catch{}s!==terakhir&&(terakhir=s,simpan(k,s&&s.length<MAKS?s:null));cb(snap)}
}
