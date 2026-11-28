// Roblox Vorschau-Galerie: Zäune, Tore, Bäume, Früchte, Pet, Spieler-Hand und Ernte als 3D-Kacheln.
// Ein WebGL-Canvas für alle Kacheln (Scissor je Kachel). Braucht THREE r128 global.
const T=THREE;
const R=new T.WebGLRenderer({antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setClearColor(0,0);
R.domElement.id='galCanvas';R.domElement.setAttribute('aria-hidden','true');document.body.appendChild(R.domElement);
const M={};
const mat=(c,e,f)=>{const k=c+(e?'e':'')+(f?'f':'');return M[k]||(M[k]=new T.MeshLambertMaterial(e?{color:c,emissive:c,emissiveIntensity:.9,flatShading:!!f}:{color:c,flatShading:!!f}))};
const add=(o,x,y,z,p)=>{o.position.set(x,y,z);p.add(o);return o};
const box=(w,h,d,c,x,y,z,p,e)=>add(new T.Mesh(new T.BoxGeometry(w,h,d),mat(c,e)),x,y,z,p);
const sph=(r,c,x,y,z,p,s=14)=>add(new T.Mesh(new T.SphereGeometry(r,s,s-3),mat(c)),x,y,z,p);
const cyl=(a,b,h,c,x,y,z,p,n=10)=>add(new T.Mesh(new T.CylinderGeometry(a,b,h,n),mat(c)),x,y,z,p);
const cone=(r,h,c,x,y,z,p)=>add(new T.Mesh(new T.ConeGeometry(r,h,6),mat(c)),x,y,z,p);
const blob=(r,c,x,y,z,p,e)=>add(new T.Mesh(new T.IcosahedronGeometry(r,1),mat(c,e,1)),x,y,z,p);
let CUR=null,NDs=0;const fx=[];fx.push=function(f){f.o=CUR;return Array.prototype.push.call(this,f)};
const tor=(r,t,c,x,y,z,p,e)=>add(new T.Mesh(new T.TorusGeometry(r,t,6,24),mat(c,e)),x,y,z,p);
const gem=(r,c,x,y,z,p,d=0)=>add(new T.Mesh(new T.IcosahedronGeometry(r,d),mat(c,1,1)),x,y,z,p);
const gs=(r,c,x,y,z,p)=>{const m=sph(r,c,x,y,z,p);m.material=mat(c,1);return m};
const sp=(i,n)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.4;return[Math.cos(a)*r,y,Math.sin(a)*r]};
const spk=(dir,l,r,c,p,e,R=.5,o=[0,0,0])=>{const m=cone(r,l,c,0,0,0,p);if(e)m.material=mat(c,1);const d=new T.Vector3(dir[0],dir[1],dir[2]).normalize(),k=R+l/2-.05;m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);m.position.set(d.x*k+o[0],d.y*k+o[1],d.z*k+o[2]);return m};
function pts(g,n,c,w,h,spd,dir,zs=.4,sz=.12){const a=[];for(let i=0;i<n;i++){const m=box(sz,sz,sz,c,0,0,0,g,true);m.userData.keep=1;a.push(m)}fx.push(t=>a.forEach((m,i)=>{const p=(t*spd+i/n)%1,q=dir?(dir>0?p:1-p):.15+.8*Math.abs(Math.sin(i*5.1));m.position.set(Math.sin(i*12.9)*w,q*h,Math.cos(i*7.3)*w*zs);m.scale.setScalar(Math.sin(p*Math.PI)+.01);m.rotation.y=t*3+i}))}
function arc(g,x1,x2,y,c){const n=12,geo=new T.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute('position',new T.BufferAttribute(pos,3));const l=new T.Line(geo,new T.LineBasicMaterial({color:c}));l.frustumCulled=false;g.add(l);fx.push(t=>{const k=Math.floor(t*14);for(let i=0;i<n;i++){const e=i>0&&i<n-1;pos.set([x1+(x2-x1)*i/(n-1),y+(e?Math.sin(k*91.7+i*13.1)*.25:0),e?Math.cos(k*53.3+i*7.7)*.15:0],i*3)}geo.attributes.position.needsUpdate=true;l.visible=Math.sin(t*20)>-.7})}
function sw(g,x,c,i){let p=g;const qs=[];for(let s=0;s<4;s++){const q=new T.Group();q.position.set(s?0:x,s?.5:.4,0);p.add(q);box(.2,.5,.2,c,0,.25,0,q);qs.push(q);p=q}fx.push(t=>qs.forEach((q,s)=>q.rotation.z=Math.sin(t*2+i+s*.8)*.22))}
const FR={
fire:g=>{gs(.5,0xff4a10,0,0,0,g);const fl=[[0,0xffd23f,.6,.17],[.2,0xff8a00,.45,.13],[-.2,0xff2a00,.4,.12]].map(a=>{const c=cone(a[3],a[2],a[1],a[0],.7,0,g);c.material=mat(a[1],1);return c});fx.push(t=>fl.forEach((c,i)=>{c.scale.y=1+.35*Math.sin(t*13+i*2);c.position.y=.5+.25*c.scale.y}))},
ice:g=>{[-.24,.24].forEach(x=>{gem(.32,0x6fe0ff,x,-.1,0,g,1);for(let i=0;i<3;i++)spk([Math.cos(i*2.1),.7,Math.sin(i*2.1)],.3,.07,0xffffff,g,1,.32,[x,-.1,0])});box(.05,.4,.05,0xbff6ff,0,.4,0,g);const o=new T.Group();g.add(o);gem(.08,0xffffff,.75,0,0,o);gem(.07,0xaaf0ff,-.75,.2,0,o);fx.push(t=>o.rotation.y=t*2)},
galaxy:g=>{sph(.52,0x2a1466,0,0,0,g);for(let i=0;i<14;i++){const p=sp(i,14);gs(.05,[0xffffff,0xff9ae6,0x7fe8ff][i%3],p[0]*.52,p[1]*.52,p[2]*.52,g)}const r=tor(.8,.04,0xffd23f,0,0,0,g,1),r2=tor(.65,.03,0xff5ad8,0,0,0,g,1);r.rotation.x=1.2;r2.rotation.set(.4,.8,0);fx.push(t=>{r.rotation.z=t*1.5;r2.rotation.z=-t*2})},
gold:g=>{sph(.5,0xffc400,0,0,0,g);[[.17,.17,.43,0xff2bd6],[-.17,.17,.43,0x00e5ff],[0,.38,.32,0x9dff2b]].forEach(p=>gs(.07,p[3],p[0],p[1],p[2],g));const h=tor(.55,.04,0xffe27a,0,.85,0,g,1);h.rotation.x=Math.PI/2;fx.push(t=>{h.rotation.z=t*2;h.position.y=.85+Math.sin(t*3)*.07})},
crystal:g=>{gem(.45,0xff5ac8,0,-.1,0,g);gem(.3,0xff9ae6,0,.35,0,g);const o=new T.Group();g.add(o);for(let i=0;i<4;i++){const a=i*Math.PI/2;gem(.1,0xffffff,Math.cos(a)*.8,Math.sin(i*2)*.3,Math.sin(a)*.8,o)}fx.push(t=>o.rotation.y=t*1.8)},
dragon:g=>{sph(.45,0xff2d95,0,0,0,g);for(let i=0;i<12;i++)spk(sp(i,12),.35,.09,i%2?0x3df06a:0x1fc454,g,0,.45);spk([0,1,0],.4,.1,0x3df06a,g,0,.45);const a=tor(.7,.02,0xff2d95,0,0,0,g,1);a.rotation.x=1;fx.push(t=>a.rotation.z=t*2)},
leere:g=>{sph(.55,0x120818,0,0,0,g);const rs=[0,1,2].map(i=>{const r=tor(.57,.025,0xb04dff,0,0,0,g,1);r.rotation.set(i*1.05,i*.7,0);return r});const o=new T.Group();g.add(o);for(let i=0;i<5;i++)gs(.06,0xe0a0ff,Math.cos(i*1.26)*.85,Math.sin(i*2.1)*.35,Math.sin(i*1.26)*.85,o);fx.push(t=>{rs.forEach((r,i)=>r.rotation.z=t*(1+i*.6));o.rotation.y=-t*1.4})}};
const fruit=(t,full)=>{const g=new T.Group();FR[t](g);if(full){if(FX2[t])FX2[t](g);flare(g,FCL[t],2.6);for(let i=0;i<6;i++){const p=sp(i*2,12);neb(0xffffff,.045,p[0]*.5,p[1]*.5,p[2]*.5,g).material.opacity=.75}{const q1=box(.2,.02,.02,0xffffff,.3,.3,.45,g,true),q2=box(.02,.2,.02,0xffffff,.3,.3,.45,g,true);fx.push(t=>{const k=Math.max(.001,Math.sin(t*2.2));q1.scale.setScalar(k);q2.scale.setScalar(k);q1.rotation.z=q2.rotation.z=t})}}return g};
const neon=[];
const F=[
['Holzzaun',g=>{[-2.5,0,2.5].forEach(x=>box(.4,1.9,.4,0x7a4a22,x,.95,0,g));[.55,1.25].forEach(y=>box(5.2,.18,.14,0x9a6232,0,y,-.1,g));for(let i=0;i<10;i++){const x=-2.25+i*.5;box(.34,1.5,.1,0xf1dcae,x,.8,.1,g);box(.24,.24,.1,0xf1dcae,x,1.58,.1,g).rotation.z=Math.PI/4}}],
['Steinmauer',g=>{const P=[0x8a8d92,0x9c9fa4,0x777a80];for(let r=0;r<4;r++){const o=r%2,xs=o?[-1.5,-.5,.5,1.5]:[-2,-1,0,1,2];xs.forEach((x,i)=>box(.96,.43,.8,P[(i+r)%3],x,.22+r*.45,0,g));if(o)[-2.25,2.25].forEach(x=>box(.46,.43,.8,P[r%3],x,.22+r*.45,0,g))}box(5.3,.22,1,0x585c62,0,1.9,0,g)}],
['Eisenzaun',g=>{[-2.5,0,2.5].forEach(x=>{box(.3,2.4,.3,0x1b1b22,x,1.2,0,g);sph(.22,0xe6b422,x,2.55,0,g)});[.35,1.75].forEach(y=>box(5.2,.12,.12,0x1b1b22,0,y,0,g));for(let i=0;i<13;i++){const x=-2.2+i*.37;cyl(.04,.04,2,0x2a2a33,x,1.1,0,g);cone(.1,.32,0xe6b422,x,2.26,0,g)}}],
['Baumstamm-Zaun',g=>{[-2.4,0,2.4].forEach(x=>{cyl(.27,.3,1.7,0x6b4423,x,.85,0,g);cyl(.28,.28,.06,0xd9b27c,x,1.72,0,g)});[.6,1.2].forEach((y,i)=>[-1.2,1.2].forEach(x=>{cyl(.16,.16,2.5,0x80552e,x,y,i?.2:-.2,g).rotation.z=Math.PI/2}))}],
['Neon-Zaun',g=>{[-2.5,0,2.5].forEach(x=>box(.3,2.1,.3,0x16161f,x,1.05,0,g));[[.5,0x00e5ff],[1.1,0xff2bd6],[1.7,0x9dff2b]].forEach(a=>box(5.2,.14,.14,a[1],0,a[0],0,g,true));for(let i=0;i<6;i++)box(.05,1.4,.05,0x00e5ff,-2.1+i*.84,1.1,0,g,true);neon.push(mat(0x00e5ff,true),mat(0xff2bd6,true),mat(0x9dff2b,true))}],
['Hecke',g=>{box(5.2,.35,1.1,0x6b4a2a,0,.18,0,g);box(5,1.2,.9,0x2f8f3a,0,.95,0,g);for(let i=0;i<7;i++)blob(.55,[0x2f8f3a,0x3aa64a,0x27782f][i%3],-2.2+i*.73,1.65+(i%2)*.1,0,g);for(let i=0;i<9;i++)sph(.12,[0xff4d6d,0xffd23f,0xffffff][i%3],-2.1+i*.52,.7+(i*37%5)*.18,.47,g,7)}],
['Lava-Zaun',g=>{box(5.4,.5,1,0x2a1a1a,0,.25,0,g);[-2.5,0,2.5].forEach(x=>{box(.5,2,.5,0x1a1010,x,1.25,0,g);const c=cone(.22,.7,0xffc400,x,2.55,0,g);c.material=mat(0xffc400,1);fx.push(t=>{c.scale.y=1+.4*Math.sin(t*12+x);c.position.y=2.45+.3*c.scale.y})});const lm=mat(0xff4a00,true);for(let i=0;i<9;i++)box(.3,1.5+(i%3)*.3,.3,0xff4a00,-2+i*.5,1.25+(i%3)*.15,0,g,true);fx.push(t=>lm.emissiveIntensity=.6+.5*Math.sin(t*3));pts(g,14,0xffa000,2.5,3,.5,1,.3,.12)}],
['Eis-Zaun',g=>{box(5.4,.35,1,0xe8fbff,0,.18,0,g);for(let i=0;i<9;i++){const h=1.4+(i%4)*.4;cone(.22+(i%3)*.05,h,0x8fe6ff,-2.2+i*.55,.3+h/2,0,g).rotation.z=(i%3-1)*.08}const tw=[];for(let i=0;i<5;i++)tw.push(gem(.14,0xffffff,-2+i,1.2+(i%3)*.5,.3,g));fx.push(t=>tw.forEach((m,i)=>m.scale.setScalar(.6+.5*Math.sin(t*4+i*1.7))));pts(g,16,0xffffff,2.6,2.8,.25,-1,.3,.1)}],
['Blitz-Zaun',g=>{[-2.5,0,2.5].forEach(x=>{cyl(.25,.3,2,0x2b2b38,x,1,0,g);gs(.3,0xfff27a,x,2.2,0,g);tor(.4,.04,0x7fd8ff,x,1.4,0,g,1).rotation.x=Math.PI/2});arc(g,-2.5,0,2.2,0xfff27a);arc(g,0,2.5,2.2,0xfff27a);arc(g,-2.5,2.5,2.5,0x7fd8ff);arc(g,-2.5,0,1.4,0x7fd8ff);arc(g,0,2.5,1.4,0x7fd8ff);pts(g,10,0xfff27a,2.5,2.6,.8,0,.3,.1)}],
['Candy-Zaun',g=>{for(let i=0;i<8;i++){const x=-2.1+i*.6;for(let s=0;s<6;s++)cyl(.1,.1,.3,s%2?0xffffff:0xff3b5c,x,.15+s*.3,0,g);tor(.18,.07,0xff3b5c,x,1.95,0,g)}[-2.5,2.5].forEach((x,i)=>{cyl(.06,.06,2.2,0xffffff,x,1.1,0,g);const hd=new T.Group();hd.position.set(x,2.6,0);g.add(hd);[[.5,0xff5ac8,.12],[.35,0xffffff,.16],[.2,0xff5ac8,.2]].forEach(a=>cyl(a[0],a[0],a[2],a[1],0,0,0,hd,16).rotation.x=Math.PI/2);fx.push(t=>hd.rotation.z=t*(i?-2:2))});pts(g,10,0xff9ae6,2.5,2.6,.4,1,.3,.1)}],
['Galaxie-Zaun',g=>{box(5.4,.3,.8,0x1a1040,0,.15,0,g);[-2.5,0,2.5].forEach((x,i)=>{box(.4,2.2,.4,0x2a1466,x,1.4,0,g);const o=new T.Group();o.position.set(x,2.9,0);g.add(o);gs(.25,[0xff9ae6,0x7fe8ff,0xffd23f][i],.7,0,0,o);tor(.7,.02,0xffffff,0,0,0,o,1).rotation.x=Math.PI/2;gs(.18,0x9d6bff,0,0,0,o);fx.push(t=>o.rotation.y=t*(1.5+i*.5))});[.7,1.4].forEach(y=>box(5.2,.1,.1,0x9d6bff,0,y,0,g,true));pts(g,18,0xffffff,2.6,3,.3,0,.3,.1)}],
['Atlantis-Zaun',g=>{box(5.4,.4,1,0xe6d2a0,0,.2,0,g);[-2.5,0,2.5].forEach((x,i)=>{box(.45,1.7,.45,0x2a8a8a,x,1.25,0,g);[0,1,2].forEach(k=>cone(.15,.7,[0xff7a9a,0xff9a3a,0xff5ac8][(i+k)%3],x+(k-1)*.22,2.3+(k%2)*.15,0,g))});for(let i=0;i<8;i++)sw(g,-2.1+i*.6,i%2?0x2dd16a:0x1fa854,i);pts(g,14,0x9fefff,2.5,3.2,.35,1,.3,.14)}],
['Engel-Zaun',g=>{[-2,0,2].forEach((x,i)=>blob(.7+i%2*.1,0xffffff,x,.4,0,g));[-2.5,0,2.5].forEach((x,i)=>{box(.35,1.8,.35,0xffffff,x,1.2,0,g);box(.5,.12,.5,0xffd23f,x,2.15,0,g);const h=tor(.35,.04,0xffe27a,x,2.7,0,g,1);h.rotation.x=Math.PI/2;fx.push(t=>{h.position.y=2.7+Math.sin(t*2+i)*.1;h.rotation.z=t*2})});for(let i=0;i<10;i++){const x=-2.25+i*.5,h=1.5+(i%2)*.4;box(.3,h,.08,0xffffff,x,.5+h/2,.2,g).rotation.z=x/2.5*.25}pts(g,14,0xffe27a,2.5,3,.4,1,.3,.1)}],
['Geister-Zaun',g=>{box(5.4,.35,1,0x2a2236,0,.18,0,g);[-2.5,0,2.5].forEach((x,i)=>{box(.45,1.9,.45,0x3a2f4a,x,1.3,0,g);const c=cone(.2,.6,0x7dff9a,x,2.6,0,g);c.material=mat(0x7dff9a,1);fx.push(t=>{c.scale.y=1+.4*Math.sin(t*10+i*2);c.position.y=2.5+.25*c.scale.y})});for(let i=0;i<8;i++){const x=-2.1+i*.6;cyl(.07,.07,1.8,0xe8e4d0,x,1.1,0,g);sph(.13,0xe8e4d0,x,2,0,g,8);sph(.13,0xe8e4d0,x,.25,0,g,8)}sph(.4,0xf2f2e8,0,2.1,.35,g);[-.15,.15].forEach(x=>gs(.09,0x7dff9a,x,2.15,.7,g));pts(g,12,0x7dff9a,2.5,3,.3,1,.3,.12)}]];
const TC=[
['Feuer-Apfelbaum',{tr:0x3a1a10,lv:[0xff5a1a,0xff8a1a,0xd62a0a],fr:'fire',n:9,e:1,pf:[0xffa000,1]}],
['Eis-Kirschbaum',{tr:0x9fd8ff,lv:[0xbdf2ff,0x8fe3ff,0xe8fbff],fr:'ice',n:10,pf:[0xffffff,-1]}],
['Galaxie-Orangenbaum',{tr:0x2a1466,lv:[0x4a2aa8,0x6a3fd8,0x3a1f80],fr:'galaxy',n:9,pf:[0xffffff,0]}],
['Gold-Palme',{palm:1,tr:0xe6b422,tr2:0xb98a10,fc:[0x2dd16a,0xffd23f],fr:'gold',n:4,pf:[0xffe27a,1]}],
['Kristall-Birnbaum',{tr:0xff9ae6,lv:[0xff5ac8,0xff7de0,0xd65cff],fr:'crystal',n:9,e:1,pf:[0xffffff,0]}],
['Drachenbaum',{tr:0x2a7a3a,lv:[0x2dd16a,0x1fa854,0x3df06a],fr:'dragon',n:8,sp:0x3df06a,pf:[0xff7a1a,1]}],
['Void-Baum',{tr:0x1a1020,lv:[0x3a1860,0x2a1048,0x4a2078],fr:'leere',n:8,pf:[0xb04dff,1]}],
['Regenbogen-Baum',{tr:0xffffff,lv:[0xff4d6d,0xffa31a,0xffe14d,0x4dd65a,0x4dabff,0xb04dff],fr:'crystal',n:10,e:1,pf:[0xffffff,0]}]];
function makeTree(cf,ti){const G=new T.Group(),tk=new T.Group(),cn=new T.Group(),pg=new T.Group();G.scale.setScalar(1.2);G.add(tk,cn,pg);
let rs=ti*7+3;const rnd=()=>(rs=(rs*9301+49297)%233280)/233280;const fs=[];
if(cf.palm){
for(let k=0;k<8;k++)cyl(.38-.02*k,.45-.02*k,.75,k%2?cf.tr:cf.tr2,k*k*.035,.35+k*.7,0,tk).rotation.z=-k*.05;
cn.position.set(1.8,5.5,0);
for(let a=0;a<8;a++){const fr=new T.Group();fr.rotation.y=a*Math.PI/4;
[[1.8,.5,.2,.9,.2],[1.6,.4,-.45,2.4,-.1],[1.2,.3,-.9,3.6,-.9]].forEach(b=>box(b[0],.09,b[1],cf.fc[a%2],b[3],b[4],0,fr,a%2).rotation.z=b[2]);cn.add(fr)}
[[.35,-.55,.3],[-.35,-.6,.2],[.1,-.65,-.4],[.05,-.9,.1]].forEach(p=>fs.push(p));
}else{
for(let k=0;k<4;k++)cyl(.5-.06*k,.62-.06*k,1.1,cf.tr,Math.sin(k*1.3)*.25,.55+k,Math.cos(k*1.3)*.15,tk).rotation.z=Math.sin(k*1.3)*.1;
[[1,1],[-1,1],[1,-1],[-1,-1],[1.4,0],[-1.4,0]].forEach(a=>box(.5,.5,1.2,cf.tr,a[0]*.7,.25,a[1]*.7,tk).rotation.y=Math.atan2(a[0],a[1]));
box(.35,1.6,.35,cf.tr,.9,3.5,0,tk).rotation.z=-.7;box(.35,1.4,.35,cf.tr,-.9,3.3,.2,tk).rotation.z=.7;
if(cf.sp)for(let k=0;k<6;k++){const a=k*1.05;cone(.18,.6,cf.sp,Math.cos(a)*.62,.8+k*.55,Math.sin(a)*.62,tk).rotation.z=-Math.cos(a)*1.2}
cn.position.y=4.4;
const bl=[[0,0,0,2.1],[1.6,-.4,.2,1.5],[-1.6,-.5,-.2,1.5],[.2,-.4,1.6,1.4],[-.2,-.4,-1.6,1.4],[.3,1.7,.2,1.5],[1,1,1.2,1],[-1.1,1,-1,1]];
bl.forEach((b,i)=>blob(b[3],cf.lv[i%cf.lv.length],b[0],b[1],b[2],cn,cf.e));
for(let i=0;i<cf.n;i++){const b=bl[i%5],d=new T.Vector3((rnd()-.5)*2,-.1-rnd()*.8,(rnd()-.5)*2).normalize().multiplyScalar(b[3]*1.03);fs.push([b[0]+d.x,b[1]+d.y,b[2]+d.z])}}
if(!cf.palm){const dk=new T.Color(cf.tr).multiplyScalar(.55).getHex(),mo=cf.mo||0x4a8a3a;
for(let k=0;k<4;k++)for(let j=0;j<5;j++){const a=j*1.26+k*.7,r=.57-.06*k;box(.05,.7,.05,dk,Math.sin(k*1.3)*.25+Math.cos(a)*r,.55+k,Math.cos(k*1.3)*.15+Math.sin(a)*r,tk)}
for(let j=0;j<4;j++){const a=j*1.57+.4;box(.3,.3,1.7,cf.tr,Math.cos(a)*1.2,.15,Math.sin(a)*1.2,tk).rotation.y=Math.PI/2-a;box(.5,.1,.4,mo,Math.cos(a)*.9,.34,Math.sin(a)*.9,tk)}
box(.5,.12,.35,mo,.3,1.1,.45,tk);box(.4,.12,.3,mo,-.3,2.1,-.4,tk);
for(let j=0;j<14;j++){const d=new T.Vector3(rnd()-.5,rnd()-.1,rnd()-.5).normalize().multiplyScalar(2.2+rnd()*.3);blob(.35,cf.lv[j%cf.lv.length],d.x,d.y-.2,d.z,cn,cf.e)}
for(let j=0;j<6;j++){const a=j*1.05,v=box(.05,1.2,.05,cf.lv[j%cf.lv.length],Math.cos(a)*1.6,-1.7,Math.sin(a)*1.6,cn,cf.e);fx.push(t=>v.rotation.z=Math.sin(t*1.6+j)*.12)}}
const fg=fs.map(p=>{const f=fruit(cf.fr);f.position.set(p[0],p[1],p[2]);f.scale.setScalar(.75);cn.add(f);return f});
pts(pg,18,cf.pf[0],2.8,9,.3,cf.pf[1],1,.14);
return{G,tk,cn,fg,pg}}
const TH={Feuer:[0x2a0d08,0x4a2018,0xff7a2a],Lava:[0x2a0d08,0x3a1a14,0xff6a1a],Eis:[0x5fa8d8,0xe8fbff,0xaaf0ff],Galaxie:[0x0b0720,0x2a1466,0xb08cff],Gold:[0xffe9a8,0xe6b422,0xffe27a],Kristall:[0x2a1040,0x6a3a8a,0xff9ae6],Drachenfrucht:[0x123a22,0x1f6a38,0x6aff9a],Drachenbaum:[0x123a22,0x1f6a38,0x6aff9a],Void:[0x050208,0x1a1020,0xb04dff],Regenbogen:[0xbfe9ff,0x5fae45,0xffffff],Blitz:[0x1a1d30,0x2b2b38,0xfff27a],Candy:[0xffd1ea,0xfff0f8,0xff9ae6],Atlantis:[0x0e5a8a,0xe6d2a0,0x7fe8ff],Engel:[0xdff2ff,0xffffff,0xffe27a],Geister:[0x120d1c,0x2a2236,0x7dff9a]};
const Y=new T.Vector3(0,1,0);
const neb=(c,r,x,y,z,p)=>{const m=new T.Mesh(new T.SphereGeometry(r,10,8),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false}));m.position.set(x,y,z);p.add(m);return m};
function bf(g,n,r,h){for(let i=0;i<n;i++){const b=new T.Group(),w=[-1,1].map(s=>{const p=new T.Group();b.add(p);box(.3,.03,.22,[0xff9ab8,0xffd23f,0x7fe8ff][i%3],s*.15,0,0,p,true);return[p,s]});g.add(b);b.userData.keep=1;fx.push(t=>{const a=t*.6+i*2.1;b.position.set(Math.cos(a)*r,h+Math.sin(t*1.3+i)*.4,Math.sin(a)*r);b.rotation.y=-a;w.forEach(q=>q[0].rotation.z=q[1]*Math.sin(t*14+i)*.8)})}}
function fish(g,i){const f=new T.Group();box(.5,.25,.15,[0xff9a3a,0x4dd6ff,0xff5ac8][i%3],0,0,0,f);box(.2,.3,.1,0xffffff,-.3,0,0,f);g.add(f);f.userData.keep=1;fx.push(t=>{f.position.set(Math.sin(t*.8+i*2)*2.3,1+i*.45,.6);f.rotation.y=Math.cos(t*.8+i*2)>0?0:Math.PI})}
function ghost(g,i){const f=new T.Group();f.add(new T.Mesh(new T.SphereGeometry(.35,10,8),new T.MeshBasicMaterial({color:0xe8fff0,transparent:true,opacity:.75})));[-.12,.12].forEach(x=>box(.08,.1,.05,0x111111,x,.05,.32,f));g.add(f);f.userData.keep=1;fx.push(t=>f.position.set(Math.sin(t*.7+i*2.2)*2.2,1.3+i*.5+Math.sin(t*2+i)*.2,.8))}
function gate(fg){const L=new T.Group(),R=new T.Group();L.position.x=-2.7;R.position.x=2.7;fg.children.slice().forEach(m=>{if(m.isLine||m.userData.keep)return;const l=m.position.x<0;m.position.x+=l?2.7:-2.7;(l?L:R).add(m)});fg.add(L,R);return a=>{L.rotation.y=-a;R.rotation.y=a;gl.material.opacity=.22*Math.min(1,a/1.2)}}
const RAR=[['Common',40,'#8d949c',10],['Uncommon',25,'#3fbf5a',25],['Rare',15,'#3b9dff',60],['Epic',10,'#b04dff',150],['Legendary',5,'#ffa31a',400],['Mythic',3,'#ff3b6b',1000],['Divine',1.5,'#e6a800',2500],['Celestial',.4,'#27b8d6',6000],['Secret',.1,'linear-gradient(90deg,#ff3b6b,#ffd23f,#4dd65a,#4dabff,#b04dff)',15000]];
const RC=[0x8d949c,0x3fbf5a,0x3b9dff,0xb04dff,0xffa31a,0xff3b6b,0xffd23f,0x4fe3ff,0xffffff];
const TRI={'Eis-Kirschbaum':0,'Feuer-Apfelbaum':1,'Gold-Palme':2,'Drachenbaum':3,'Galaxie-Orangenbaum':4,'Kristall-Birnbaum':5,'Regenbogen-Baum':6,'Void-Baum':8};
const FRI={ice:0,fire:1,gold:2,dragon:3,galaxy:4,crystal:5,leere:8};
const FN={fire:'Feuer-Apfel',ice:'Eis-Kirsche',galaxy:'Galaxie-Orange',gold:'Gold-Kokosnuss',crystal:'Kristall-Birne',dragon:'Drachenfrucht',leere:'Void-Melone'};
const FCL={fire:0xffa000,ice:0x9fefff,galaxy:0xb08cff,gold:0xffe27a,crystal:0xff9ae6,dragon:0x2dd16a,leere:0x9d6bff};
const flare=(g,c,per)=>{const m=neb(c,.6,0,0,0,g);fx.push(t=>{const u=(t%per)/per;m.scale.setScalar(1+u*1.6);m.material.opacity=.45*(1-u)})};
const aura=(g,c,r)=>{const m=neb(c,r,0,0,0,g);fx.push(t=>{m.scale.setScalar(1+.06*Math.sin(t*3));m.material.opacity=.16+.1*Math.sin(t*2)});return m};
const orb=(g,n,r,spd,mk)=>{const o=new T.Group();g.add(o);for(let i=0;i<n;i++){const a=i/n*Math.PI*2;mk(o,Math.cos(a)*r,Math.sin(i*1.7)*.15,Math.sin(a)*r,i)}fx.push(t=>o.rotation.y=t*spd);return o};
const FX2={
fire:g=>{aura(g,0xff5a1a,.9);for(let i=0;i<5;i++){const p=sp(i*2+1,11),c=new T.Vector3(p[0],p[1],p[2]),tg=new T.Vector3().crossVectors(c,new T.Vector3(0,0,1)).normalize(),m=box(.04,.35,.04,0xffd23f,c.x*.5,c.y*.5,c.z*.5,g,true);m.quaternion.setFromUnitVectors(Y,tg)}
for(let i=0;i<6;i++){const a=i*1.047,col=i%2?0xff8a00:0xffd23f,c=cone(.12,.6,col,Math.cos(a)*.24,.7,Math.sin(a)*.24,g);c.material=mat(col,1);fx.push(t=>{c.scale.y=1+.4*Math.sin(t*12+i*2);c.position.y=.6+.28*c.scale.y})}
orb(g,6,.85,2.5,(o,x,y,z)=>gs(.07,0xffa000,x,y,z,o));const dg=new T.Group();dg.position.y=-1.2;g.add(dg);pts(dg,6,0xff6a00,.3,1,.8,-1,1,.08);
pts(g,8,0xff8a00,.4,1.5,.8,1,1,.06);pts(g,5,0x555555,.3,1.7,.4,1,1,.16)},
ice:g=>{aura(g,0x9fefff,.9);for(let i=0;i<6;i++){const a=i*1.047;spk([Math.cos(a),.35,Math.sin(a)],.7,.12,0xcff6ff,g,1,.55,[0,-.1,0])}
orb(g,6,.95,1.5,(o,x,y,z)=>gem(.09,0xffffff,x,y,z,o));tor(.95,.02,0xffffff,0,0,0,g,1).rotation.x=Math.PI/2;
const tw=[0,1,2,3].map(i=>{const p=sp(i*3,12);return gem(.07,0xffffff,p[0]*.45,p[1]*.45,p[2]*.45,g)});fx.push(t=>tw.forEach((m,i)=>m.scale.setScalar(.5+.8*Math.abs(Math.sin(t*3+i*1.5)))));
const sg=new T.Group();sg.position.y=-.2;g.add(sg);pts(sg,12,0xffffff,.9,1.8,.3,-1,1,.06);pts(g,10,0xdff8ff,.7,1,.3,-1,1,.07)},
galaxy:g=>{aura(g,0xb08cff,.95);neb(0xff5ad8,.22,.3,.3,.3,g).scale.z=.4;neb(0x4dd6ff,.25,-.3,-.1,.4,g).scale.z=.4;neb(0xffd23f,.2,-.1,.35,.35,g).scale.z=.4;neb(0x9d6bff,.24,.2,-.3,.4,g).scale.z=.4;
orb(g,3,1.1,1.8,(o,x,y,z,i)=>gs(.09+i*.02,[0xff9ae6,0x7fe8ff,0xffd23f][i],x,y,z,o));orb(g,2,.8,-2.4,(o,x,y,z)=>gs(.06,0xffffff,x,y+.3,z,o));
pts(g,14,0xffffff,1.1,1.8,.2,0,1,.05);pts(g,6,0xffffff,.8,1.2,1.2,-1,1,.06)},
gold:g=>{aura(g,0xffe27a,.95);const c=new T.Group();c.position.y=.55;g.add(c);cyl(.28,.3,.15,0xffe27a,0,0,0,c);for(let i=0;i<5;i++)cone(.06,.22,0xffe27a,Math.cos(i*1.257)*.24,.18,Math.sin(i*1.257)*.24,c);gs(.06,0xff2bd6,0,.12,.3,c);
const gl=gem(.06,0xffffff,.3,.1,.42,g);fx.push(t=>{c.position.y=.55+Math.sin(t*3)*.03;gl.scale.setScalar(.3+1.2*Math.max(0,Math.sin(t*4)))});
orb(g,6,.95,1.6,(o,x,y,z)=>{cyl(.14,.14,.04,0xffd23f,x,y,z,o,12).rotation.x=Math.PI/2});
const bm=new T.Group();g.add(bm);for(let i=0;i<4;i++){const b=new T.Mesh(new T.BoxGeometry(.08,3,.08),new T.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.3,depthWrite:false}));b.rotation.z=i*.8-1.2;bm.add(b)}fx.push(t=>bm.rotation.y=t*.7);
pts(g,10,0xffd23f,.6,1.4,.6,1,1,.1)},
crystal:g=>{const cm=new T.MeshLambertMaterial({color:0xff5ac8,emissive:0xff5ac8,emissiveIntensity:.9,flatShading:true});g.children[0].material=cm;g.children[1].material=cm;const au=aura(g,0xff5ac8,.95);
for(let i=0;i<6;i++){const a=i*1.047;spk([Math.cos(a),.6,Math.sin(a)],.9,.16,0xffffff,g,1,.45).material=cm}
orb(g,5,.95,2,(o,x,y,z)=>{gem(.1,0xffffff,x,y,z,o).material=cm});
const r=new T.Group();g.add(r);for(let i=0;i<6;i++)box(.04,1.7,.04,0xffffff,0,0,0,r,true).rotation.z=i*Math.PI/6;
fx.push(t=>{cm.color.setHSL((t*.2)%1,.9,.6);cm.emissive.copy(cm.color);au.material.color.copy(cm.color);r.rotation.y=t*.8;r.rotation.x=Math.sin(t)*.4})},
dragon:g=>{aura(g,0x2dd16a,.9);g.children.forEach(m=>{if(m.geometry&&m.geometry.type==='ConeGeometry')m.material=mat(m.material.color.getHex(),1)});
[-.17,.17].forEach(x=>{gs(.1,0xffffff,x,.12,.38,g);sph(.05,0x111111,x,.12,.47,g,8)});
[-1,1].forEach(s=>{spk([s*.5,1,0],.5,.1,0xffe6a0,g,0,.4);const w=new T.Group();w.position.set(s*.4,.1,-.2);g.add(w);box(.9,.05,.5,0x1a8a4a,s*.45,0,0,w);box(.5,.05,.4,0x2dd16a,s*.9,.02,-.3,w);fx.push(t=>w.rotation.z=s*(.5+.4*Math.sin(t*5)))});
const tl=[0,1,2,3].map(i=>sph(.13-i*.025,0x1fa854,0,-.2,-.55-i*.2,g,8));fx.push(t=>tl.forEach((m,i)=>m.position.x=Math.sin(t*4+i)*.12*(i+1)));
pts(g,16,0xff9a2a,.25,1.6,1.1,1,1,.12);pts(g,5,0x666666,.3,1.8,.4,1,1,.18)},
leere:g=>{aura(g,0x6a2aff,.95);const o=[];for(let i=0;i<10;i++){const m=gs(.05,0xe0a0ff,0,0,0,g);m.userData.d=sp(i,10);o.push(m)}
const ar=[0,1,2].map(k=>{const a=tor(.9+k*.15,.03,[0xe0a0ff,0xff5ad8,0x7fe8ff][k],0,0,0,g,1);a.rotation.x=1.45;return a}),pr=tor(.57,.015,0xffffff,0,0,0,g,1);
orb(g,5,1,-1.2,(q,x,y,z)=>box(.12,.3,.12,0x1a1020,x,y,z,q));arc(g,-.8,.8,.3,0xe0a0ff);arc(g,-.8,.8,-.3,0xb04dff);
fx.push(t=>{o.forEach((m,i)=>{const u=(t*.5+i/10)%1,d=m.userData.d,k=1.4*(1-u)+.3;m.position.set(d[0]*k,d[1]*k,d[2]*k);m.scale.setScalar(.3+u)});ar.forEach((a,k)=>a.rotation.z=t*(2-k*.5));pr.scale.setScalar(.95+.08*Math.sin(t*5))})}};
const BE=p=>1-Math.pow(1-p,3),bnc=p=>{const n=7.5625,d=2.75;if(p<1/d)return n*p*p;if(p<2/d)return n*(p-=1.5/d)*p+.75;if(p<2.5/d)return n*(p-=2.25/d)*p+.9375;return n*(p-=2.625/d)*p+.984375};
const ST={
drop:(m,b,p,i)=>{m.position.y=b.y+(1-bnc(p))*5;m.rotation.z=b.rz+Math.sin(p*25)*(1-p)*.25},
stack:(m,b,p,i)=>{m.position.x=b.x+(1-BE(p))*(i%2?5:-5);m.position.y=b.y+Math.abs(Math.sin(p*9))*(1-p)*.5;m.rotation.z=b.rz+(1-p)*(i%2?.6:-.6)},
rise:(m,b,p,i,t)=>{const e=Math.max(.001,BE(p));m.scale.y=b.sy*e;m.position.y=b.y*e;m.scale.x=b.sx*(1+(1-p)*.5*Math.sin(t*30+i))},
log:(m,b,p,i)=>{m.position.y=b.y+(1-bnc(p))*6;m.rotation.z=b.rz+(1-p)*(i%2?6:-6)},
flick:(m,b,p,i,t)=>{m.visible=p>.7||Math.sin(t*45+i*3)>0;const k=1+(1-p)*.3;m.scale.set(b.sx*k,b.sy*k,b.sz*k)},
grow:(m,b,p,i)=>{const e=Math.max(.001,bo(p));m.scale.set(b.sx*e,b.sy*e,b.sz*e);m.position.y=b.y*e;m.rotation.z=b.rz+Math.sin(p*14+i)*(1-p)*.3},
emerge:(m,b,p,i,t)=>{m.position.y=b.y-(1-BE(p))*3;m.position.x=b.x+(1-p)*Math.sin(t*40+i)*.08;m.scale.x=b.sx*(1+(1-p)*.3*Math.sin(t*30+i))},
freeze:(m,b,p,i)=>{const e=Math.max(.001,bo(p));m.scale.y=b.sy*e;m.position.y=b.y*e;m.rotation.y=b.ry+(1-p)*3},
strike:(m,b,p,i,t)=>{m.scale.set(b.sx*(1+(1-p)*.6),b.sy*(1+(1-p)*.3*Math.sin(t*50)),b.sz*(1+(1-p)*.6));m.visible=p>.3||Math.sin(t*60+i)>0},
jelly:(m,b,p)=>{const e=Math.max(.001,bo(p));m.scale.set(b.sx*(1+(1-p)*.4+.15*Math.sin(p*20)*(1-p)),b.sy*e,b.sz);m.position.y=b.y*e},
spiral:(m,b,p,i)=>{const a=1-BE(p),r=((i*37)%7-3)*1.2,q=((i*53)%5-2)*1.2;m.position.set(b.x+a*r*3,b.y+a*(4+q),b.z+a*q*2);m.rotation.z=b.rz+a*6;const k=.3+.7*p;m.scale.set(b.sx*k,b.sy*k,b.sz*k)},
float:(m,b,p,i,t)=>{const a=1-BE(p);m.position.y=b.y-a*4;m.position.x=b.x+Math.sin(t*3+i)*a*.5;m.rotation.z=b.rz+Math.sin(t*2+i)*a*.4},
descend:(m,b,p,i)=>{m.position.y=b.y+(1-BE(p))*7;m.rotation.y=b.ry+(1-p)*(i%2?2:-2)},
mater:(m,b,p,i,t)=>{m.position.y=b.y-(1-BE(p))*2;m.visible=p>.8||Math.sin(t*25+i*2)>-.3;const k=.6+.4*p;m.scale.set(b.sx*k,b.sy*k,b.sz*k)}};
const DL={stack:(u,b)=>b.y*1.2,grow:(u,b,i)=>((i*.37)%1)*2.8,spiral:(u,b,i)=>((i*.173)%1)*2.4,float:(u,b,i)=>((i*.61)%1)*2.8,strike:(u,b,i)=>((i*.29)%1)*3};
const DU={strike:.3,descend:.9,float:.9,spiral:.8};
const BS={'Holzzaun':'drop','Steinmauer':'stack','Eisenzaun':'rise','Baumstamm-Zaun':'log','Neon-Zaun':'flick','Hecke':'grow','Lava-Zaun':'emerge','Eis-Zaun':'freeze','Blitz-Zaun':'strike','Candy-Zaun':'jelly','Galaxie-Zaun':'spiral','Atlantis-Zaun':'float','Engel-Zaun':'descend','Geister-Zaun':'mater'};
const FC={'Holzzaun':0xffc870,'Steinmauer':0xdddddd,'Eisenzaun':0xff7a1a,'Baumstamm-Zaun':0xd9b27c,'Neon-Zaun':0x00e5ff,'Hecke':0x7dff6a,'Lava-Zaun':0xff4a00,'Eis-Zaun':0xaaf0ff,'Blitz-Zaun':0xfff27a,'Candy-Zaun':0xff9ae6,'Galaxie-Zaun':0xb08cff,'Atlantis-Zaun':0x7fe8ff,'Engel-Zaun':0xffe27a,'Geister-Zaun':0x7dff9a};
const GS={'Holzzaun':['pk',1.5,0x7a4a22,0xf1dcae],'Steinmauer':['sl',1.6,0x585c62,0x8a8d92],'Eisenzaun':['br',2,0x1b1b22,0x2a2a33,0,0xe6b422],'Baumstamm-Zaun':['lg',1.3,0x6b4423,0x80552e],'Neon-Zaun':['nb',1.8,0x16161f,0x00e5ff,1],'Hecke':['hd',1.5,0x6b4a2a,0x2f8f3a],'Lava-Zaun':['br',1.9,0x1a1010,0xff4a00,1,0xffc400],'Eis-Zaun':['br',1.9,0xe8fbff,0x8fe6ff,0,0xffffff],'Blitz-Zaun':['nb',1.8,0x2b2b38,0xfff27a,1],'Candy-Zaun':['br',1.9,0xffffff,0xff3b5c,0,0xff5ac8],'Galaxie-Zaun':['nb',1.8,0x2a1466,0x9d6bff,1],'Atlantis-Zaun':['pk',1.6,0x2a8a8a,0xff7a9a],'Engel-Zaun':['pk',1.8,0xffd23f,0xffffff],'Geister-Zaun':['br',1.9,0x3a2f4a,0xe8e4d0,0,0x7dff9a]};
function makeGate(fg,sp){const k=sp[0],h=sp[1],fc=sp[2],fl=sp[3],em=sp[4],tp=sp[5];
fg.children.slice().forEach(m=>{if(m.isLine||m.userData.keep||m.userData.gapkeep)return;
if(m.isMesh){const bx=new T.Box3().setFromObject(m),x0=bx.min.x,x1=bx.max.x,w=x1-x0;
if(w>1.5){const ax=m.rotation.z?'y':'x',pc=[];if(x0<-.85)pc.push([x0,Math.min(x1,-.85)]);if(x1>.85)pc.push([Math.max(x0,.85),x1]);
pc.forEach(a=>{const c=m.clone();c.scale[ax]=m.scale[ax]*(a[1]-a[0])/w;c.position.x=m.position.x+((a[0]+a[1])/2-(x0+x1)/2);fg.add(c)});fg.remove(m);return}}
if(Math.abs(m.position.x)<.85)fg.remove(m)});
const gg=new T.Group(),L=new T.Group(),R=new T.Group();gg.userData.late=1;fg.add(gg);gg.add(L,R);L.position.x=-.85;R.position.x=.85;
[-.85,.85].forEach(x=>{box(.24,h+.4,.24,fc,x,(h+.4)/2,0,gg);box(.36,.1,.36,tp||fl,x,h+.45,0,gg,em)});box(1.95,.22,.22,fc,0,h+.62,0,gg);gs(.13,tp||fl,0,h+.36,0,gg);const gl=new T.Mesh(new T.BoxGeometry(1.6,h,.8),new T.MeshBasicMaterial({color:fl,transparent:true,opacity:0,depthWrite:false}));gl.position.set(0,h/2,.2);gg.add(gl);
const y0=(h+.25)/2,hh=h-.45;
[[L,1],[R,-1]].forEach(a=>{const o=a[0],s=a[1];
box(.8,.09,.08,fc,s*.4,.3,0,o);box(.8,.09,.08,fc,s*.4,h-.05,0,o);box(.08,h-.3,.08,fc,s*.76,y0,0,o);box(.08,h-.3,.08,fc,s*.04,y0,0,o);
for(let i=0;i<3;i++){const x=s*(.2+i*.22);
if(k=='pk')box(.16,hh,.06,fl,x,y0,0,o);
else if(k=='br'){const c=cyl(.04,.04,hh,fl,x,y0,0,o);if(em)c.material=mat(fl,1);if(tp){const q=cone(.07,.25,tp,x,h+.1,0,o);if(em)q.material=mat(tp,1)}}
else if(k=='lg')cyl(.1,.1,.78,fl,s*.4,.45+i*.35,0,o).rotation.z=Math.PI/2;
else if(k=='nb')box(.78,.09,.09,fl,s*.4,.5+i*.45,0,o,true);
else if(k=='hd')sph(.07,0xff4d6d,x,y0+.25*(i%2),.27,o,6)}
if(k=='sl'){box(.8,h-.4,.2,fl,s*.4,y0,0,o);[-.25,.25].forEach(d=>box(.78,.05,.22,fc,s*.4,y0+d,0,o))}
if(k=='hd')box(.8,h-.35,.5,fl,s*.4,y0,0,o);
sph(.07,0xffd23f,s*.72,h*.5,.08,o)});
return a=>{L.rotation.y=-a;R.rotation.y=a}}
const TDS={'Eis-Zaun':(m,b,q,i)=>{m.position.set(b.x+Math.sin(i*5)*q*3,b.y+q*3-q*q*7,b.z+Math.cos(i*3)*q*2);m.rotation.z=b.rz+q*6;const k=1-q*.6;m.scale.set(b.sx*k,b.sy*k,b.sz*k)}};
function buildAnim(fg,style,col,name){const ps=[],kp=[];
fg.children.forEach(m=>{if(m.userData.keep||m.isLine){kp.push(m);return}ps.push({m,u:Math.min(1,Math.max(0,(m.position.x+2.7)/5.4)),i:ps.length,b:{x:m.position.x,y:m.position.y,z:m.position.z,sx:m.scale.x,sy:m.scale.y,sz:m.scale.z,rx:m.rotation.x,ry:m.rotation.y,rz:m.rotation.z},dn:0})});
const fr=new T.Group(),sk=[],ih=new T.Group(),isp=[];fr.userData.keep=1;ih.userData.keep=1;fg.add(fr,ih);box(.07,2.8,1.4,col,0,1.4,0,fr,true);for(let k=0;k<8;k++)sk.push(box(.1,.1,.1,col,0,0,0,fr,true));
const ifl=box(.5,.5,.5,0xffffff,0,0,0,ih,true);for(let k=0;k<6;k++)isp.push(box(.12,.12,.12,col,0,0,0,ih,true));
const st=ST[style],td=TDS[name],dl=DL[style]||(u=>u*3),du=DU[style]||.55;let was=1;
return tt=>{const t=performance.now()/1000;
ps.forEach(P=>{const m=P.m,b=P.b,dd=dl(P.u,b,P.i),lt=m.userData.late,dm=!lt&&(P.i*7+3)%5<2;let p,q=0;
if(tt<6)p=cl((tt-(lt?3:dd))/du);
else if(tt<11.5){p=1;
if(dm){if(tt>=6.4&&tt<7){const x=(tt-6.4)/.6;P.dn=0;m.visible=true;m.position.set(b.x,b.y-x*1.6,b.z);m.rotation.z=b.rz+(P.i%2?1:-1)*x*1.4;const k=1-x*.5;m.scale.set(b.sx*k,b.sy*k,b.sz*k);return}
if(tt>=7&&tt<8.2){P.dn=0;m.visible=false;return}
if(tt>=8.2&&tt<10.6)p=cl((tt-8.2-dd*.6)/du)}
else if(tt<6.6){P.dn=0;m.visible=true;m.position.set(b.x+Math.sin(t*60+P.i)*.05*(1-(tt-6)/.6),b.y,b.z);return}}
else{q=cl((tt-11.6-(lt?0:dd*.7))/du);p=1-q}
if(p>=1){if(!P.dn){m.position.set(b.x,b.y,b.z);m.scale.set(b.sx,b.sy,b.sz);m.rotation.set(b.rx,b.ry,b.rz);m.visible=true;P.dn=1}return}
P.dn=0;m.visible=p>0;if(td&&q>0){if(p>0)td(m,b,q,P.i)}else if(p>0)st(m,b,p,P.i,t)});
const b3=tt>8.2&&tt<10.8,b2=tt>11.6&&tt<14.4;fr.visible=tt<3.6||b2||b3;fr.position.x=b2?2.7-5.4*cl((tt-11.6)/2.7):b3?-2.7+5.4*cl((tt-8.2)/2.6):-2.7+5.4*cl(tt/3.2);
sk.forEach((q,k)=>q.position.set(Math.sin(t*20+k*2)*.3,Math.abs(Math.sin(t*13+k))*2.4,Math.cos(t*17+k)*.5));
const ik=tt>=6&&tt<6.7;ih.visible=ik;if(ik){const x=(tt-6)/.7;ih.position.set(-1.4,1,.5);ifl.scale.setScalar(Math.max(.001,1-x));isp.forEach((q,k)=>{q.position.set(Math.cos(k*1.05)*x*1.6,Math.sin(k*1.7+1)*x*1.6+.2,Math.sin(k*2.3)*x);q.scale.setScalar(Math.max(.001,1-x))})}
const done=tt>4&&tt<11.6;if(done&&!was)kp.forEach(m=>m.visible=true);if(!done)kp.forEach(m=>m.visible=false);was=done?1:0}}
const hue=(cf,off)=>fx.push(t=>cf.lv.forEach((c,i)=>{const m=mat(c,1,1);m.color.setHSL((t*.1+i/cf.lv.length+off)%1,.8,.6);m.emissive.copy(m.color)}));
const flame=(p,x,y,z)=>{const c=cone(.3,1,0xffc400,x,y,z,p);c.material=mat(0xffc400,1);fx.push(t=>{c.scale.y=1+.4*Math.sin(t*11+x);c.position.y=y+.3*c.scale.y})};
const TX=[
(o,c)=>{flame(o.pg,1.5,4.2,0);flame(o.pg,-1.5,4,.2);[[1,1],[-1,1],[1,-1],[-1,-1]].forEach(a=>box(.15,.15,1.2,0xff4a00,a[0]*.7,.55,a[1]*.7,o.tk,true).rotation.y=Math.atan2(a[0],a[1]));pts(o.pg,14,0x777777,2.8,9,.2,-1,1,.12)},
(o,c)=>{[[1.6,-1.8,.2],[-1.6,-1.9,-.2],[.2,-1.8,1.6],[-.2,-1.8,-1.6],[0,-2,0]].forEach(p=>cone(.13,.9,0xdff8ff,p[0],p[1],p[2],o.cn).rotation.x=Math.PI);blob(1.2,0xffffff,.3,2.5,.2,o.cn);pts(o.pg,10,0xdff8ff,3,1,.15,0,1,.5)},
(o,c)=>{const a=new T.Group();a.position.y=7;o.pg.add(a);gs(.5,0xff9ae6,3.2,0,0,a);gs(.35,0x7fe8ff,-3,.5,0,a);tor(.8,.04,0xffffff,3.2,0,0,a,1).rotation.x=1;fx.push(t=>a.rotation.y=t*.6);pts(o.pg,6,0xffffff,3,9,1.2,-1,1,.08)},
(o,c)=>{for(let a=0;a<4;a++){const fr=new T.Group();fr.rotation.y=a*Math.PI/2+Math.PI/4;[[1.8,.5,.2,.9,.2],[1.6,.4,-.45,2.4,-.1],[1.2,.3,-.9,3.6,-.9]].forEach(b=>box(b[0],.09,b[1],0x2dd16a,b[3],b[4],0,fr).rotation.z=b[2]);o.cn.add(fr)}[[1.2,.2,1.1],[1.5,.2,.7],[1,.2,1.5],[1.35,.5,1.1],[.7,.2,1.3],[1.8,.2,1.2],[1.3,.2,1.7],[1.1,.55,1.3]].forEach(p=>gem(.25,0xffd23f,p[0],p[1],p[2],o.pg));pts(o.pg,10,0xffd23f,2.5,9,.5,-1,1,.16)},
(o,c)=>{for(let i=0;i<6;i++){const a=i*1.05;spk([Math.cos(a),.8,Math.sin(a)],1.3,.25,0xd8f4ff,o.cn,1,1.8)}hue(c,0)},
(o,c)=>{[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*2.6,.8,0);o.cn.add(w);box(2.4,.12,1.4,0x1fa854,s*1.2,0,0,w);for(let i=0;i<3;i++)box(.1,.14,1.6,0x0f6a30,s*(.4+i*.7),.02,0,w);fx.push(t=>w.rotation.z=s*(.5+.25*Math.sin(t*3)))});const sg=new T.Group();sg.position.y=6;o.pg.add(sg);pts(sg,8,0x666666,1.2,3,.3,1,1,.25);[0,1,2,3,4].forEach(i=>{const a=i*1.26;spk([Math.cos(a),.2,Math.sin(a)],.9,.2,0x1a6a2a,o.tk,0,.7,[0,.3,0])})},
(o,c)=>{const a=new T.Group();a.position.y=5;o.pg.add(a);for(let i=0;i<5;i++)box(.4,1.3,.4,0x1a1020,Math.cos(i*1.26)*3.4,Math.sin(i*2)*.8,Math.sin(i*1.26)*3.4,a);fx.push(t=>a.rotation.y=t*.4);arc(o.pg,-2.5,2.5,6,0xb04dff);arc(o.pg,-2,2,4,0xe0a0ff)},
(o,c)=>{hue(c,0);[0xff4d6d,0xffa31a,0xffe14d,0x4dd65a,0x4dabff,0xb04dff].forEach((k,i)=>{const r=new T.Mesh(new T.TorusGeometry(5.2-i*.3,.15,6,28,Math.PI),mat(k,1));r.position.set(0,0,-3.5);o.pg.add(r)});bf(o.pg,6,3.5,3)}];
const FXF={
'Holzzaun':g=>{const ps=g.children.filter(m=>m.geometry&&m.geometry.parameters&&m.geometry.parameters.width===.34);fx.push(t=>ps.forEach((m,i)=>m.rotation.z=Math.sin(t*2+i)*.04));[-2.5,0,2.5].forEach(x=>box(.46,.2,.46,0x4a9a3a,x,.12,0,g));for(let i=0;i<10;i++)[.55,1.25].forEach(y=>box(.06,.06,.04,0x555555,-2.25+i*.5,y,.17,g))},
'Steinmauer':g=>{for(let i=0;i<6;i++)box(.04,.35,.04,0x3a3d42,-2.2+i*.9,.3+(i%3)*.5,.42,g).rotation.z=i;[-2.7,2.7].forEach((x,i)=>{box(.1,.8,.1,0x6b4423,x,2.4,0,g);const c=cone(.2,.5,0xffc400,x,2.95,0,g);c.material=mat(0xffc400,1);fx.push(t=>{c.scale.y=1+.4*Math.sin(t*11+i*3);c.position.y=2.85+.2*c.scale.y})});pts(g,8,0xff8a00,2.7,3.2,.5,1,.2,.07)},
'Eisenzaun':g=>{[-2.5,0,2.5].forEach(x=>tor(.22,.04,0xe6b422,x,1.5,0,g,1).rotation.x=Math.PI/2);pts(g,8,0xffd23f,2.5,2.6,.6,1,.3,.07)},
'Baumstamm-Zaun':g=>{[-2.4,0,2.4].forEach(x=>{tor(.18,.015,0x80552e,x,1.76,0,g).rotation.x=Math.PI/2;tor(.1,.015,0x80552e,x,1.76,0,g).rotation.x=Math.PI/2});pts(g,8,0xeaff6a,2.5,2.4,.4,0,.4,.09)},
'Neon-Zaun':g=>{const d=[0,1,2].map(i=>{const m=gs(.1,[0x00e5ff,0xff2bd6,0x9dff2b][i],0,.5+i*.6,.12,g);m.userData.keep=1;return m});fx.push(t=>d.forEach((m,i)=>m.position.x=-2.5+((t*.6+i/3)%1)*5))},
'Hecke':g=>{bf(g,3,1.8,1.9);pts(g,10,0xff9ab8,2.5,2.6,.3,-1,.3,.08)},
'Lava-Zaun':g=>{[-2,-.5,1.2].forEach((x,i)=>box(1.1,.03,.12,0xff4a00,x,.02,.8+i*.1,g,true).rotation.y=.4*i-.4);pts(g,8,0xff6a00,2.4,2.2,.7,-1,.3,.1);pts(g,6,0x555555,2.4,3.4,.3,1,.3,.2)},
'Eis-Zaun':g=>{const r=tor(1,.05,0xdff8ff,0,.1,0,g,1);r.rotation.x=Math.PI/2;r.userData.keep=1;fx.push(t=>r.scale.setScalar(.2+(t%3)/3*4.5))},
'Blitz-Zaun':g=>{const f=box(6,3,.05,0xffffff,0,1.5,-.7,g,true);f.userData.keep=1;fx.push(t=>f.visible=(t%4)<.1);pts(g,8,0xfff27a,2.4,.5,2,1,.5,.08)},
'Candy-Zaun':g=>{box(5.4,.25,1,0x5a3320,0,.1,0,g);for(let i=0;i<6;i++)box(.14,.3+(i%3)*.15,.1,0x5a3320,-2.2+i*.9,.2,.5,g);[0xff5ac8,0x7fe8ff,0xffd23f].forEach(c=>pts(g,6,c,2.5,2.8,.3,-1,.3,.09))},
'Galaxie-Zaun':g=>{neb(0x9d6bff,1.2,-1.5,1.5,-.6,g);neb(0xff5ad8,1,1.5,1.2,-.6,g);pts(g,5,0xffffff,2.5,3,1.1,-1,.3,.07)},
'Atlantis-Zaun':g=>{for(let i=0;i<3;i++)fish(g,i);[[-1.2,0],[1.4,.15]].forEach(p=>{sph(.2,0xffc0d0,p[0],.45,.6+p[1],g,8);gs(.07,0xffffff,p[0],.62,.6+p[1],g)})},
'Engel-Zaun':g=>{[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*.3,2.2,-.2);w.userData.gapkeep=1;g.add(w);for(let i=0;i<3;i++)box(.9+i*.3,.12,.35,0xffffff,s*(.6+i*.15),i*.15,0,w);fx.push(t=>w.rotation.z=s*(.3+.35*Math.sin(t*4)))});const b=new T.Mesh(new T.BoxGeometry(.8,4,.8),new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.2,depthWrite:false}));b.position.set(0,2.4,0);b.userData.gapkeep=1;g.add(b)},
'Geister-Zaun':g=>{for(let i=0;i<3;i++)ghost(g,i);const m=mat(0x7dff9a,1);fx.push(t=>m.emissiveIntensity=Math.sin(t*4)>0?1:.25)}};
let LV=1,BP=0,ND=0;
Object.assign(TH,{Engels:[0xdff2ff,0xffffff,0xffe27a],Wolken:[0x9ed8ff,0xffffff,0xffffff],Schatz:[0x3a2410,0x6b4423,0xffd23f],Roboter:[0x1a1d28,0x3a4150,0x00e5ff],Zucker:[0xffd1ea,0xfff0f8,0xff9ae6]});
Object.assign(TRI,{'Candy-Baum':1,'Atlantis-Korallenbaum':2,'Engels-Baum':7,'Blitz-Eiche':4});
Object.assign(FRI,{candy:1,pearl:2,angel:6,bolt:7});
Object.assign(FN,{candy:'Zucker-Erdbeere',pearl:'Atlantis-Perle',angel:'Engels-Zitrone',bolt:'Blitz-Banane'});
Object.assign(FCL,{candy:0xff9ae6,pearl:0x7fe8ff,angel:0xffe27a,bolt:0xfff27a});
const CUT={fire:[0xff4a10,0xffc400,0x401000],ice:[0x6fe0ff,0xe8fbff,0x3a88aa],galaxy:[0x2a1466,0x6a3fd8,0xffffff],gold:[0x6b4a2b,0xfff2cc,0xffc400],crystal:[0xff5ac8,0xffd1f0,0xffffff],dragon:[0xff2d95,0xffffff,0x111111],leere:[0x120818,0x6a2aff,0xe0a0ff],candy:[0xff4d8f,0xffd1ea,0xffffff],pearl:[0xffb8c8,0xfff0f4,0xffffff],angel:[0xfff27a,0xfffbd0,0xffe27a],bolt:[0xfff27a,0xffffff,0x00e5ff]};
function cut(g,k,x){const c=CUT[k],h=new T.Group();h.position.set(x,.75,.8);h.scale.setScalar(1.3);g.add(h);const geo=new T.SphereGeometry(.5,12,8,0,Math.PI*2,0,Math.PI/2);geo.rotateX(-Math.PI/2);h.add(new T.Mesh(geo,mat(c[0])));h.add(new T.Mesh(new T.CircleGeometry(.5,16),mat(c[1])));const d=new T.Mesh(new T.CircleGeometry(.15,12),mat(c[2],1));d.position.z=.01;h.add(d);for(let i=0;i<6;i++){const a=i*1.05;sph(.04,c[2],Math.cos(a)*.28,Math.sin(a)*.28,.02,h,6)}}
Object.assign(FR,{
candy:g=>{sph(.45,0xff4d8f,0,0,0,g);for(let i=0;i<8;i++){const p=sp(i,8);box(.05,.05,.03,0xffffff,p[0]*.45,p[1]*.45,p[2]*.45,g)}for(let i=0;i<5;i++)box(.28,.05,.12,0x3fbf5a,Math.cos(i*1.257)*.12,.46,Math.sin(i*1.257)*.12,g).rotation.y=-i*1.257;box(.05,.2,.05,0x3a8f2a,0,.58,0,g);gem(.07,0xffffff,.2,.25,.3,g)},
pearl:g=>{sph(.5,0xffb8c8,0,-.25,0,g).scale.y=.45;const up=new T.Group();up.position.set(0,-.1,-.3);g.add(up);sph(.5,0xff9ab0,0,.1,.3,up).scale.y=.45;gs(.3,0xffffff,0,.1,0,g);fx.push(t=>up.rotation.x=-.5-.3*Math.sin(t*1.5))},
angel:g=>{sph(.4,0xfff27a,0,0,0,g).scale.x=1.3;cone(.1,.2,0xfff27a,.55,0,0,g).rotation.z=-Math.PI/2;cone(.1,.2,0xfff27a,-.55,0,0,g).rotation.z=Math.PI/2;box(.08,.18,.08,0x3fae3f,0,.42,0,g);const h=tor(.35,.04,0xffe27a,0,.75,0,g,1);h.rotation.x=Math.PI/2;fx.push(t=>h.rotation.z=t*2);[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*.3,.05,-.3);g.add(w);box(.5,.05,.25,0xffffff,s*.3,0,0,w);fx.push(t=>w.rotation.z=s*(.4+.3*Math.sin(t*5)))})},
bolt:g=>{for(let i=0;i<5;i++){const a=(i-2)*.32;box(.22,.32,.2,0xfff27a,Math.sin(a)*.9,Math.cos(a)*.9-.8,0,g,true).rotation.z=-a}box(.1,.14,.1,0x5a3a1a,Math.sin(-.64)*.9,Math.cos(-.64)*.9-.62,0,g)}});
Object.assign(FX2,{
candy:g=>{aura(g,0xff9ae6,.8);[0xff5ac8,0xffd23f,0x7fe8ff].forEach(c=>pts(g,6,c,.6,1.4,.4,-1,1,.08));const dg=new T.Group();dg.position.y=-1.2;g.add(dg);pts(dg,4,0xff4d8f,.3,1,.7,-1,1,.1);orb(g,5,.8,1.4,(o,x,y,z,i)=>{cyl(.04,.04,.35,i%2?0xff3b5c:0xffffff,x,y+.2,z,o).rotation.z=.5})},
pearl:g=>{aura(g,0x7fe8ff,.95);pts(g,12,0x9fefff,.7,1.8,.4,1,1,.1);orb(g,5,.9,1.6,(o,x,y,z)=>gs(.06,0xffffff,x,y+.4,z,o))},
angel:g=>{aura(g,0xffe27a,.9);const bm=new T.Mesh(new T.BoxGeometry(.1,3,.1),new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.3,depthWrite:false}));g.add(bm);pts(g,10,0xffffff,.7,1.8,.25,-1,1,.1);pts(g,8,0xffe27a,.5,1.4,.6,1,1,.08)},
bolt:g=>{aura(g,0xfff27a,.95);arc(g,-.8,.8,.5,0xfff27a);arc(g,-.8,.8,-.4,0x7fd8ff);arc(g,-.7,.7,.05,0xffffff);orb(g,3,1,2.4,(o,x,y,z)=>gs(.08,0x7fd8ff,x,y,z,o));pts(g,10,0xfff27a,.6,1.4,.9,0,1,.07)}});
// ── Früchte, überarbeitet: echte Fruchtformen (Schale, Stiel, Blatt, Glanz), die epischen Effekte bleiben ──
// Formen werden einmal gebaut und geteilt (gc), Materialien liegen in M, damit „Bauplan“ sie als Drahtgitter zeigt.
const GC={},gc=(k,f)=>GC[k]||(GC[k]=f());
const pm=(c,o={})=>{const k='p'+c+JSON.stringify(o);return M[k]||(M[k]=new T.MeshPhongMaterial({color:c,shininess:o.s!=null?o.s:40,specular:o.sp!=null?o.sp:0x2a2a2a,flatShading:!!o.f,vertexColors:!!o.v,transparent:o.op!=null,opacity:o.op!=null?o.op:1,emissive:o.e||0,side:o.ds?T.DoubleSide:T.FrontSide}))};
const TMP=new T.Color(),mix=(c,a,b,t)=>c.setHex(a).lerp(TMP.setHex(b),Math.min(1,Math.max(0,t)));
const nz=(x,y,z)=>Math.sin(x*5.1+Math.sin(y*4.3))*Math.sin(y*6.7+Math.sin(z*3.9))*Math.sin(z*5.9+Math.sin(x*4.7));
const hsh=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const lath=(pr,n=20)=>new T.LatheGeometry(pr.map(p=>new T.Vector2(p[0],p[1])),n);
// Profilradius einer Drehform auf Höhe y
const prof=(pr,y)=>{for(let i=1;i<pr.length;i++){const a=pr[i-1],b=pr[i];if((y-a[1])*(y-b[1])<=0&&a[1]!==b[1])return a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1])}return 0};
// verformt die Punkte einer Form und färbt sie: fn(v, farbe)
const shape=(geo,fn)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3),v=new T.Vector3(),col=new T.Color();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);fn(v,col);p.setXYZ(i,v.x,v.y,v.z);c[i*3]=col.r;c[i*3+1]=col.g;c[i*3+2]=col.b}geo.setAttribute('color',new T.BufferAttribute(c,3));geo.computeVertexNormals();return geo};
const msh=(geo,m,x,y,z,p)=>add(new T.Mesh(geo,m),x,y,z,p);
const stem=(pts,r,c,p,k)=>msh(gc(k,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(a[0],a[1],a[2]))),10,r,6)),pm(c,{s:8}),0,0,0,p);
// Blatt: liegt flach (Normale nach oben), zeigt nach +x, leicht gewölbt mit Mittelrippe
const leafG=gc('leaf',()=>{const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.45,.32,1,0);s.quadraticCurveTo(.45,-.32,0,0);const g=new T.ShapeGeometry(s,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,x,-y*y*1.4+x*(1-x)*.22-Math.abs(y)*.15,y)}g.computeVertexNormals();return g});
const leaf=(l,c,x,y,z,p,ry=0,rz=.4)=>{const m=msh(leafG,pm(c,{ds:1,s:30,sp:0x334422}),x,y,z,p);m.scale.setScalar(l);m.rotation.set(0,ry,rz);return m};
// richtet ein Teil aus: Spitze entlang d, flache Seite zur Normalen n
const orient=(m,d,n)=>{const y=d.clone().normalize(),z=n.clone().sub(y.clone().multiplyScalar(n.dot(y))).normalize(),x=new T.Vector3().crossVectors(y,z);m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))};
let CMN=0;
const PRO={
apple:[[0,-.36],[.1,-.41],[.24,-.45],[.38,-.39],[.48,-.22],[.53,-.02],[.52,.17],[.46,.31],[.34,.41],[.2,.43],[.1,.37],[.04,.3],[0,.27]],
cherry:[[0,-.27],[.12,-.26],[.24,-.18],[.3,-.02],[.29,.13],[.21,.24],[.1,.26],[.04,.21],[0,.18]],
coco:[[0,-.5],[.2,-.47],[.37,-.35],[.47,-.14],[.5,.06],[.46,.24],[.35,.4],[.18,.5],[.06,.53],[0,.54]],
pear:[[0,-.48],[.2,-.46],[.37,-.37],[.46,-.2],[.45,-.02],[.36,.13],[.25,.26],[.2,.38],[.16,.5],[.08,.58],[0,.6]],
pitaya:[[0,-.46],[.14,-.44],[.3,-.34],[.41,-.16],[.44,.04],[.4,.22],[.3,.36],[.16,.44],[0,.46]],
straw:[[0,-.5],[.1,-.46],[.24,-.32],[.36,-.12],[.43,.07],[.43,.22],[.35,.34],[.2,.4],[0,.38]],
lemon:[[0,-.56],[.05,-.52],[.1,-.47],[.25,-.37],[.36,-.18],[.39,.02],[.36,.21],[.25,.37],[.1,.47],[.05,.52],[0,.57]]};
Object.assign(FR,{
// Feuer-Apfel: glänzender roter Apfel mit Streifen, glühender Kelchgrube, Stiel und Blatt; Flammen züngeln aus der Grube
fire:g=>{msh(gc('apple',()=>shape(lath(PRO.apple,28),(v,c)=>{const a=Math.atan2(v.z,v.x),st=.5+.5*Math.sin(a*11+nz(v.x*2,v.y*2,v.z*2)*3+v.y*2);mix(c,0x8a0a06,0xff2a0a,.3+.35*st+v.y*.6);if(v.y>.3)c.lerp(TMP.setHex(0xffb02e),Math.min(1,(v.y-.3)*6)*.85);if(v.y<-.3)c.lerp(TMP.setHex(0x3a0a04),(-.3-v.y)*4)})),pm(0xffffff,{v:1,s:80,sp:0x664433,e:0x2a0600}),0,0,0,g);
stem([[0,.27,0],[.02,.44,0],[.08,.6,.02]],.026,0x4a2a14,g,'aS');leaf(.4,0x3f7a22,.05,.52,.01,g,-.5,.45);
const fl=[[-.06,0xffd23f,.36,.08],[.1,0xff8a00,.28,.06],[-.13,0xff4a00,.24,.05]].map(a=>{const c=cone(a[3],a[2],a[1],a[0],.4,.08,g);c.material=mat(a[1],1);return c});fx.push(t=>fl.forEach((c,i)=>{c.scale.y=1+.35*Math.sin(t*13+i*2);c.position.y=.3+.17*c.scale.y}))},
// Eis-Kirsche: zwei durchscheinende, gefrorene Kirschen mit leuchtendem Kern und Raureif, Stiele mit Blatt
ice:g=>{const cg=gc('cherry',()=>lath(PRO.cherry,22)),cm=pm(0x8fe4ff,{s:140,sp:0xffffff,op:.86,e:0x0c3550});
[[-.24,-.12,.02],[.22,-.16,-.04]].forEach((p,i)=>{msh(cg,cm,p[0],p[1],p[2],g).rotation.z=i?-.15:.15;gs(.11,0xd8fbff,p[0],p[1]-.02,p[2],g);for(let k=0;k<4;k++){const q=sp(k*3+i,12);gem(.04,0xffffff,p[0]+q[0]*.28,p[1]+q[1]*.25,p[2]+q[2]*.28,g)}});
stem([[-.21,.08,.02],[-.12,.4,0],[.04,.62,0]],.018,0x9fd8c0,g,'iS1');stem([[.2,.04,-.04],[.14,.36,0],[.04,.62,0]],.018,0x9fd8c0,g,'iS2');leaf(.42,0x9fe6dc,.04,.62,0,g,.6,.35);
const o=new T.Group();g.add(o);gem(.07,0xffffff,.75,0,0,o);gem(.06,0xaaf0ff,-.75,.2,0,o);fx.push(t=>o.rotation.y=t*2)},
// Galaxie-Orange: Orangenschale mit Poren, durch die ein Nebel aus Violett und Nachtblau zieht, Sternfunken, Stielansatz, Ring
galaxy:g=>{msh(gc('orange',()=>shape(new T.SphereGeometry(.5,36,26),(v,c)=>{v.multiplyScalar(1-.018*Math.abs(Math.sin(v.x*46)*Math.sin(v.y*46)*Math.sin(v.z*46)));v.y*=.94;const a=Math.atan2(v.z,v.x),sw=Math.sin(a*2+v.y*6+nz(v.x*3,v.y*3,v.z*3)*2.5);mix(c,0xff7a12,0xffa83a,.5+.3*nz(v.x*9,v.y*9,v.z*9));if(sw>.15)c.lerp(TMP.setHex(sw>.6?0x1e0f5a:0x7a3ad0),Math.min(1,(sw-.15)*2.4))})),pm(0xffffff,{v:1,s:22,sp:0x332244,e:0x120610}),0,0,0,g);
for(let i=0;i<12;i++){const p=sp(i,12);gs(.022,[0xffffff,0xff9ae6,0x7fe8ff][i%3],p[0]*.49,p[1]*.46,p[2]*.49,g)}
sph(.04,0xb05a10,0,-.46,0,g,8);cyl(.035,.05,.06,0x4a6a22,0,.48,0,g,8);leaf(.34,0x2f6a24,.02,.49,0,g,.3,.25);
const r=tor(.75,.022,0xffd23f,0,0,0,g,1);r.rotation.x=1.2;fx.push(t=>r.rotation.z=t*1.5)},
// Gold-Kokosnuss: dreikantige Nuss mit Faserrillen, poliert wie echtes Gold, drei Keimaugen oben
gold:g=>{msh(gc('coco',()=>shape(lath(PRO.coco,32),(v,c)=>{const a=Math.atan2(v.z,v.x),rr=1+.05*Math.cos(a*3);v.x*=rr;v.z*=rr;const f=Math.pow(Math.abs(Math.sin(a*34+nz(v.x*4,v.y*4,v.z*4)*2+v.y*3)),3);mix(c,0xe8ae22,0x6a3e06,f*.85+.1*(1-Math.cos(a*3)))})),pm(0xffffff,{v:1,s:60,sp:0xa08040,e:0x1a0e00}),0,0,0,g);
for(let i=0;i<3;i++){const a=i*2.094+.5;sph(.05,0x3a2408,Math.cos(a)*.12,.5,Math.sin(a)*.12,g,8).scale.y=.5}},
// Kristall-Birne: Birnenform, geschliffen wie ein Edelstein, durchscheinend mit glühendem Herz, Holzstiel und Blatt
crystal:g=>{msh(gc('pear',()=>lath(PRO.pear,10)),pm(0xff6ad0,{s:160,sp:0xffffff,op:.84,e:0x50083a,f:1}),0,0,0,g);gs(.16,0xffd1f0,0,-.15,0,g);
stem([[0,.56,0],[.03,.7,0],[.09,.8,.02]],.022,0x6a4626,g,'pS');leaf(.32,0x3f8a3a,.05,.72,0,g,-.6,.45);
const o=new T.Group();g.add(o);for(let i=0;i<4;i++){const a=i*Math.PI/2;gem(.08,0xffffff,Math.cos(a)*.8,Math.sin(i*2)*.3,Math.sin(a)*.8,o)}fx.push(t=>o.rotation.y=t*1.8)},
// Drachenfrucht: pinke Pitaya mit Schuppenblättern, die zur Spitze grün werden, Krone oben, Energiering
dragon:g=>{msh(gc('pitaya',()=>shape(lath(PRO.pitaya,24),(v,c)=>mix(c,0xc8105e,0xff3a8a,.5+.5*nz(v.x*5,v.y*5,v.z*5)))),pm(0xffffff,{v:1,s:55,sp:0x442233}),0,0,0,g);
const bg=gc('bract',()=>shape(new T.ConeGeometry(.15,.42,6,3),(v,c)=>{v.z*=.3;mix(c,0xe0206e,0x9ae84a,(v.y+.02)*3.5)})),bm=pm(0xffffff,{v:1,s:40,ds:1}),U=new T.Vector3(0,1,0);
for(let i=0;i<22;i++){const p=sp(i,22);if(p[1]>.8||p[1]<-.85)continue;const n=new T.Vector3(p[0],p[1],p[2]).normalize(),d=n.clone().multiplyScalar(.6).add(U).normalize(),m=msh(bg,bm,0,0,0,g);m.position.copy(n.clone().multiplyScalar(.4).addScaledVector(d,.1));orient(m,d,n)}
for(let i=0;i<5;i++){const a=i*1.257,n=new T.Vector3(Math.cos(a),.2,Math.sin(a)),d=new T.Vector3(Math.cos(a)*.45,1,Math.sin(a)*.45),m=msh(bg,bm,Math.cos(a)*.06,.52,Math.sin(a)*.06,g);orient(m,d,n)}
const a=tor(.7,.02,0xff2d95,0,0,0,g,1);a.rotation.x=1;fx.push(t=>a.rotation.z=t*2)},
// Void-Melone: längliche Wassermelone, dunkel gestreift in Schwarz und Violett, Ranke am Ende, eng umlaufende Ringe
leere:g=>{msh(gc('melon',()=>shape(new T.SphereGeometry(.5,36,26),(v,c)=>{v.x*=1.22;v.y*=.94;const a=Math.atan2(v.z,v.y),s=Math.sin(a*8+nz(v.x*3,v.y*3,v.z*3)*1.6+Math.sin(v.x*14)*.25),k=s>.1?0:1;mix(c,0x120a1e,0x3a1a6a,k);c.lerp(TMP.setHex(0x6a34c0),k*.3*(nz(v.x*12,v.y*12,v.z*12)+1)*.5)})),pm(0xffffff,{v:1,s:70,sp:0x6a4a8a,e:0x0a0414}),0,0,0,g);
stem([[.6,0,0],[.7,.05,0],[.72,.14,.05],[.66,.18,.02]],.022,0x3a2a1a,g,'mS');
const rs=[0,1].map(i=>{const r=tor(.74+i*.06,.015,0xb04dff,0,0,0,g,1);r.rotation.set(1.3+i*.5,i*.7,0);return r});const o=new T.Group();g.add(o);for(let i=0;i<5;i++)gs(.05,0xe0a0ff,Math.cos(i*1.26)*.9,Math.sin(i*2.1)*.3,Math.sin(i*1.26)*.9,o);fx.push(t=>{rs.forEach((r,i)=>r.rotation.z=t*(1+i*.6));o.rotation.y=-t*1.4})},
// Zucker-Erdbeere: Erdbeere mit Nüsschen in Mulden, Zuckerglanz, grüner Kelch und Stiel
candy:g=>{msh(gc('straw',()=>shape(lath(PRO.straw,26),(v,c)=>{mix(c,0xd8103a,0xff3a5a,.5+.5*nz(v.x*6,v.y*6,v.z*6));if(v.y>.2)c.lerp(TMP.setHex(0xffb0c0),(v.y-.2)*3)})),pm(0xffffff,{v:1,s:120,sp:0xffffff,e:0x200008}),0,0,0,g);
const im=new T.InstancedMesh(gc('seed',()=>new T.SphereGeometry(.022,6,4)),pm(0xffe27a,{s:60,e:0x332200}),46),q=new T.Object3D();
for(let i=0;i<46;i++){const y=-.42+.7*i/46,a=i*2.4,r=prof(PRO.straw,y)*.99;q.position.set(Math.cos(a)*r,y,Math.sin(a)*r);q.rotation.set(0,-a,.3);q.scale.set(1,1.5,1);q.updateMatrix();im.setMatrixAt(i,q.matrix)}g.add(im);
for(let i=0;i<7;i++){const a=i*.9;leaf(.3,0x2f9a3a,Math.cos(a)*.05,.38,Math.sin(a)*.05,g,-a,-.35)}cyl(.022,.03,.18,0x3a8f2a,0,.46,0,g,6);
[[.28,.1,.3],[-.3,-.05,.25],[.05,-.25,.35]].forEach(p=>gem(.035,0xffffff,p[0],p[1],p[2],g))},
// Atlantis-Perle: geriffelte Austernschale mit Perlmutt innen, die sich langsam öffnet und eine schimmernde Perle zeigt
pearl:g=>{const sg=gc('shell',()=>shape(new T.SphereGeometry(.52,28,10,0,Math.PI*2,0,Math.PI/2),(v,c)=>{const a=Math.atan2(v.z,v.x),rr=1+.045*Math.sin(a*16);v.x*=rr;v.z*=rr*1.08;v.y*=.32;const t=Math.sqrt(v.x*v.x+v.z*v.z)/.55;mix(c,0x2e4258,0x8a5a7a,.5+.4*Math.sin(t*14)+.3*nz(v.x*5,0,v.z*5))})),sm=pm(0xffffff,{v:1,s:50,sp:0x556677,ds:1});
msh(sg,sm,0,-.22,0,g).rotation.x=Math.PI;const na=msh(gc('nacre',()=>new T.CircleGeometry(.5,28)),pm(0xe8f2ff,{s:140,sp:0xffffff,e:0x101830}),0,-.215,0,g);na.rotation.x=-Math.PI/2;
const up=new T.Group();up.position.set(0,-.2,-.5);g.add(up);msh(sg,sm,0,0,.5,up);
sph(.24,0xfff0f6,0,.02,.02,g,24).material=pm(0xfff0f6,{s:200,sp:0xffffff,e:0x3a3040});fx.push(t=>up.rotation.x=-.55-.3*Math.sin(t*1.5))},
// Engels-Zitrone: Zitrone mit Poren und grünlichen Spitzen, Stiel mit Blatt, Heiligenschein und Federflügel
angel:g=>{msh(gc('lemon',()=>{const geo=shape(lath(PRO.lemon,28),(v,c)=>{v.multiplyScalar(1-.012*Math.abs(Math.sin(v.x*50)*Math.sin(v.y*50)*Math.sin(v.z*50)));mix(c,0xffe94a,0xfff6a0,.4+.3*nz(v.x*8,v.y*8,v.z*8));const e=Math.abs(v.y);if(e>.42)c.lerp(TMP.setHex(0xc8d040),(e-.42)*5)});geo.rotateZ(Math.PI/2);return geo}),pm(0xffffff,{v:1,s:45,sp:0x666640,e:0x3a3000}),0,0,0,g);
stem([[-.56,0,0],[-.63,.04,0],[-.67,.1,0]],.02,0x5a7a2a,g,'lS');leaf(.3,0x4a9a3a,-.64,.07,0,g,Math.PI*.9,.3);
const h=tor(.32,.035,0xffe27a,0,.68,0,g,1);h.rotation.x=Math.PI/2;fx.push(t=>h.rotation.z=t*2);
[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*.12,.18,-.3);g.add(w);[.56,.5,.43,.34].forEach((l,k)=>{const f=msh(leafG,pm(0xffffff,{ds:1,s:30,e:0x333333}),0,0,0,w);f.scale.setScalar(l);f.rotation.order='ZYX';const fan=.1+k*.32;f.rotation.set(Math.PI/2,0,s>0?fan:Math.PI-fan)});fx.push(t=>w.rotation.y=s*(.3+.35*Math.sin(t*5)))})},
// Blitz-Banane: gebogene, fünfkantige Banane mit braunen Enden und Sprenkeln, Stiel, leichtes Leuchten
bolt:g=>{msh(gc('banana',()=>{const cu=new T.QuadraticBezierCurve3(new T.Vector3(-.62,.3,0),new T.Vector3(0,-.55,0),new T.Vector3(.62,.3,0)),ts=28,rs=5,geo=new T.TubeGeometry(cu,ts,.17,rs,false),p=geo.attributes.position,c=new Float32Array(p.count*3),v=new T.Vector3(),col=new T.Color();
for(let i=0;i<=ts;i++){const u=i/ts,ce=cu.getPointAt(u),k=.12+.88*Math.pow(Math.sin(Math.PI*u),.55),e=Math.abs(u-.5)*2;for(let j=0;j<=rs;j++){const id=i*(rs+1)+j;v.fromBufferAttribute(p,id).sub(ce).multiplyScalar(k).add(ce);p.setXYZ(id,v.x,v.y,v.z);mix(col,0xffe03a,0xfff08a,.5+.5*Math.sin(j*2.2));if(e>.8)col.lerp(TMP.setHex(0x5a3a14),(e-.8)*5);if(hsh(i,j%rs,1)>.9)col.lerp(TMP.setHex(0x8a5a1a),.6);c.set([col.r,col.g,col.b],id*3)}}
geo.setAttribute('color',new T.BufferAttribute(c,3));geo.computeVertexNormals();return geo}),pm(0xffffff,{v:1,s:50,sp:0x555530,e:0x2a2400}),0,0,0,g);
sph(.03,0x2a1a0a,-.62,.3,0,g,6);stem([[.6,.28,0],[.67,.4,0],[.69,.5,0]],.035,0x6a5a2a,g,'bS')}});
// Effekte, die zu den neuen Formen passen
Object.assign(FX2,{
crystal:g=>{const cm=new T.MeshPhongMaterial({color:0xff5ac8,emissive:0xff5ac8,emissiveIntensity:.6,flatShading:true,shininess:150,specular:0xffffff});M['crys'+(CMN++)]=cm;const au=aura(g,0xff5ac8,.95);
for(let i=0;i<6;i++){const a=i*1.047;spk([Math.cos(a),-.25,Math.sin(a)],.45,.08,0xffffff,g,1,.4,[0,-.15,0]).material=cm}
orb(g,5,.95,2,(o,x,y,z)=>{gem(.1,0xffffff,x,y,z,o).material=cm});
const r=new T.Group();g.add(r);for(let i=0;i<6;i++)box(.04,1.7,.04,0xffffff,0,0,0,r,true).rotation.z=i*Math.PI/6;
fx.push(t=>{cm.color.setHSL(.86+.08*Math.sin(t*.8),.9,.62);cm.emissive.copy(cm.color);au.material.color.copy(cm.color);r.rotation.y=t*.8;r.rotation.x=Math.sin(t)*.4})},
dragon:g=>{aura(g,0x2dd16a,.9);
const wg=gc('wing',()=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(.9,.38);s.quadraticCurveTo(.74,.12,.86,-.04);s.quadraticCurveTo(.62,-.04,.6,-.24);s.quadraticCurveTo(.36,-.14,.3,-.34);s.quadraticCurveTo(.15,-.1,0,0);return new T.ShapeGeometry(s,6)}),wm=pm(0x1f9a4a,{ds:1,s:30,op:.9,e:0x0a3a14});
[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*.22,.15,-.3);g.add(w);msh(wg,wm,0,0,0,w).scale.set(s,1,1);box(.9,.025,.025,0x0f5a2a,s*.45,.19,0,w).rotation.z=s*.4;fx.push(t=>w.rotation.y=s*(.35+.35*Math.sin(t*5)))});
pts(g,16,0xff9a2a,.25,1.6,1.1,1,1,.12);pts(g,5,0x666666,.3,1.8,.4,1,1,.18)}});
// Schnittbilder: echtes Fruchtfleisch
Object.assign(CUT,{fire:[0xb0150c,0xfff0c8,0x5a3010],galaxy:[0xff8a1a,0x6a3fd8,0xffffff],gold:[0xc8901a,0xfff8e8,0xffe9a0],crystal:[0xff6ad0,0xffe0f4,0xffffff],leere:[0x14081f,0x8a3aff,0x111111],candy:[0xe8204a,0xffd1da,0xffffff],angel:[0xffe23a,0xfff7b0,0xfff2a0],bolt:[0xffe14a,0xfff6d8,0x8a6a3a]});
function bolt(g,x,z,y0,y1,c){const n=10,geo=new T.BufferGeometry(),pos=new Float32Array(n*3);geo.setAttribute('position',new T.BufferAttribute(pos,3));const l=new T.Line(geo,new T.LineBasicMaterial({color:c}));l.frustumCulled=false;g.add(l);fx.push(t=>{const k=Math.floor(t*12);for(let i=0;i<n;i++){const e=i>0&&i<n-1;pos.set([x+(e?Math.sin(k*91.7+i*13.1)*.5:0),y1+(y0-y1)*i/(n-1),z+(e?Math.cos(k*53.3+i*7.7)*.3:0)],i*3)}geo.attributes.position.needsUpdate=true;l.visible=(t%3)<.5&&Math.sin(t*25)>-.5})}
TC.push(['Candy-Baum',{tr:0xff6ea8,lv:[0xff9ad0,0xffd1ea,0x9ff0ff],fr:'candy',n:10,e:1,pf:[0xffd23f,-1],mo:0xfff0f8}],['Atlantis-Korallenbaum',{tr:0xff7a9a,lv:[0x2dd1c0,0xff9a8a,0x7fe8ff],fr:'pearl',n:8,pf:[0x9fefff,1],mo:0x2dd16a}],['Engels-Baum',{tr:0xffffff,lv:[0xffffff,0xfff2c0,0xd8f4ff],fr:'angel',n:8,e:1,pf:[0xffe27a,1],mo:0xfff2a0}],['Blitz-Eiche',{tr:0x2b2b38,lv:[0x3a3f5a,0x2a2d44,0x4a5070],fr:'bolt',n:8,pf:[0xfff27a,0],mo:0x7fd8ff}]);
TX.push(
(o,c)=>{for(let i=0;i<5;i++){const a=i*1.26;spk([Math.cos(a),.9,Math.sin(a)],1.2,.12,i%2?0xff3b5c:0xffffff,o.cn,0,1.9)}[0xff4d6d,0xffd23f,0x4dd6ff].forEach((q,i)=>pts(o.pg,8,q,2.8,9,.3+i*.05,-1,1,.1))},
(o,c)=>{sw(o.pg,-1.8,0x2dd16a,1);sw(o.pg,2,0x1fa854,2);sw(o.pg,.3,0x2dd1c0,3);orb(o.pg,3,3.2,.8,(q,x,y,z,i)=>{box(.4,.2,.12,[0xff9a3a,0x4dd6ff,0xff5ac8][i],x,y+4,z,q);box(.15,.2,.08,0xffffff,x-.25,y+4,z,q)});pts(o.pg,12,0x9fefff,2.8,9,.35,1,1,.16)},
(o,c)=>{[-1,1].forEach(s=>{const w=new T.Group();w.position.set(s*2.4,.6,0);o.cn.add(w);for(let i=0;i<5;i++)box(1.6-i*.2,.1,.35,0xffffff,s*(.9-i*.1),i*.22,0,w);fx.push(t=>w.rotation.z=s*(.35+.35*Math.sin(t*3)))});const h=tor(1.2,.1,0xffe27a,0,3.6,0,o.cn,1);h.rotation.x=Math.PI/2;fx.push(t=>{h.position.y=3.6+Math.sin(t*2)*.15;h.rotation.z=t});const b=new T.Mesh(new T.BoxGeometry(1.4,9,1.4),new T.MeshBasicMaterial({color:0xfff2a0,transparent:true,opacity:.14,depthWrite:false}));b.position.y=4.5;o.pg.add(b)},
(o,c)=>{const cd=new T.Group();cd.position.y=10.5;o.pg.add(cd);[[0,0,1.4],[1.6,-.3,1],[-1.6,-.2,1.1],[.5,.7,.9]].forEach(a=>blob(a[2],0x3a3f5a,a[0],a[1],0,cd));const fl=gs(.1,0xfff27a,0,0,0,cd);fx.push(t=>fl.scale.setScalar((t%3)<.12?14:.01));bolt(o.pg,-2.4,.5,0,10,0xfff27a);bolt(o.pg,2.6,-.4,0,10,0x7fd8ff);orb(o.pg,3,3,1.5,(q,x,y,z)=>gs(.2,0x7fd8ff,x,y+7,z,q));pts(o.pg,10,0xfff27a,2.8,9,.4,0,1,.12)});
function gear(g,x,y,r,sp2){const q=new T.Group();q.position.set(x,y,.3);g.add(q);cyl(r,r,.1,0x2a303a,0,0,0,q,12).rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=i*.785;box(r*.5,.12,.12,0x2a303a,Math.cos(a)*r,Math.sin(a)*r,0,q).rotation.z=a}fx.push(t=>q.rotation.z=t*sp2)}
F.push(
['Wolken-Zaun',g=>{for(let i=0;i<8;i++){const x=-2.3+i*.66;for(let k=0;k<3;k++)blob(.42-k*.03,0xffffff,x,.45+k*.48,0,g)}[-2.5,2.5].forEach(x=>{blob(.7,0xf2f8ff,x,.5,0,g);blob(.55,0xffffff,x,1.2,0,g)});[0xff4d6d,0xffe14d,0x4dd65a,0x4dabff].forEach((c,i)=>{const r=new T.Mesh(new T.TorusGeometry(2.5-i*.14,.07,6,28,Math.PI),mat(c,1));r.position.set(0,1.5,-.2);r.userData.gapkeep=1;g.add(r)})}],
['Schatz-Zaun',g=>{[-2.5,0,2.5].forEach(x=>{box(.4,2,.4,0x6b4423,x,1,0,g);gem(.22,0xff2bd6,x,2.2,0,g)});for(let i=0;i<8;i++){const x=-2.1+i*.6;for(let k=0;k<7;k++)cyl(.22,.22,.1,0xffd23f,x,.1+k*.2,0,g,10)}[-3.3,3.3].forEach(x=>{box(.9,.5,.6,0x6b4423,x,.25,.2,g);box(.92,.18,.62,0xffd23f,x,.55,.2,g);gs(.08,0xff2bd6,x,.38,.52,g)})}],
['Roboter-Zaun',g=>{box(5.4,.35,1,0x3a4150,0,.18,0,g);[-2.5,0,2.5].forEach(x=>{box(.5,2,.5,0x5a6270,x,1.3,0,g);gs(.12,0x00e5ff,x,2.05,.27,g);cyl(.03,.03,.5,0x8a95a5,x,2.5,0,g)});[.9,1.5].forEach(y=>box(5.2,.35,.3,0x8a95a5,0,y,0,g));for(let i=0;i<8;i++)box(.3,.3,.06,i%2?0x5a6270:0x8a95a5,-2.1+i*.6,1.2,.17,g);gear(g,-1.5,.6,.3,1.5);gear(g,1.5,.6,.3,-1.5)}],
['Kristall-Zaun',g=>{box(5.4,.4,1,0x4a2a6a,0,.2,0,g);const ms=[];for(let i=0;i<9;i++){const x=-2.3+i*.575,h=1.3+(i%3)*.5,m=new T.MeshLambertMaterial({color:0xff5ac8,emissive:0xff5ac8,emissiveIntensity:.8,flatShading:true});ms.push(m);add(new T.Mesh(new T.OctahedronGeometry(.3,0),m),x,.4+h/2,0,g).scale.set(1,h/.6,1)}fx.push(t=>ms.forEach((m,i)=>{m.color.setHSL((t*.15+i/9)%1,.9,.6);m.emissive.copy(m.color)}))}]);
Object.assign(FXF,{
'Wolken-Zaun':g=>{pts(g,10,0x7fb8ff,2.5,2.6,.6,-1,.3,.08);pts(g,6,0xffffff,2.5,2.6,.2,1,.3,.12)},
'Schatz-Zaun':g=>{const tw=[0,1,2,3,4].map(i=>gem(.07,0xffffff,-2.2+i*1.1,.4+(i%3)*.4,.3,g));fx.push(t=>tw.forEach((m,i)=>m.scale.setScalar(.4+1.1*Math.max(0,Math.sin(t*4+i*1.7)))));pts(g,8,0xffd23f,2.5,2.4,.5,1,.3,.1)},
'Roboter-Zaun':g=>{const ls=[0,1,2].map(i=>gs(.07,0x00e5ff,-2.2+i*2.2,.4,.52,g));fx.push(t=>ls.forEach((m,i)=>m.visible=Math.sin(t*6+i*2)>-.2));pts(g,8,0xfff27a,2.5,2.4,1.2,0,.3,.07)},
'Kristall-Zaun':g=>{pts(g,14,0xffffff,2.5,3,.35,0,.3,.08);pts(g,6,0xff9ae6,2.5,2.6,.4,1,.3,.1)}});
ST.servo=(m,b,p,i)=>{const k=Math.floor(p*6)/6;m.position.y=b.y+(1-k)*4;m.rotation.y=b.ry+(1-k)*2};
ST.crystal=(m,b,p,i)=>{const e=Math.max(.001,BE(p));m.scale.set(b.sx*e,b.sy*e,b.sz*e);m.position.y=b.y*e;m.rotation.y=b.ry+(1-p)*4};
Object.assign(BS,{'Wolken-Zaun':'float','Schatz-Zaun':'drop','Roboter-Zaun':'servo','Kristall-Zaun':'crystal'});
Object.assign(FC,{'Wolken-Zaun':0xffffff,'Schatz-Zaun':0xffd23f,'Roboter-Zaun':0x00e5ff,'Kristall-Zaun':0xff9ae6});
Object.assign(GS,{'Wolken-Zaun':['pk',1.6,0xffffff,0xd8f4ff],'Schatz-Zaun':['br',1.8,0x6b4423,0xffd23f,0,0xff2bd6],'Roboter-Zaun':['sl',1.7,0x5a6270,0x8a95a5],'Kristall-Zaun':['br',1.9,0x4a2a6a,0xd8f4ff,0,0xff9ae6]});
const BRD={'Holzzaun':0x8a5a2b,'Steinmauer':0x9aa0a6,'Eisenzaun':0x222222,'Baumstamm-Zaun':0xc0392b,'Neon-Zaun':0x00e5ff,'Hecke':0xffd23f,'Lava-Zaun':0xff6a00,'Eis-Zaun':0xffffff,'Blitz-Zaun':0xfff27a,'Candy-Zaun':0xff9ae6,'Galaxie-Zaun':0xb08cff,'Atlantis-Zaun':0xf2f2f2,'Engel-Zaun':0xffffff,'Geister-Zaun':0x7dff9a,'Wolken-Zaun':0xaee0ff,'Schatz-Zaun':0xffd23f,'Roboter-Zaun':0x8a95a5,'Kristall-Zaun':0xff9ae6};
const BEM=['Neon-Zaun','Lava-Zaun','Blitz-Zaun','Galaxie-Zaun','Geister-Zaun','Kristall-Zaun'];
function bird(g,pr,col,o,i,em){const b=new T.Group(),w=[-1,1].map(s=>{const p=new T.Group();p.position.x=s*.18;b.add(p);box(.3,.04,.22,col,s*.15,0,0,p,em);return[p,s]});box(.34,.26,.5,col,0,0,0,b,em);box(.22,.22,.22,col,0,.2,.28,b,em);cone(.05,.14,0xffa31a,0,.2,.45,b).rotation.x=Math.PI/2;[-.07,.07].forEach(x=>box(.04,.04,.04,0x111111,x,.26,.38,b));g.add(b);b.userData.keep=1;
fx.push(t=>{const d=t-o.tp;if(d<0||d>4){b.position.set(pr[0],pr[1]+Math.abs(Math.sin(t*3+i))*.03,pr[2]);b.rotation.set(0,i?-.6:.6,0);w.forEach(q=>q[0].rotation.z=q[1]*.1)}else{const u=d/4,r=Math.sin(u*Math.PI);b.position.set(pr[0]+(i?-1:1)*r*3.5,pr[1]+r*3.2+Math.sin(u*40)*.12,pr[2]+r*2);b.rotation.set(-.3*r,(i?-1:1)*(u<.5?1.2:-1.2),0);w.forEach(q=>q[0].rotation.z=q[1]*Math.sin(t*32)*.9)}})}
function deco(g,c){box(.1,1,.1,0x6b4423,-3.1,.5,.9,g);box(.7,.4,.08,0xe8d3a0,-3.1,1.1,.9,g);box(.3,.2,.1,c,-3.1,1.1,.95,g,true);
cyl(.06,.06,1.6,0x2b2b38,3.1,.8,.9,g);const l=gs(.18,c,3.1,1.7,.9,g),hz=neb(c,.7,3.1,1.7,.9,g);fx.push(t=>{l.scale.setScalar(1+.12*Math.sin(t*7+3));hz.material.opacity=.06+.4*NDs});
box(.9,.25,.5,0x6b4a2a,-1.7,.13,.9,g);for(let i=0;i<5;i++){const x=-2.05+i*.175,s=box(.04,.35,.04,0x3fae3f,x,.4,.9,g);sph(.09,[0xff4d6d,0xffd23f,0xff9ae6,0xffffff,0x7fe8ff][i],x,.62,.9,g,7);fx.push(t=>s.rotation.z=Math.sin(t*2+i)*.08)}
box(.5,.2,.5,0x8a8d92,1.7,.1,.9,g);box(.3,.6,.3,c,1.7,.5,.9,g);sph(.2,c,1.7,.95,.9,g,8)}
function grain(g,s,seed){for(let i=0;i<s[0];i++){const r1=Math.abs(Math.sin(seed*13+i*12.9898)),r2=Math.abs(Math.sin(seed*7+i*78.233)),x=-2.4+r1*4.8;if(Math.abs(x)<.95)continue;const c=Array.isArray(s[3])?s[3][i%s[3].length]:s[3];box(s[1],s[2],.03,c,x,.25+r2*1.4,s[4],g,s[5])}}
const DTL={'Holzzaun':[[18,.02,.55,0x6a4a22,.17,0],[5,.08,.08,0x3a2210,.18,0]],'Steinmauer':[[12,.03,.4,0x30333a,.42,0],[8,.3,.1,0x4a8a3a,.42,0]],'Eisenzaun':[[8,.12,.1,0x8a4a2a,.16,0],[10,.06,.06,0x888888,.16,0]],'Baumstamm-Zaun':[[18,.03,.5,0x3a2210,.3,0],[4,.1,.1,0x2a1a0a,.3,0]],'Neon-Zaun':[[10,.02,.4,0x00e5ff,.17,1]],'Hecke':[[26,.12,.12,0x58c24a,.47,0],[10,.1,.1,0x1f6a2a,.47,0]],'Lava-Zaun':[[12,.03,.5,0xffa000,.52,1]],'Eis-Zaun':[[14,.02,.45,0xffffff,.52,0]],'Blitz-Zaun':[[8,.25,.15,0x15151a,.16,0]],'Candy-Zaun':[[24,.05,.05,[0xff5ac8,0xffd23f,0x7fe8ff,0xffffff],.53,0]],'Galaxie-Zaun':[[22,.04,.04,0xffffff,.42,1]],'Atlantis-Zaun':[[14,.12,.12,0xffd1b0,.5,0]],'Engel-Zaun':[[10,.02,.35,0xffd23f,.2,1]],'Geister-Zaun':[[14,.02,.4,0x15101c,.52,0]],'Wolken-Zaun':[[10,.12,.12,0xcfe6ff,.4,0]],'Schatz-Zaun':[[12,.06,.06,0xfff2a0,.12,1]],'Roboter-Zaun':[[14,.08,.03,0x2a303a,.2,0]],'Kristall-Zaun':[[10,.02,.4,0xffffff,.52,1]]};
function base(g,r,c){const w=r*2+1,p=new T.Mesh(new T.BoxGeometry(w,.4,w),mat(c));p.position.y=-.2;g.add(p);
const n=Math.floor(w/.9),im=new T.InstancedMesh(new T.CylinderGeometry(.18,.18,.12,8),mat(new T.Color(c).offsetHSL(0,0,.07).getHex()),n*n),m4=new T.Matrix4();
for(let i=0;i<n;i++)for(let j=0;j<n;j++){m4.setPosition(-w/2+(i+.5)*w/n,.06,-w/2+(j+.5)*w/n);im.setMatrixAt(i*n+j,m4)}g.add(im)}
function orn(o,c,r){const a=new T.Group(),b=new T.Group();o.la=a;o.lb=b;o.ow.add(a,b);
tor(r*.85,.07,c,0,.08,0,a,1).rotation.x=Math.PI/2;orb(a,4,r*.85,.8,(q,x,y,z)=>gem(.16,c,x,y+.5,z,q));
const bm=new T.Mesh(new T.BoxGeometry(.5,10,.5),new T.MeshBasicMaterial({color:c,transparent:true,opacity:.16,depthWrite:false}));bm.position.y=5;b.add(bm);
const cr=tor(r*.45,.08,c,0,o.ty*2.6,0,b,1);cr.rotation.x=Math.PI/2;fx.push(t=>cr.rotation.z=t*1.5);pts(b,14,c,r*.6,o.ty*3,.4,1,1,.14)}
function expPrep(root){const L=[];root.traverse(m=>{if(!m.isMesh)return;for(let q=m;q;q=q.parent)if(q.userData.keep)return;const p=m.parent,c=new T.Vector3();let n=0;p.children.forEach(q=>{if(!q.userData.keep){c.add(q.position);n++}});c.divideScalar(Math.max(1,n));const d=m.position.clone().sub(c);if(d.length()<.01)d.set(0,1,0);d.normalize();L.push([m,m.position.clone(),d])});return L}
function bpStep(o){const w=BP?1:0;o.ex+=(w-o.ex)*.08;if(Math.abs(o.ex-w)<.003)o.ex=w;if(o.ex>0&&!o.el0)o.el0=expPrep(o.ow);
if(o.el0){const e=o.ex*o.dist*.1;o.el0.forEach(a=>a[0].position.copy(a[1]).addScaledVector(a[2],e));if(o.ex===0){o.el0.forEach(a=>a[0].position.copy(a[1]));o.el0=null}}}
// Kacheln
const tiles=[];
function addTile(sec,name,r,build,dist,ty,meta,ri,lc){
const card=document.createElement('div');card.className='card';card.innerHTML='<div class="view"></div><div class="nm">'+name+(meta||'')+'</div>';document.getElementById(sec).appendChild(card);
if(ri!=null){const c=RAR[ri][2];card.style.border='3px solid '+(ri==8?'transparent':c);card.style.borderRadius='14px';if(ri==8)card.style.borderImage=c+' 1';else card.style.boxShadow='0 0 '+(6+ri*3)+'px '+c}
const sc=new T.Scene(),th=TH[name.split('-')[0]]||[0x9fd8ff,0x5fae45,0xffffff];sc.background=new T.Color(th[0]);const hl=new T.HemisphereLight(0xffffff,0x6a8a50,.95);sc.add(hl);
const pl=new T.PointLight(th[2],1.1,30);pl.position.set(0,5,4);sc.add(pl);
const dl=new T.DirectionalLight(0xfff2d0,.7);dl.position.set(8,14,10);sc.add(dl);const sg=new T.BufferGeometry(),s3=new Float32Array(120);for(let i=0;i<40;i++){const a=i*2.4;s3[i*3]=Math.cos(a)*14;s3[i*3+1]=2+((i*37)%14);s3[i*3+2]=Math.sin(a)*14-8}sg.setAttribute('position',new T.BufferAttribute(s3,3));const stars=new T.Points(sg,new T.PointsMaterial({color:0xffffff,size:.35}));stars.visible=false;sc.add(stars);
const grp=new T.Group(),ow=new T.Group();sc.add(grp);grp.add(ow);base(grp,r,th[1]);
const sh=new T.Mesh(new T.CircleGeometry(r*.6,20),new T.MeshBasicMaterial({color:0,transparent:true,opacity:.28}));sh.rotation.x=-Math.PI/2;sh.position.y=.02;grp.add(sh);
const o={el:card.firstChild,sc,th,hl,dl,pl,stars,nt:0,cam:new T.PerspectiveCamera(40,1,.1,200),dist,ty,grp,ow,lc,cur:1,ex:0,s:performance.now()/1000,tp:-99,tz:-99};CUR=o;o.upd=build(ow,o);
if(lc!=null)orn(o,lc,r);CUR=null;
tiles.push(o);card.onclick=()=>{const n=performance.now()/1000;o.tz=n;if(o.tap)o.tap(n);else o.s=n}}
const cl=x=>Math.min(1,Math.max(0,x)),eo=x=>1-Math.pow(1-x,3),bo=x=>1+2.7*Math.pow(x-1,3)+1.7*Math.pow(x-1,2);
const kf=(t,a)=>{for(let i=1;i<a.length;i++)if(t<a[i][0]){const u=(t-a[i-1][0])/(a[i][0]-a[i-1][0]);return a[i-1][1]+(a[i][1]-a[i-1][1])*u*u*(3-2*u)}return a[a.length-1][1]};
const GK=[[0,.12],[1.2,.25],[1.6,.3],[3,.55],[3.4,.62],[4.6,1]],CK=[[0,.05],[1.2,.3],[1.6,.35],[3,.7],[3.4,.75],[4.6,1]],SGN=['Setzling','Jungbaum','Vollbaum','Trägt Früchte'];
function rim(c,ri){const col=RAR[ri][2];c.style.border='3px solid '+(ri==8?'transparent':col);c.style.borderRadius='14px';c.style.borderImage=ri==8?col+' 1':'none';c.style.boxShadow=ri==8?'none':'0 0 '+(6+ri*3)+'px '+col}
const bdg=(i,l)=>'<div class="rar" style="background:'+RAR[i][2]+'">'+RAR[i][0]+' · '+RAR[i][1]+'% '+l+'</div>';
RAR.forEach((r,i)=>{const d=document.createElement('div');d.className='card';d.innerHTML='<div class="nm">'+bdg(i,'')+'<div class="xp">+'+r[3]+' XP für ein PET</div></div>';document.getElementById('s0').appendChild(d)});
F.forEach((f,fi)=>addTile('s1',f[0],4,(g,o)=>{o.cyc=14.5;const fg=new T.Group(),sp=GS[f[0]],bc=BRD[f[0]],em=BEM.includes(f[0]);f[1](fg);if(FXF[f[0]])FXF[f[0]](fg);(DTL[f[0]]||[]).forEach((q,j)=>grain(fg,q,fi*5+j));deco(fg,FC[f[0]]);
bird(fg,[-1.9,sp[1]+.3,0],bc,o,0,em);bird(fg,[1.9,sp[1]+.3,0],bc,o,1,em);
const op=makeGate(fg,sp);g.add(fg);o.tap=n=>o.tp=n;const ba=buildAnim(fg,BS[f[0]],FC[f[0]],f[0]);
return tt=>{ba(tt);const d=performance.now()/1000-o.tp;op(d>=0&&d<3?1.4*Math.sin(d/3*Math.PI):0)}},11,1.1,'',null,FC[f[0]]));
F.forEach((f,fi)=>addTile('s5',f[0]+' – Tor',3.2,(g,o)=>{o.norot=1;o.grp.rotation.y=.45;const fg=new T.Group(),sp=GS[f[0]];f[1](fg);if(FXF[f[0]])FXF[f[0]](fg);(DTL[f[0]]||[]).forEach((q,j)=>grain(fg,q,fi*5+j));const op=makeGate(fg,sp);g.add(fg);
const pl=new T.Group(),mk=(x,y)=>{const q=new T.Group();q.position.set(x,y,0);pl.add(q);box(1,2,1,0x4a9a3c,0,-1,0,q);return q},lg=[mk(-.5,2),mk(.5,2)],ar=[mk(-1.5,3.9),mk(1.5,3.9)];
ar.forEach(q=>q.children[0].material=mat(0xf5cd30));box(2,2,1,0x1e66d6,0,3,0,pl);box(1.2,1.2,1.2,0xf5cd30,0,4.6,0,pl);[-.28,.28].forEach(x=>box(.18,.25,.05,0x111111,x,4.7,-.61,pl));pl.scale.setScalar(.3);g.add(pl);
return()=>{const t=performance.now()/1000,ph=t%6,a=ph<1?0:ph<2?1.4*BE(ph-1):ph<4.2?1.4:ph<5.2?1.4*(1-BE(ph-4.2)):0,u=cl((ph-1.6)/3);op(a);
pl.visible=u>0&&u<1;pl.position.set(0,0,3.2-6.4*u);const w=Math.sin(t*9)*.6;lg[0].rotation.x=w;lg[1].rotation.x=-w;ar[0].rotation.x=-w;ar[1].rotation.x=w}},8,1.1,'<div class="xp">öffnet und schließt automatisch</div>'));
TC.map((tc,i)=>[tc,i]).sort((a,b)=>TRI[a[0][0]]-TRI[b[0][0]]).forEach(a=>{const tc=a[0],i=a[1],ri=TRI[tc[0]];addTile('s2',tc[0],5,(g,o)=>{const t=makeTree(tc[1],i);g.add(t.G);tor(4.3,.07,RC[ri],0,.05,0,g,1).rotation.x=Math.PI/2;pts(g,3+ri*2,RC[ri],3,9,.25,1,1,.13);pts(g,10,tc[1].lv?tc[1].lv[0]:0x2dd16a,3,9,.15,-1,1,.12);const ff=new T.Group();g.add(ff);pts(ff,12,0xeaff6a,3.2,6,.2,0,1,.1);fx.push(t=>ff.visible=o.nt>.5);TX[i](t,tc[1]);
const pc=tc[1].palm?[[1.8,6,0],[2.6,5.5,.5]]:[[.3,7.7,.2],[-1.6,6.3,.4]];bird(t.pg,pc[0],RC[ri],o,0);bird(t.pg,pc[1],RC[ri],o,1);
const gy=-t.cn.position.y;let ft=-99,lsg=-1;const phl=document.getElementById('ph'+i);o.tap=n=>{ft=n;o.tp=n};t.fg.forEach(f=>f.userData.y0=f.position.y);
return tt=>{const nw=performance.now()/1000,k=tt>=5.2?1:0,fd=1-cl((tt-8.6)/.4);t.G.scale.setScalar(Math.max(.001,1.2*kf(tt,GK)*fd));t.cn.scale.setScalar(Math.max(.001,kf(tt,CK)));t.pg.visible=k>=1&&fd>.9;t.cn.rotation.z=k>=1?Math.sin(nw*1.5)*.03:0;const sg=tt<1.5?0:tt<3.2?1:tt<4.8?2:3;if(sg!==lsg){lsg=sg;if(phl)phl.textContent='Phase '+(sg+1)+'/4 · '+SGN[sg]}
const fl=nw-ft;t.fg.forEach((f,j)=>{let y=f.userData.y0,sc=.75*bo(cl((tt-4.8-j*.04)/.4));if(fl>=0&&fl<3.6){if(fl<3)y=Math.max(gy+.4,y-6*fl*fl);sc=fl<2.2?.75:fl<3?.75*(1-(fl-2.2)/.8):.75*bo(cl((fl-3)/.6))}f.position.y=y;f.scale.setScalar(Math.max(.001,sc));f.rotation.z=k>=1?Math.sin(nw*2+j)*.08:0})}},24,4.2,bdg(ri,'Spawn')+'<div class="xp">Trägt: '+FN[tc[1].fr]+'</div><div class="xp" id="ph'+i+'">Phase 1/4 · Setzling</div>',ri,RC[ri])});
[['Eis-Kirsche','ice'],['Zucker-Erdbeere','candy'],['Feuer-Apfel','fire'],['Gold-Kokosnuss','gold'],['Atlantis-Perle','pearl'],['Drachenfrucht','dragon'],['Galaxie-Orange','galaxy'],['Kristall-Birne','crystal'],['Engels-Zitrone','angel'],['Blitz-Banane','bolt'],['Void-Melone','leere']].forEach(a=>addTile('s3',a[0],2.2,g=>{const ri=FRI[a[1]],rc=RC[ri],f=fruit(a[1],1);g.add(f);
cyl(1.5,1.7,.3,0x2a2f3f,0,.15,0,g,16);tor(1.3,.05,rc,0,.32,0,g,1).rotation.x=Math.PI/2;const sw=tor(1,.06,rc,0,.4,0,g,1);sw.rotation.x=Math.PI/2;cut(g,a[1],1.4);
orb(g,2+ri,1.9,1+ri*.2,(o,x,y,z)=>gem(.12,rc,x,y+2.3,z,o));
if(ri>=4){const bm=new T.Mesh(new T.BoxGeometry(.6,8,.6),new T.MeshBasicMaterial({color:rc,transparent:true,opacity:.16,depthWrite:false}));bm.position.y=4;g.add(bm);if(ri==8)fx.push(t=>bm.material.color.setHSL((t*.2)%1,.9,.6))}
const bg=new T.Group(),bs=[];g.add(bg);for(let i=0;i<20;i++){const m=gem(.1,rc,0,0,0,bg);m.userData.d=sp(i,20);bs.push(m)}
return tt=>{const bu=tt>4&&tt<5.2,bx=(tt-4)/1.2;bg.visible=bu;if(bu)bs.forEach(m=>{const d=m.userData.d,r=bx*3.2;m.position.set(d[0]*r,2.3+d[1]*r,d[2]*r);m.scale.setScalar(Math.max(.001,1-bx))});sw.visible=tt<.9;sw.scale.setScalar(.3+cl(tt/.9)*4);f.scale.setScalar(Math.max(.001,3*bo(cl(tt/.7))));f.position.y=2.3+Math.sin(tt*2.5)*.15}},10,2.2,bdg(FRI[a[1]],'Drop')+'<div class="xp">+'+RAR[FRI[a[1]]][3]+' XP für ein PET</div>',FRI[a[1]]));
const PC={};const PF=['ice','candy','fire','gold','pearl','dragon','galaxy','crystal','angel','bolt','leere'];let pxp=0,plv=1,pdisp=0,poff=0,pneed=200;
addTile('s4','Pet-Labor',3,(g,o)=>{o.norot=1;o.grp.rotation.y=.35;const pet=new T.Group();pet.position.set(-1.6,0,0);pet.rotation.y=Math.PI/2;g.add(pet);
box(1.3,.9,1.7,0xffb86b,0,.75,0,pet);const hd=new T.Group();hd.position.set(0,1.45,.95);pet.add(hd);box(1,.9,.9,0xffc98a,0,0,0,hd);[-.35,.35].forEach(x=>box(.25,.35,.2,0xe08a3a,x,.6,-.1,hd));[-.25,.25].forEach(x=>box(.15,.2,.05,0x111111,x,.1,.47,hd));const mo=box(.4,.15,.05,0x8a2a2a,0,-.25,.47,hd);
const tl=new T.Group();tl.position.set(0,1,-.9);pet.add(tl);box(.2,.2,.8,0xe08a3a,0,.2,-.4,tl);[-.4,.4].forEach(x=>[-.6,.6].forEach(z=>box(.3,.5,.3,0xe08a3a,x,.25,z,pet)));
const hold=new T.Group(),hg=new T.Group(),lr=tor(1,.08,0xffd23f,-1.6,1.5,0,g,1);lr.rotation.x=Math.PI/2;lr.visible=false;hg.position.set(-.6,2.3,0);g.add(hold,hg);pts(hg,8,0xff4d8f,.5,1.5,.8,1,1,.16);let lpl=1,lvT=-99,cur=-1,f=null,eaten=0;const xb=document.getElementById('xpb'),xt=document.getElementById('xpt'),xf=document.getElementById('xpf');o.tap=n=>{poff++;o.s=n};
return()=>{const now=performance.now()/1000,c=Math.floor((now-o.s)/5),ph=(now-o.s)%5,k=PF[(c+poff)%PF.length],id=c+poff*1000,xp=RAR[FRI[k]][3];
if(id!==cur){cur=id;if(f)hold.remove(f);CUR=o;f=PC[k]||(PC[k]=fruit(k,0));CUR=null;f.visible=true;hold.add(f);eaten=0;xf.textContent='Frisst: '+FN[k]+' (+'+xp+' XP)'}
const u=cl(ph-1);
if(ph<1){f.scale.setScalar(Math.max(.001,.9*bo(cl(ph/.6))));f.position.set(2.2,2.5+Math.sin(ph*5)*.1,0)}
else if(ph<2){f.scale.setScalar(.9*(1-u*.6));f.position.set(2.2-2.35*BE(u),2.5-1.3*BE(u)+Math.sin(u*Math.PI)*.8,0)}
else{if(!eaten){eaten=1;pxp+=xp;while(pxp>=pneed){pxp-=pneed;plv++;pneed=100+plv*100}}f.visible=ph<2.05}
const ch=ph>2&&ph<3.2;hd.rotation.x=ch?Math.sin((ph-2)*14)*.25:0;mo.scale.y=ch?1+Math.abs(Math.sin((ph-2)*14))*1.5:1;pet.position.y=ph>2&&ph<3?Math.abs(Math.sin((ph-2)*6))*.35:0;tl.rotation.y=Math.sin(now*8)*.5*(ph>2?1:.2);
hg.visible=ph>2&&ph<3.6;if(plv!==lpl){lpl=plv;lvT=now}lr.visible=now-lvT<1;lr.scale.setScalar(.3+(now-lvT)*3);pdisp+=(pxp-pdisp)*.1;xb.style.width=Math.min(100,pdisp/pneed*100)+'%';xt.textContent='Lv '+plv+' · '+Math.floor(pdisp)+'/'+pneed+' XP'+(ph>2&&ph<3.5?'  +'+xp:'')}},11,1.6,'<div class="bar"><i id="xpb"></i></div><div class="xp" id="xpt">Lv 1 · 0/200 XP</div><div class="xp" id="xpf">Tippe: nächste Frucht</div>');
const HK=['ice','candy','fire','gold','pearl','dragon','galaxy','crystal','angel','bolt','leere'],HC={};let hi=0;
addTile('s6','Spieler-Hand',3,(g,o)=>{o.norot=1;o.grp.rotation.y=.3;const P=new T.Group();g.add(P);
[-.5,.5].forEach(x=>box(1,2,1,0x4a9a3c,x,1,0,P));box(2,2,1,0x1e66d6,0,3,0,P);box(1.2,1.2,1.2,0xf5cd30,0,4.6,0,P);[-.28,.28].forEach(x=>box(.18,.25,.05,0x111111,x,4.7,.61,P));box(.6,.1,.05,0x111111,0,4.35,.61,P);
const aL=new T.Group(),aR=new T.Group(),hd=new T.Group();aL.position.set(-1.5,3.9,0);aR.position.set(1.5,3.9,0);P.add(aL,aR);box(1,2,1,0xf5cd30,0,-1,0,aL);box(1,2,1,0xf5cd30,0,-1,0,aR);hd.position.set(0,-2.5,0);aR.add(hd);
const hr=tor(1.6,.07,0xffffff,0,.08,0,g,1);hr.rotation.x=Math.PI/2;let cur=-1,ht=0;const lb=document.getElementById('hfl'),nx=d=>{hi=(hi+d+HK.length)%HK.length};o.tap=()=>nx(1);
document.getElementById('hp').onclick=e=>{e.stopPropagation();nx(-1)};document.getElementById('hn').onclick=e=>{e.stopPropagation();nx(1)};
return()=>{const t=performance.now()/1000,k=HK[hi];if(hi!==cur){cur=hi;hd.children.forEach(c=>c.visible=false);CUR=o;const f=HC[k]||(HC[k]=fruit(k,1));CUR=null;if(f.parent!==hd)hd.add(f);f.visible=true;ht=t;hr.material=mat(RC[FRI[k]],1);lb.textContent=FN[k]+' · '+RAR[FRI[k]][0]+' · +'+RAR[FRI[k]][3]+' XP'}
HC[k].scale.setScalar(Math.max(.001,.9*bo(cl((t-ht)/.6))));P.position.y=Math.sin(t*2)*.08;aR.rotation.x=-1.45+Math.sin(t*2)*.05;aL.rotation.x=Math.sin(t*2)*.12;hd.rotation.y=t}},11,2.4,'<div class="xp" id="hfl"></div><div><button class="chip" id="hp">◀</button> <button class="chip" id="hn">▶</button></div>');
const SKF=Object.keys(FRI),SKT=TC.map(q=>q[0]),cnt=Array(9).fill(0),TCc={},FCc={};let rtot=0;
function roll(kind){let r=Math.random()*100,ti=0;for(;ti<8;ti++){r-=RAR[ti][1];if(r<0)break}const L=kind=='f'?SKF.filter(k=>FRI[k]===ti):SKT.filter(n=>TRI[n]===ti);return{kind,ti,key:L[Math.floor(Math.random()*L.length)]}}
addTile('s7','Ernte-Simulator',3,(g,o)=>{o.norot=1;o.grp.rotation.y=.3;cyl(1.5,1.7,.3,0x2a2f3f,0,.15,0,g,16);const sw=tor(1,.06,0xffffff,0,.4,0,g,1);sw.rotation.x=Math.PI/2;sw.visible=false;
const bm=new T.Mesh(new T.BoxGeometry(.6,8,.6),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.16,depthWrite:false}));bm.position.y=4;bm.visible=false;g.add(bm);
const gm=[],og=new T.Group();g.add(og);for(let i=0;i<11;i++){const a=i/11*6.283,m=gem(.12,0xffffff,Math.cos(a)*1.9,2.3,Math.sin(a)*1.9,og);m.visible=false;gm.push(m)}fx.push(t=>{og.rotation.y=t*1.2;if(res&&res.ti==8)bm.material.color.setHSL((t*.2)%1,.9,.6)});
let res=null,it=null,rt=0;const rs=document.getElementById('hres'),ct=document.getElementById('hcnt');
function show(r){res=r;rt=performance.now()/1000;o.tz=rt;if(it)it.v.visible=false;let c;
if(r.kind=='f'){c=FCc[r.key];if(!c){CUR=o;c={v:fruit(r.key,1),b:3};CUR=null;g.add(c.v);FCc[r.key]=c}}
else{c=TCc[r.key];if(!c){const i=TC.findIndex(q=>q[0]==r.key),t=makeTree(TC[i][1],i);TX[i](t,TC[i][1]);t.G.position.y=.3;g.add(t.G);c={v:t.G,b:.32,fr:TC[i][1].fr};TCc[r.key]=c}}
it=c;c.v.visible=true;const col=RC[r.ti];sw.material=mat(col,1);sw.visible=true;bm.material.color.setHex(col);bm.visible=r.ti>=4;gm.forEach((m,i)=>{m.material=mat(col,1,1);m.visible=i<2+r.ti});rim(o.el.parentNode,r.ti);
rs.innerHTML=bdg(r.ti,r.kind=='f'?'Drop':'Spawn')+' '+(r.kind=='f'?FN[r.key]+' · +'+RAR[r.ti][3]+' XP':r.key+' · Trägt: '+FN[c.fr])}
const hist=[],hh=()=>{document.getElementById('hhist').textContent='Zuletzt: '+hist.slice(0,6).join(' · ')};const go=r=>{hist.unshift(RAR[r.ti][0].slice(0,3));hh();cnt[r.ti]++;rtot++;ct.textContent='Würfe '+rtot+' · '+RAR.map((q,i)=>q[0].slice(0,3)+' '+cnt[i]).join(' · ');show(r)};
document.getElementById('rf').onclick=()=>go(roll('f'));document.getElementById('rt').onclick=()=>go(roll('t'));
document.getElementById('r10').onclick=()=>{let best=null;for(let i=0;i<10;i++){const r=roll(Math.random()<.5?'f':'t');cnt[r.ti]++;rtot++;if(!best||r.ti>best.ti)best=r}hist.unshift('x10:'+RAR[best.ti][0].slice(0,3));hh();ct.textContent='Würfe '+rtot+' · '+RAR.map((q,i)=>q[0].slice(0,3)+' '+cnt[i]).join(' · ');show(best)};
return()=>{if(!it)return;const t=performance.now()/1000,p=bo(cl((t-rt)/.7));it.v.scale.setScalar(Math.max(.001,it.b*p));if(res.kind=='f')it.v.position.y=2.3+Math.sin(t*2.5)*.15;sw.visible=t-rt<.9;sw.scale.setScalar(.3+cl((t-rt)/.9)*4)}},10,2.3,'<div class="xp" id="hres">Drücke einen Knopf!</div><div class="xp" id="hcnt">Würfe 0</div><div class="xp" id="hhist"></div><div><button class="chip" id="rf">🍎 Frucht</button> <button class="chip" id="rt">🌳 Baum</button> <button class="chip" id="r10">×10</button></div>');
document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>document.getElementById(b.dataset.n).scrollIntoView({behavior:'smooth'}));
document.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{LV=+b.dataset.l;document.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('on',x===b))});
document.getElementById('nt').onclick=e=>{ND=1-ND;e.target.classList.toggle('on',!!ND);e.target.textContent=ND?'☀️ Tag':'🌙 Nacht'};
document.getElementById('bp').onclick=e=>{BP=1-BP;e.target.classList.toggle('on',!!BP);Object.values(M).forEach(m=>m.wireframe=!!BP);tiles.forEach(o=>o.sc.background.setHex(BP?0x0a2a5a:o.th[0]))};
function size(){R.setSize(innerWidth,innerHeight)}addEventListener('resize',size);size();
function loop(){const now=performance.now()/1000;
R.setScissorTest(false);R.setClearColor(0,0);R.clear();R.setScissorTest(true);
NDs+=(ND-NDs)*.08;fx.forEach(f=>{if(!f.o||f.o.vis!==false)f(now)});neon.forEach((m,i)=>{m.emissiveIntensity=(.7+.4*Math.sin(now*3+i))*(1+NDs*.6);m.color.setHSL((now*.15+i/3)%1,1,.55);m.emissive.copy(m.color)});
tiles.forEach(o=>{const r=o.el.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight){o.vis=false;return}o.vis=true;
o.upd(BP?5:(now-o.s)%(o.cyc||9));if(!o.norot)o.grp.rotation.y=now*.6;if(o.lc!=null){o.cur+=([1,1.1,1.22][LV-1]-o.cur)*.1;o.ow.scale.setScalar(o.cur);o.la.visible=LV>=2;o.lb.visible=LV>=3}bpStep(o);o.nt+=(ND-o.nt)*.08;o.hl.intensity=.95-.6*o.nt;o.dl.intensity=.7-.55*o.nt;o.pl.intensity=1.1+1.6*o.nt;o.sc.background.setHex(BP?0x0a2a5a:o.th[0]);if(!BP)o.sc.background.multiplyScalar(1-.7*o.nt);o.stars.visible=o.nt>.35;
o.cam.aspect=r.width/r.height;o.cam.updateProjectionMatrix();const kk=cl((now-o.tz)/2.5),sw=Math.sin(kk*Math.PI),el=.35-.12*sw,dd=o.dist*(1-.38*sw),az=sw*.9;o.cam.position.set(Math.sin(az)*dd*Math.cos(el),o.ty+dd*Math.sin(el),Math.cos(az)*dd*Math.cos(el));o.cam.lookAt(0,o.ty,0);
const y=innerHeight-r.bottom;R.setViewport(r.left,y,r.width,r.height);R.setScissor(r.left,y,r.width,r.height);R.render(o.sc,o.cam)});
requestAnimationFrame(loop)}
loop();
