// Wann läuft welches Event? Gemeinsame Zeiträume für die Event-Läden (eventlaeden/) und die Abenteuer in der Lobby
// (lobby/js/abenteuer.js).
//
// Feste haben einen automatischen Zeitraum (WHEN). Admins können ihn auf der Seite „Event-Läden“ fest setzen oder das
// Event ausschalten; das liegt in Supabase (eventlaeden/supabase.sql). Jadefest, Portal-Event und
// „Admin gegen Admin“ haben einen einmaligen Termin (WHEN), davor und danach sind sie im Spiel geschlossen.
// Alle Tage gelten nach deutscher Zeit, vom ersten Tag 0 Uhr bis zum letzten Tag 24 Uhr.

/** Events ohne eigenen Laden, deren Zeitraum Admins setzen. */
export const ABENTEUER_EVENTS=[{id:'jadefest',name:'Jadefest',termin:'5. bis 14.2.2027'},{id:'portalevent',name:'Portal-Event',termin:'2. bis 4.7.2027'},{id:'adminevent',name:'Admin gegen Admin',termin:'10.4.2027'}];

const D=(y,m,d)=>new Date(y,m-1,d);
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return D(y,mo,da);}
const CNY={2025:[1,29],2026:[2,17],2027:[2,6],2028:[1,26],2029:[2,13],2030:[2,3]};
const HOLI={2025:[3,14],2026:[3,4],2027:[3,22],2028:[3,11],2029:[3,1],2030:[3,20]};
export const WHEN={
 adminevent:y=>y===2027?[D(2027,4,10),D(2027,4,10)]:null,
 portalevent:y=>y===2027?[D(2027,7,2),D(2027,7,4)]:null,
 jadefest:y=>y===2027?[D(2027,2,5),D(2027,2,14)]:null,
 silvester:y=>[D(y,12,31),D(y+1,1,1)],
 cny:y=>CNY[y]&&[D(y,...CNY[y]),addD(D(y,...CNY[y]),14)],
 valentin:y=>[D(y,2,14),D(y,2,14)],
 karneval:y=>{const e=easter(y);return[addD(e,-52),addD(e,-46)];},
 stpatrick:y=>[D(y,3,17),D(y,3,17)],
 ostern:y=>{const e=easter(y);return[addD(e,-2),addD(e,1)];},
 holi:y=>HOLI[y]&&[addD(D(y,...HOLI[y]),-1),D(y,...HOLI[y])],
 geburtstag:y=>[D(y,6,1),D(y,6,7)],
 sommer:y=>[D(y,6,21),D(y,9,15)],
 einheit:y=>[D(y,10,3),D(y,10,3)],
 oktoberfest:y=>{let s=D(y,10,1);while(s.getDay()!==0)s=addD(s,1);const end=s<D(y,10,3)?D(y,10,3):s;return[addD(s,-15),end];},
 halloween:y=>[D(y,10,31),D(y,10,31)],
 thanksgiving:y=>{let d=D(y,11,1);while(d.getDay()!==4)d=addD(d,1);d=addD(d,21);return[d,d];},
 advent:y=>{let a4=D(y,12,24);while(a4.getDay()!==0)a4=addD(a4,-1);return[addD(a4,-21),D(y,12,23)];},
 weihnachten:y=>[D(y,12,24),D(y,12,26)],
};
// Uhrzeit in Deutschland, egal wo der Browser steht
const inDeutschland=ms=>new Date(new Date(ms).toLocaleString('en-US',{timeZone:'Europe/Berlin'}));
const now=inDeutschland(Date.now());
export const TODAY=D(now.getFullYear(),now.getMonth()+1,now.getDate());
export function rangeFor(id,y,zeit){const z=zeit[id];if(z&&z.modus==='aus')return null;if(z&&z.modus==='fest'&&/^\d{2}-\d{2}$/.test(z.start)&&/^\d{2}-\d{2}$/.test(z.ende)){const [sm,sd]=z.start.split('-').map(Number),[em,ed]=z.ende.split('-').map(Number);const a=D(y,sm,sd);let b=D(y,em,ed);if(b<a)b=D(y+1,em,ed);return[a,b];}const f=WHEN[id];return f?f(y):null;}
/** Der laufende oder nächste Zeitraum [Start, Ende] oder null, wenn keiner feststeht. */
export function nextOcc(id,zeit){const Y=TODAY.getFullYear();for(const y of [Y-1,Y,Y+1,Y+2]){const r=rangeFor(id,y,zeit);if(r&&r[1]>=TODAY)return r;}return null;}
/** Fällt der Zeitpunkt (ms) in einen Zeitraum des Events? */
export function imZeitraum(id,ms,zeit){const d=inDeutschland(ms),Y=d.getFullYear();return [Y-1,Y].some(y=>{const r=rangeFor(id,y,zeit);return !!r&&d>=r[0]&&d<addD(r[1],1);});}
export const fmt=d=>`${d.getDate()}.${d.getMonth()+1}.${d.getFullYear()}`;
export function fmtRange([a,b]){if(+a===+b)return fmt(a);if(a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth())return `${a.getDate()}.–${fmt(b)}`;if(a.getFullYear()===b.getFullYear())return `${a.getDate()}.${a.getMonth()+1}.–${fmt(b)}`;return `${fmt(a)} – ${fmt(b)}`;}

// ── Gesetzte Zeiträume (Supabase, zuletzt bekannte im Browser gemerkt) ──
const ZKEY='coinmaster.eventlaeden.zeit';
export function gemerkteZeiten(){try{return JSON.parse(localStorage.getItem(ZKEY)||'{}')||{};}catch(e){return {};}}
/** Liste vom Server → {id: Zeitraum}, dabei im Browser merken. */
export function merkeZeiten(list){const z={};(list||[]).forEach(x=>{if(x&&x.id)z[x.id]={modus:x.modus,start:x.start,ende:x.ende,geaendert:x.geaendert,von:x.von};});try{localStorage.setItem(ZKEY,JSON.stringify(z));}catch(e){}return z;}
export async function ladeZeiten(){const j=await rpc('eventlaeden_laden',{});return merkeZeiten(Array.isArray(j)?j:[]);}
let zcfgP=null;
function zcfg(){zcfgP??=import(`../checkliste/js/config.js?v=${Date.now()}`).then(m=>({url:(m.SUPABASE_URL||'').replace(/\/+$/,''),key:m.SUPABASE_KEY||''}),()=>{zcfgP=null;return{url:'',key:''};});return zcfgP;}
export async function rpc(name,args){const c=await zcfg();if(!c.url||!c.key){const e=new Error('Supabase ist noch nicht eingerichtet (checkliste/js/config.js).');e.missing=true;throw e;}
  const headers={apikey:c.key,'Content-Type':'application/json',Accept:'application/json'};if(c.key.startsWith('eyJ'))headers.Authorization=`Bearer ${c.key}`;
  let r;try{r=await fetch(`${c.url}/rest/v1/rpc/${name}`,{method:'POST',headers,body:JSON.stringify(args||{}),cache:'no-store'});}catch(e){throw new Error('Keine Verbindung zu Supabase.');}
  let j=null;try{j=await r.json();}catch(e){}
  if(!r.ok){if(r.status===404||(j&&j.code==='PGRST202')){const e=new Error('Die Zeiträume sind in Supabase noch nicht eingerichtet: einmalig eventlaeden/supabase.sql im SQL Editor ausführen.');e.missing=true;throw e;}throw new Error((j&&j.message)||`Supabase-Fehler ${r.status}`);}
  if(j&&j.fehler)throw new Error(j.fehler);return j;}
