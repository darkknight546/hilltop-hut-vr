'use strict';
// ================= VR: session, controllers, posable hands, movement, real blade combat, wrist panel, menus, building
const XRS={on:false,session:null,grips:[],rays:[],turnArmed:true,visible:true,src:[null,null]};
// SIM drives the same code without a headset (used for testing): poses are in tracking space (metres, floor = 0)
function mkSH(x){return {p:[x,1.02,-.28],q:[0,0,0,1],trig:0,grip:0,ax:0,ay:0,a:0,b:0,sc:0,tt:0,th:0}}
const SIM={on:false,head:{p:[0,1.62,0],q:[0,0,0,1]},hand:[mkSH(-.22),mkSH(.22)]};
const mkH=()=>({p:new V3(0,1,-.3),q:new THREE.Quaternion(),rp:new V3(),rq:new THREE.Quaternion(),ok:false,trig:0,grip:0,ax:0,ay:0,a:0,b:0,sc:0,tt:0,th:0,pt:0,pa:0,pb:0,psc:0});
const IN={hp:new V3(0,1.62,0),hq:new THREE.Quaternion(),hand:[mkH(),mkH()]};
const HEADW=new V3(),HEADQ=new THREE.Quaternion(),HANDW=[new V3(),new V3()],HANDQ=[new THREE.Quaternion(),new THREE.Quaternion()],RAYO=[new V3(),new V3()],RAYD=[new V3(0,0,-1),new V3(0,0,-1)];
for(let i=0;i<2;i++){const g=R.xr.getControllerGrip(i),r=R.xr.getController(i);RIG.add(g,r);XRS.grips.push(g);XRS.rays.push(r);
 g.addEventListener('connected',e=>{g.userData.src=e.data});g.addEventListener('disconnected',()=>{g.userData.src=null})}
const _rq=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.6,0,0));// pointing ray relative to the grip when no target-ray pose exists
function readInput(xf){for(const h of IN.hand){h.pt=h.trig;h.pa=h.a;h.pb=h.b;h.psc=h.sc}
if(XRS.on&&xf){const pose=xf.getViewerPose(R.xr.getReferenceSpace());if(pose){const t=pose.transform;IN.hp.set(t.position.x,t.position.y,t.position.z);IN.hq.set(t.orientation.x,t.orientation.y,t.orientation.z,t.orientation.w)}
 for(const h of IN.hand)h.ok=false;
 for(let j=0;j<XRS.grips.length;j++){const g=XRS.grips[j],r=XRS.rays[j],s=g.userData.src;if(!s||!s.gripSpace)continue;const i=s.handedness==='left'?0:1,h=IN.hand[i];XRS.src[i]=s;
  if(g.visible){h.p.copy(g.position);h.q.copy(g.quaternion);h.ok=true}
  if(r.visible){h.rp.copy(r.position);h.rq.copy(r.quaternion)}else{h.rp.copy(h.p);h.rq.copy(h.q).multiply(_rq)}
  const gp=s.gamepad;if(gp){const B=gp.buttons,A=gp.axes,pr=k=>B[k]&&B[k].pressed?1:0,tc=k=>B[k]&&(B[k].touched||B[k].pressed)?1:0;
   h.trig=B[0]?B[0].value:0;h.grip=B[1]?B[1].value:0;h.ax=A.length>2?A[2]:0;h.ay=A.length>3?A[3]:0;h.a=pr(4);h.b=pr(5);h.sc=pr(3);h.tt=tc(0);h.th=Math.max(tc(3),tc(4),tc(5),tc(6))}}}
else if(SIM.on){IN.hp.fromArray(SIM.head.p);IN.hq.fromArray(SIM.head.q);for(let i=0;i<2;i++){const s=SIM.hand[i],h=IN.hand[i];h.p.fromArray(s.p);h.q.fromArray(s.q);h.ok=true;
 h.rp.copy(h.p);h.rq.copy(h.q).multiply(_rq);h.trig=s.trig;h.grip=s.grip;h.ax=s.ax;h.ay=s.ay;h.a=s.a;h.b=s.b;h.sc=s.sc||0;h.tt=s.tt||0;h.th=s.th||0}}
worldPoses()}
function worldPoses(){RIG.updateMatrixWorld();HEADW.copy(IN.hp).applyMatrix4(RIG.matrixWorld);HEADQ.copy(RIG.quaternion).multiply(IN.hq);
for(let i=0;i<2;i++){const h=IN.hand[i];HANDW[i].copy(h.p).applyMatrix4(RIG.matrixWorld);HANDQ[i].copy(RIG.quaternion).multiply(h.q);
 RAYO[i].copy(h.rp).applyMatrix4(RIG.matrixWorld);RAYD[i].set(0,0,-1).applyQuaternion(RIG.quaternion).applyQuaternion(h.rq)}}
function buzz(i,v,ms){try{const s=XRS.src[i],h=s&&s.gamepad&&s.gamepad.hapticActuators&&s.gamepad.hapticActuators[0];if(h&&h.pulse)h.pulse(Math.min(1,v),ms)}catch(e){}}
const vsnd={draw:()=>{nz(1700,3600,4,.13,.32,'bandpass');nz(5200,2200,2,.04,.15,'highpass')},sheath:()=>nz(3000,1100,3,.08,.22,'bandpass'),
 click:()=>{tn(150,90,.14,.07,'square');nz(3800,2600,2,.03,.04)},place:()=>{tn(110,60,.3,.15);nz(500,150,1,.3,.12,'lowpass')},
 beep:p=>{tn(760,760,.07,.12,'square',p);tn(760,760,.07,.12,'square',p,.22)}};

// ================= floating panels (canvas textures)
function panel(w,h,pw,ph){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;
const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,fog:false,depthWrite:false}));m.renderOrder=20;m.frustumCulled=false;return {cv,cx:cv.getContext('2d'),tx,m,w,h,pw,ph}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const FNT='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
// chunky pixel lettering (drawn small, blown up without smoothing) for the retro horror titles
const TCV=document.createElement('canvas');TCV.width=320;TCV.height=60;
function pixText(x,text,cx,cy,sc,col,px){const t=TCV.getContext('2d');t.clearRect(0,0,320,60);let fs=px||40;const ff=()=>{t.font='bold '+fs+'px Georgia,"Times New Roman",serif'};ff();while(t.measureText(text).width>300&&fs>12){fs-=2;ff()}t.textAlign='center';t.textBaseline='middle';
 t.fillStyle='#000';t.fillText(text,162,32);t.fillStyle=col;t.fillText(text,160,30);x.imageSmoothingEnabled=false;x.drawImage(TCV,cx-160*sc,cy-30*sc,320*sc,60*sc);x.imageSmoothingEnabled=true}
// ---- wrist panel on the back of the left wrist (like a watch): health, sanity, money, power, time, sensor warnings, shop
const WR=panel(512,400,.112,.0875);HANDL.add(WR.m);WR.m.visible=false;// placement only: a sharp copy draws in the UI pass
const WRP=new THREE.Mesh(WR.m.geometry,WR.m.material);WRP.matrixAutoUpdate=false;WRP.renderOrder=20;WRP.frustumCulled=false;SUI.add(WRP);
{const wr=new V3(-.031,.0645,.0723),F=new V3(-.139,.4185,.8975).normalize(),n=new V3(-1,0,0);n.addScaledVector(F,-n.dot(F)).normalize();
const rt=F.clone().negate();rt.addScaledVector(n,-rt.dot(n)).normalize();const up=new V3().crossVectors(n,rt);
WR.m.position.copy(wr).addScaledVector(F,.012).addScaledVector(n,.042);WR.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,n))}
const WBT=[{x:20,y:286,w:472,h:96,l:'Bandage · heal',c:15,i:3}];let wKey='',wHot=-1,wFlash=0,wFI=-1;
const ALARM={on:false,ang:0};
function drawWrist(){const tm=isN?'Night '+night+' · dawn '+Math.max(0,Math.ceil(DAY+NIGHT-c))+'s':(started?'Day · dusk '+Math.max(0,Math.ceil(DAY-c))+'s':'Ready'),
fl=ALARM.on?((tcur*3)%1<.6?1:2):0,ki=KN.st==='knock'?KN.tries:-1,k=[tm,Math.round(INS),Math.round(P.hp),money,hold,wHot,wFlash>0?wFI:-1,fl,fl?Math.round(ALARM.ang/.39):0,GEN.on,ki].join('|');if(k===wKey)return;wKey=k;const x=WR.cx;x.clearRect(0,0,512,400);
rr(x,4,4,504,392,26);x.fillStyle='rgba(14,11,9,.88)';x.fill();x.lineWidth=3;x.strokeStyle=fl?'rgba(255,60,40,.8)':'rgba(200,170,140,.3)';x.stroke();
x.fillStyle='#e8dccc';x.font='600 32px '+FNT;x.textBaseline='middle';
if(fl){// sensor warning: flashing red triangle + which way the sensor is
 rr(x,10,10,492,68,20);x.fillStyle=fl===1?'rgba(170,16,10,.95)':'rgba(70,8,6,.95)';x.fill();
 x.beginPath();x.moveTo(52,20);x.lineTo(84,70);x.lineTo(20,70);x.closePath();x.fillStyle=fl===1?'#ffd23a':'#a07020';x.fill();x.fillStyle='#200';x.font='900 34px '+FNT;x.textAlign='center';x.fillText('!',52,52);
 x.textAlign='left';x.fillStyle='#fff';x.font='800 32px '+FNT;x.fillText('MOTION',100,44);
 x.save();x.translate(440,44);x.rotate(ALARM.ang);x.beginPath();x.moveTo(0,-26);x.lineTo(18,10);x.lineTo(5,6);x.lineTo(5,24);x.lineTo(-5,24);x.lineTo(-5,6);x.lineTo(-18,10);x.closePath();x.fillStyle='#fff';x.fill();x.restore()}
else{x.fillText((isN?'🌙 ':'☀ ')+tm,24,44);x.textAlign='right';x.fillStyle='#9fd07a';x.fillText('$'+money,490,44);x.textAlign='left'}
const bar=(y,l,v,col)=>{x.font='500 25px '+FNT;x.fillStyle='#ccc';x.fillText(l,24,y);rr(x,150,y-13,336,26,13);x.fillStyle='rgba(255,255,255,.1)';x.fill();if(v>0){rr(x,150,y-13,336*Math.min(1,v/100),26,13);x.fillStyle=col;x.fill()}};
bar(100,'Health',P.hp,'#c83a3a');bar(142,'Sanity',INS,INS>75?'#c03ad8':'#7a3aa8');
x.font='600 24px '+FNT;x.fillStyle=GEN.on?'#b8d890':'#ff6a4a';x.fillText(GEN.on?'⚡ Power on':'⚡ POWER OUT · fix the generator',24,186);
x.fillStyle=ki>=0?'#ffb070':'rgba(255,255,255,.5)';x.font='500 23px '+FNT;x.fillText(ki>=0?'Knocking… stab the right door or window · tries: '+ki:(hold>=0?'⚔ Rusty kitchen knife':'Knife put away · A / X to draw it'),24,226);
x.fillStyle='rgba(255,255,255,.45)';x.font='400 20px '+FNT;x.fillText('Shop: tap with your blade tip or finger',24,262);
WBT.forEach((b,j)=>{const ok=money>=b.c;rr(x,b.x,b.y,b.w,b.h,16);x.fillStyle=wFlash>0&&wFI===j?'#c89050':j===wHot?(ok?'rgba(200,120,60,.55)':'rgba(255,255,255,.18)'):ok?'rgba(180,90,50,.3)':'rgba(255,255,255,.08)';x.fill();
x.textAlign='center';x.fillStyle=ok?'#fff':'rgba(255,255,255,.45)';x.font='600 30px '+FNT;x.fillText(b.l+'  $'+b.c,b.x+b.w/2,b.y+b.h/2+2);x.textAlign='left'});
WR.tx.needsUpdate=true}
// ---- message banner that floats in front of you
const MSG=panel(1024,200,1.3,.254);SUI.add(MSG.m);MSG.m.material.depthTest=false;let msgT=0;const _mv=new V3();
function splitMsg(t){let b=-1,bd=1e9,sp=3;for(let i=t.indexOf(' · ');i>=0;i=t.indexOf(' · ',i+1)){const d=Math.abs(i-t.length/2);if(d<bd){bd=d;b=i}}
 if(b<0){sp=1;for(let i=t.indexOf(' ');i>=0;i=t.indexOf(' ',i+1)){const d=Math.abs(i-t.length/2);if(d<bd){bd=d;b=i}}}return b<0?[t]:[t.slice(0,b),t.slice(b+sp)]}
function showMsg(t){const x=MSG.cx;x.clearRect(0,0,1024,200);let fs=58,L=[t];x.font='700 58px '+FNT;if(x.measureText(t).width>900){L=splitMsg(t);fs=50}
 x.font='700 '+fs+'px '+FNT;let mw=Math.max(...L.map(s=>x.measureText(s).width));if(mw>920){fs=Math.floor(fs*920/mw);x.font='700 '+fs+'px '+FNT;mw=Math.max(...L.map(s=>x.measureText(s).width))}
 const w=Math.min(1010,mw+80),h=L.length>1?176:120;rr(x,512-w/2,100-h/2,w,h,40);x.fillStyle='rgba(10,8,6,.62)';x.fill();
 x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';L.forEach((s,i)=>x.fillText(s,512,L.length>1?102+(i-.5)*fs*1.2:102));MSG.tx.needsUpdate=true;msgT=3.6;placeFront(MSG.m,1.7,-.12,true)}
function placeFront(m,dist,dy,snap){_mv.set(0,0,-1).applyQuaternion(HEADQ);_mv.y=0;if(_mv.lengthSq()<1e-6)_mv.set(0,0,-1);_mv.normalize();const tx=HEADW.x+_mv.x*dist,tz=HEADW.z+_mv.z*dist,ty=HEADW.y+dy;
if(snap)m.position.set(tx,ty,tz);else{m.position.x+=(tx-m.position.x)*.04;m.position.y+=(ty-m.position.y)*.04;m.position.z+=(tz-m.position.z)*.04}m.lookAt(HEADW.x,m.position.y,HEADW.z)}
// red flash around your head when hurt
const DMG=new THREE.Mesh(new THREE.SphereGeometry(.3,16,10),new THREE.MeshBasicMaterial({color:0x8a0000,side:THREE.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));DMG.renderOrder=30;DMG.frustumCulled=false;C.add(DMG);

// ================= menus you point at and click with the trigger (main menu, build menu, game over)
const MENU=panel(1024,800,1.25,.977);SUI.add(MENU.m);MENU.m.material.depthTest=false;MENU.m.visible=false;
let menu=null,mKey='',mScroll=0;
const BITEMS=[{id:'sensor',n:'Warning sensor light',cost:10,d:['Flashes a dim red light and warns your','left wrist when a creature comes near.']}];
const LIST={x:70,y:250,w:884,h:390,ih:150};
function openMenu(kind){menu={kind,btn:[],hov:-1,press:[null,null]};mKey='';mScroll=0;MENU.m.visible=true;msgT=0;MSG.m.visible=false;
 if(kind==='main')menu.btn=[{x:322,y:470,w:380,h:130,l:'PLAY',f:startGame}];
 if(kind==='over')menu.btn=[{x:302,y:520,w:420,h:120,l:'PLAY AGAIN',f:()=>{closeMenu();resetGame();equip(-1)}}];
 if(kind==='build')menu.btn=[{x:900,y:180,w:70,h:56,l:'▲',f:()=>scrollList(-LIST.ih)},{x:900,y:648,w:70,h:56,l:'▼',f:()=>scrollList(LIST.ih)}].concat(BITEMS.map((it,k)=>({list:k,l:it.n,f:()=>pickItem(it)})));
 const far=kind==='build'?1.05:2;placeFront(MENU.m,far,kind==='build'?-.2:-.02,true);if(kind==='build')MENU.m.position.y=Math.max(MENU.m.position.y,H(MENU.m.position.x,MENU.m.position.z)+.35);drawMenu()}
function closeMenu(){menu=null;MENU.m.visible=false}
function scrollList(d){mScroll=cl(mScroll+d,0,Math.max(0,BITEMS.length*LIST.ih-LIST.h))}
function btnRect(b){return b.list==null?b:{x:LIST.x,y:LIST.y+b.list*LIST.ih-mScroll,w:LIST.w-16,h:LIST.ih-14}}
function drawMenu(){if(!menu)return;const k=[menu.kind,menu.hov,Math.round(mScroll),money,bodies,night].join('|');if(k===mKey)return;mKey=k;const x=MENU.cx;x.clearRect(0,0,1024,800);
 rr(x,8,8,1008,784,24);x.fillStyle='rgba(7,5,4,.92)';x.fill();x.lineWidth=5;x.strokeStyle='rgba(140,18,12,.7)';x.stroke();
 x.textAlign='center';x.textBaseline='middle';
 if(menu.kind==='main'){pixText(x,'CABIN FEVER',512,240,3,'#b3140d',44);x.fillStyle='rgba(220,200,180,.5)';x.font='400 28px '+FNT;x.fillText('Point at PLAY and pull the trigger',512,650);
  x.fillStyle='rgba(200,180,165,.42)';x.font='400 21px '+FNT;x.fillText('Inspired by the PS1-style horror games of Puppet Combo.',512,712);x.fillText('A fan tribute · not made by or affiliated with Puppet Combo.',512,742)}
 if(menu.kind==='over'){pixText(x,overWhy||'YOU DIED',512,160,2.7,'#b3140d',40);x.fillStyle='rgba(235,220,200,.85)';x.font='400 38px '+FNT;
  x.fillText('You survived '+Math.max(0,night-(isN?1:0))+' full night(s)',512,330);x.fillText('and dumped '+bodies+' bodies.',512,390)}
 if(menu.kind==='build'){pixText(x,'BUILD',300,120,2.2,'#c9b8a0',40);x.fillStyle='#f0c060';x.font='600 40px '+FNT;x.textAlign='right';x.fillText('$'+money,960,120);x.textAlign='center';
  x.save();x.beginPath();x.rect(LIST.x-4,LIST.y-4,LIST.w+8,LIST.h+8);x.clip();
  BITEMS.forEach((it,j)=>{const b=btnRect(menu.btn[2+j]),hv=menu.hov===2+j,ok=money>=it.cost;rr(x,b.x,b.y,b.w,b.h,18);x.fillStyle=hv?'rgba(150,30,20,.55)':'rgba(255,255,255,.07)';x.fill();
   x.strokeStyle=hv?'rgba(255,120,90,.8)':'rgba(255,255,255,.15)';x.lineWidth=3;x.stroke();
   x.save();x.translate(b.x+70,b.y+b.h/2);x.fillStyle='#4a3a2a';x.fillRect(-6,-10,12,52);x.fillStyle='#6a5a50';x.fillRect(-22,-30,44,24);x.fillStyle=(tcur*2)%1<.5?'#e02010':'#5a0a06';x.beginPath();x.arc(0,-30,14,Math.PI,0);x.fill();x.restore();
   x.textAlign='left';x.fillStyle=ok?'#fff':'rgba(255,255,255,.5)';x.font='700 38px '+FNT;x.fillText(it.n,b.x+140,b.y+42);x.fillStyle=ok?'#f0c060':'#a07050';x.textAlign='right';x.fillText('$'+it.cost,b.x+b.w-24,b.y+42);
   x.textAlign='left';x.fillStyle='rgba(255,255,255,.62)';x.font='400 27px '+FNT;it.d.forEach((l,i)=>x.fillText(l,b.x+140,b.y+88+i*32))});
  x.restore();x.textAlign='center';x.fillStyle='rgba(220,200,180,.55)';x.font='400 27px '+FNT;x.fillText('Trigger: choose · hold trigger and drag: scroll · B: close',470,748)}
 menu.btn.forEach((b,j)=>{if(b.list!=null)return;const hv=menu.hov===j;rr(x,b.x,b.y,b.w,b.h,b.h>100?26:14);x.fillStyle=hv?'rgba(175,28,18,.9)':'rgba(90,14,10,.75)';x.fill();x.lineWidth=4;x.strokeStyle=hv?'#ffb090':'rgba(255,160,130,.4)';x.stroke();
  if(b.h>100)pixText(x,b.l,b.x+b.w/2,b.y+b.h/2+2,b.l.length>5?1.6:2,hv?'#fff':'#e8d0c0',34);else{x.fillStyle='#fff';x.font='700 34px '+FNT;x.fillText(b.l,b.x+b.w/2,b.y+b.h/2+2)}});
 MENU.tx.needsUpdate=true}
// pointer rays (sharp, drawn in the UI pass)
const RAYM=new THREE.MeshBasicMaterial({color:0xffd0b0,transparent:true,opacity:.55,toneMapped:false,fog:false,depthWrite:false}),DOTM=new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false,fog:false,depthTest:false});
const RAYS=[0,1].map(()=>{const g=new THREE.CylinderGeometry(.0018,.0018,1,5,1,true);g.translate(0,.5,0);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,RAYM),d=new THREE.Mesh(new THREE.SphereGeometry(.008,8,6),DOTM);m.frustumCulled=d.frustumCulled=false;m.renderOrder=d.renderOrder=25;SUI.add(m,d);m.visible=d.visible=false;return {m,d}});
const _rl=new V3(),_rd=new V3(),_mi=new THREE.Matrix4();
// where does hand i's ray hit the open menu? -> canvas pixel coordinates, or null
function menuHit(i){const M=MENU.m;M.updateMatrixWorld();_mi.copy(M.matrixWorld).invert();_rl.copy(RAYO[i]).applyMatrix4(_mi);_rd.copy(RAYD[i]).transformDirection(_mi);
 if(_rd.z>-1e-4)return null;const t=-_rl.z/_rd.z;if(t<0||t>6)return null;const lx=_rl.x+_rd.x*t,ly=_rl.y+_rd.y*t;if(Math.abs(lx)>MENU.pw/2||Math.abs(ly)>MENU.ph/2)return null;
 return {t,px:(lx/MENU.pw+.5)*MENU.w,py:(.5-ly/MENU.ph)*MENU.h}}
function btnAt(px,py){if(!menu)return -1;for(let j=0;j<menu.btn.length;j++){const b=btnRect(menu.btn[j]);if(menu.btn[j].list!=null&&(py<LIST.y||py>LIST.y+LIST.h))continue;if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h)return j}return -1}
function showRay(i,t,hitDot){const R_=RAYS[i];R_.m.visible=true;R_.m.position.copy(RAYO[i]);R_.m.quaternion.setFromUnitVectors(_rd.set(0,0,-1),RAYD[i]);R_.m.scale.set(1,1,t);
 R_.d.visible=hitDot;if(hitDot)R_.d.position.copy(RAYO[i]).addScaledVector(RAYD[i],t)}
function menuStep(){RAYS[0].m.visible=RAYS[0].d.visible=RAYS[1].m.visible=RAYS[1].d.visible=false;if(!menu)return;
 if(menu.kind!=='build')placeFront(MENU.m,2,-.02,false);
 let hov=-1;for(const i of[1,0]){const h=IN.hand[i];if(!h.ok)continue;const ht=menuHit(i);showRay(i,ht?ht.t:2.5,!!ht);
  const pressed=h.trig>.75&&h.pt<=.75,held=h.trig>.4,pr=menu.press[i];
  if(ht){const b=btnAt(ht.px,ht.py);if(hov<0)hov=b;
   if(pressed){menu.press[i]={b,py:ht.py,lastY:ht.py,drag:0,inList:menu.kind==='build'&&ht.py>LIST.y&&ht.py<LIST.y+LIST.h};buzz(i,.2,15)}
   else if(pr&&held){if(pr.inList){const d=pr.lastY-ht.py;pr.drag+=Math.abs(d);scrollList(d)}pr.lastY=ht.py}}
  if(pr&&!held){menu.press[i]=null;if(ht&&pr.drag<14){const b=btnAt(ht.px,ht.py);if(b>=0&&b===pr.b){const B_=menu.btn[b];vsnd.click();buzz(i,.4,30);B_.f();if(!menu)return}}}}
 menu.hov=hov;drawMenu()}

// ================= building: B opens the build menu; pick something, a silhouette follows your pointer, double-pull the trigger to place it
const PLC={on:false,it:null,hand:1,last:-9,ok:false,p:new V3(),n:new V3()};
const mLensOff=MS({color:lc(0x3a0806),roughness:.35,metalness:.1}),mLensOn=MS({color:lc(0x6a0a06),roughness:.35,emissive:lc(0xff1e0c),emissiveIntensity:1.3});
function sensorGeo(){const post=[],metal=[],lens=[];
 post.push(xf(boxG(.05,.62,.05,1),0,.25,0));post.push(xf(boxG(.11,.025,.06,1),0,.47,0));
 metal.push(xf(boxG(.1,.075,.075,1),0,.53,0));metal.push(xf(new THREE.CylinderGeometry(.004,.004,.16,4).toNonIndexed(),.036,.64,-.02));for(const a of[0,1.57,3.14,4.71])metal.push(xf(boxG(.006,.05,.006,1),Math.cos(a)*.03,.595,Math.sin(a)*.03));
 metal.push(xf(boxG(.07,.006,.07,1),0,.622,0));
 lens.push(xf(new THREE.SphereGeometry(.028,6,4,0,6.283,0,Math.PI/2).toNonIndexed(),0,.568,0));lens.push(xf(new THREE.CylinderGeometry(.012,.012,.01,6).toNonIndexed(),0,.53,.04,Math.PI/2,0,0));
 return [mergeG(post),mergeG(metal),mergeG(lens)]}
const SGEO=sensorGeo(),SEN=[];
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,60,30,1)');g.addColorStop(.35,'rgba(200,20,10,.5)');g.addColorStop(1,'rgba(120,0,0,0)');x.fillStyle=g;x.fillRect(0,0,32,32);const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;return t})();
const mGlow=new THREE.SpriteMaterial({map:glowTex,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true,fog:false,toneMapped:false});
function mkSensor(){const g=new THREE.Group(),a=new THREE.Mesh(SGEO[0],mWoodD),b=new THREE.Mesh(SGEO[1],mRust),l=new THREE.Mesh(SGEO[2],mLensOff),sp=new THREE.Sprite(mGlow);
 sp.scale.setScalar(.5);sp.position.y=.575;sp.visible=false;a.castShadow=b.castShadow=true;a.receiveShadow=b.receiveShadow=true;g.add(a,b,l,sp);return {g,l,sp}}
// one shared dim red light for the sensor that's going off nearest to you
const SLIGHT=new THREE.PointLight(0xff2010,0,7,2);SLIGHT.position.set(0,-50,0);S.add(SLIGHT);
// silhouette shown while placing + the detection range on the ground
const mGhost=new THREE.MeshBasicMaterial({color:0x60ff70,transparent:true,opacity:.42,depthWrite:false,fog:false,toneMapped:false});
const GHOST=new THREE.Group();for(const g of SGEO)GHOST.add(new THREE.Mesh(g,mGhost));
const SRANGE=6,RINGM=new THREE.Mesh(new THREE.RingGeometry(SRANGE-.06,SRANGE,48),new THREE.MeshBasicMaterial({color:0x60ff70,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));
RINGM.rotation.x=-Math.PI/2;RINGM.position.y=.04;GHOST.add(RINGM);GHOST.visible=false;S.add(GHOST);
function pickItem(it){if(money<it.cost){showMsg('Need $'+it.cost);return}closeMenu();PLC.on=true;PLC.it=it;PLC.last=-9;showMsg('Aim, then pull the trigger twice to place')}
function buildToggle(){if(menu&&menu.kind==='build'){closeMenu();return}if(PLC.on){PLC.on=false;GHOST.visible=false;showMsg('Building closed');return}if(menu)return;openMenu('build')}
// sphere-trace the pointer ray into the world (terrain, cabin, rocks, trees...)
function worldRay(o,d,maxD,out){let t=0;for(let k=0;k<200&&t<maxD;k++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,s=sdW(x,y,z);if(s<.004){out.set(x,y,z);return t}t+=Math.max(s*.9,.008)}return -1}
const _pn=new V3();
function placeStep(){GHOST.visible=false;if(!PLC.on)return;let i=PLC.hand;if(!IN.hand[i].ok)i=1-i;const h=IN.hand[i];if(!h.ok)return;
 for(const j of[0,1])if(j!==i&&IN.hand[j].trig>.75&&IN.hand[j].pt<=.75){PLC.hand=j;return}
 const t=worldRay(RAYO[i],RAYD[i],10,PLC.p);showRay(i,t>0?t:3,t>0);if(t<0)return;
 nW(PLC.p,_pn);let ok=_pn.y>.7&&Math.hypot(PLC.p.x-HEADW.x,PLC.p.z-HEADW.z)<9;for(const s of SEN)if(Math.hypot(s.x-PLC.p.x,s.z-PLC.p.z)<.5)ok=false;
 PLC.ok=ok;mGhost.color.setHex(ok?0x60ff70:0xff4030);RINGM.material.color.setHex(ok?0x60ff70:0xff4030);GHOST.visible=true;GHOST.position.copy(PLC.p);GHOST.rotation.y=Math.atan2(HEADW.x-PLC.p.x,HEADW.z-PLC.p.z);
 if(h.trig>.75&&h.pt<=.75){if(tcur-PLC.last<.45){PLC.last=-9;placeIt()}else{PLC.last=tcur;buzz(i,.25,15)}}}
function placeIt(){const it=PLC.it;if(!PLC.ok){showMsg("Can't place it there");return}if(money<it.cost){showMsg('Need $'+it.cost);PLC.on=false;return}
 money-=it.cost;addSensor(PLC.p.x,PLC.p.y,PLC.p.z,GHOST.rotation.y);vsnd.place();buzz(PLC.hand,.6,50);showMsg(money>=it.cost?'Sensor placed · B when you are done':'Sensor placed')}
function addSensor(x,y,z,ry){const o=mkSensor();o.g.position.set(x,y-.02,z);o.g.rotation.y=ry;S.add(o.g);
 const f=(px,py,pz)=>sdBox(px-x,py-(y+.3),pz-z,.04,.32,.04);phAdd(f,x-.1,z-.1,x+.1,z+.1);SEN.push({x,y,z,o,f,alarm:0,ae:null,inside:new Set()})}
function clearSensors(){for(const s of SEN){S.remove(s.o.g);for(const a of PH.grid.values()){const k=a.indexOf(s.f);if(k>=0)a.splice(k,1)}}SEN.length=0;ALARM.on=false;SLIGHT.intensity=0}
// a creature walking into range sets a sensor off for 3 seconds (or until that creature is dead)
const _sv=new V3();
function sensors(dt){let best=null,bd=1e9;ALARM.on=false;
 for(const s of SEN){const HO=hostiles();for(const e of s.inside)if(!HO.includes(e))s.inside.delete(e);
  if(running&&!over)for(const e of hostiles()){const inR=(e.x-s.x)**2+(e.z-s.z)**2<SRANGE*SRANGE;if(inR&&!s.inside.has(e)){s.inside.add(e);s.alarm=3;s.ae=e;vsnd.beep({x:s.x,z:s.z,y:s.y+.6});buzz(0,.55,70)}else if(!inR)s.inside.delete(e)}
  if(s.alarm>0){s.alarm-=dt;if(s.ae&&!HO.includes(s.ae))s.alarm=0}if(s.alarm<=0){s.alarm=0;s.ae=null}
  const on=s.alarm>0&&(tcur*2.5)%1<.55;s.o.l.material=on?mLensOn:mLensOff;s.o.sp.visible=on;
  if(s.alarm>0){ALARM.on=true;const d=Math.hypot(s.x-HEADW.x,s.z-HEADW.z);if(d<bd){bd=d;best=s}}}
 if(best){SLIGHT.position.set(best.x,best.y+.6,best.z);SLIGHT.intensity=(tcur*2.5)%1<.55?1.1:0;
  _sv.set(0,0,-1).applyQuaternion(HEADQ);const fa=Math.atan2(_sv.x,-_sv.z),ba=Math.atan2(best.x-HEADW.x,-(best.z-HEADW.z));ALARM.ang=Math.atan2(Math.sin(ba-fa),Math.cos(ba-fa))}else SLIGHT.intensity=0}

// ================= per-frame player update (movement, hands, turning, equip, menus, building)
let curNi=0;const HGT={h:.6,armed:true};try{const v=+localStorage.hh_h2;if(v>=.35&&v<=1.3)HGT.h=v}catch(e){}
const setChest=()=>{GT.CHEST=Math.min(.42,HGT.h*.5)};setChest();
const GPREV=[0,0],_dh=new V3();
function gripAct(i){const hp=HG[i].position;DOOR.updateMatrixWorld(true);
 for(const z of[.08,-.07]){_dh.set(1,1,z).applyMatrix4(DOOR.matrixWorld);if(_dh.distanceTo(hp)<.24){doorTarget=doorTarget>.8?0:1.6;doorFast=0;snd.creak({x:_dh.x,z:_dh.z,y:_dh.y});buzz(i,.4,40);return}}
 if(hp.distanceTo(GEN.hl)<.24){genPull(i);buzz(i,.3,30);return}
 grabBody(i)}
function startGame(){closeMenu();GT.floorOff=cl(IN.hp.y-HGT.h,0,1.6);RIG.position.set(0,H(0,9.6)-GT.floorOff,9.6);GT.init=false;GT.vel.set(0,0,0);worldPoses();
 c=10;started=true;running=true;equip(-1);showMsg('Day 1 · press A or X to draw your knife');snd.buy()}
function showOver(){PLC.on=false;GHOST.visible=false;openMenu('over')}
function playerStep(dt){if(!XRS.on){C.position.copy(IN.hp);C.quaternion.copy(IN.hq)}
// snap turn on the right stick
const ax=IN.hand[1].ax;if(Math.abs(ax)>.72&&XRS.turnArmed){XRS.turnArmed=false;rigTurn(ax>0?-Math.PI/6:Math.PI/6,HEADW.clone());worldPoses()}else if(Math.abs(ax)<.3)XRS.turnArmed=true;
// left stick up/down: raise or lower yourself (5 cm steps); left stick click: pixel size
const ay=IN.hand[0].ay;if(Math.abs(ay)>.72&&HGT.armed&&started){HGT.armed=false;const d=ay>0?.05:-.05;const nh=cl(HGT.h-d,.35,1.3),dd=HGT.h-nh;HGT.h=nh;setChest();GT.floorOff=cl(GT.floorOff+dd,0,1.6);RIG.position.y-=dd;worldPoses();try{localStorage.hh_h2=HGT.h}catch(e){}showMsg(d>0?'Lower':'Higher')}else if(Math.abs(ay)<.3)HGT.armed=true;
if(IN.hand[0].sc&&!IN.hand[0].psc){setPx(pxi+1);showMsg('Pixels: '+PXM[pxi].n)}
// A (right) / X (left): draw or put away your weapon
if(started&&!over)for(const i of[0,1]){const h=IN.hand[i];if(h.a&&!h.pa){if(hold===i){equip(-1);vsnd.sheath()}else{equip(i);setW();vsnd.draw()}bInit=false;buzz(i,.4,40)}}
// B: build menu
if(started&&!over&&IN.hand[1].b&&!IN.hand[1].pb)buildToggle();
const was0=GT.col[0],was1=GT.col[1];
gtStep(dt,HEADW,HANDW);worldPoses();
// visible hands sit where the hands stopped against surfaces; fingers follow grip / trigger / thumb
for(let i=0;i<2;i++){const h=IN.hand[i],g=HG[i];g.position.copy(GT.last[i]);g.quaternion.copy(HANDQ[i]);g.visible=h.ok||SIM.on;
 const hd=hold===i?1:0;poseHand(i,{mid:.16+.84*h.grip,idx:h.tt?.18+.82*h.trig:-.8,th:h.th?1:0,fist:hd},dt)}
// grip: door handles (inside and out), the generator's pull-cord, bodies
for(let i=0;i<2;i++){const h=IN.hand[i];if(started&&!over&&h.ok&&h.grip>.6&&GPREV[i]<=.6)gripAct(i);GPREV[i]=h.grip}
for(let i=0;i<2;i++){const now=GT.col[i],was=i?was1:was0;if(now&&!was){const v=Math.min(1,GT.avg.length()/4);buzz(i,.15+.5*v,25);if(running&&rnd()<.8)(insF>.5?snd.wood:snd.hand)(v)}}
P.x=HEADW.x;P.z=HEADW.z;
menuStep();placeStep();sensors(dt);
if(msgT>0){msgT-=dt;MSG.m.visible=true;MSG.m.material.opacity=Math.min(1,msgT/.6);placeFront(MSG.m,1.7,-.12,false)}else MSG.m.visible=false;
DMG.material.opacity=Math.min(.55,dmgFx*.5+(P.hp<30&&running?.12+.08*Math.sin(tcur*6):0));DMG.visible=DMG.material.opacity>.01}
function syncUI(){HANDL.updateMatrixWorld(true);WRP.matrix.copy(WR.m.matrixWorld);WRP.matrixWorldNeedsUpdate=true;WRP.visible=HANDL.visible&&started&&!menu}

// ================= real blade combat: the blade of whichever hand holds it sweeps through creatures' bodies
const BL=[{z0:.03,L:.2},{z0:.045,L:.5},{z0:.045,L:.8},{z0:.045,L:.86}];
const _pv=new V3(),_bb=new V3(),_bt=new V3(),_lb=new V3(),_lt=new V3(),_tv=new V3(),_m0=new V3(),_m1=new V3(),_wa=new V3(),_wb=new V3(),_ft=new V3(),_wn=new V3();let bInit=false;
const HR_={ghoul:[.12,.1,.055],pale:[.12,.1,.05]};
function bladeW(a,b){const z=BL[wi],G=HG[hold];a.set(0,0,-z.z0).applyQuaternion(G.quaternion).add(G.position);b.set(0,0,-(z.z0+z.L)).applyQuaternion(G.quaternion).add(G.position)}
// squared distance between segments p1q1 and p2q2
function segD2(p1,q1,p2,q2){const d1x=q1.x-p1.x,d1y=q1.y-p1.y,d1z=q1.z-p1.z,d2x=q2.x-p2.x,d2y=q2.y-p2.y,d2z=q2.z-p2.z,rx=p1.x-p2.x,ry=p1.y-p2.y,rz=p1.z-p2.z;
const a=d1x*d1x+d1y*d1y+d1z*d1z,e=d2x*d2x+d2y*d2y+d2z*d2z,f=d2x*rx+d2y*ry+d2z*rz;let s,t;
if(a<1e-9&&e<1e-9){s=t=0}else if(a<1e-9){s=0;t=cl(f/e,0,1)}else{const c_=d1x*rx+d1y*ry+d1z*rz;if(e<1e-9){t=0;s=cl(-c_/a,0,1)}else{const b=d1x*d2x+d1y*d2y+d1z*d2z,dn=a*e-b*b;s=dn>1e-9?cl((b*f-c_*e)/dn,0,1):0;t=(b*s+f)/e;if(t<0){t=0;s=cl(-c_/a,0,1)}else if(t>1){t=1;s=cl((b-c_)/a,0,1)}}}
const x=rx+d1x*s-d2x*t,y=ry+d1y*s-d2y*t,z=rz+d1z*s-d2z*t;return x*x+y*y+z*z}
const _bw=(b,v)=>{const m=b.matrixWorld.elements;return v.set(m[12],m[13],m[14])};
function bladeIn(e,p,q){const B=e.B,r=HR_[e.t.n],s=e.sc;
const cap=(b0,b1,rad)=>segD2(p,q,_bw(b0,_wa),_bw(b1,_wb))<(rad*s)*(rad*s);
if(cap(B.hips,B.neck,r[0]))return 1;_bw(B.head,_wa);_wb.copy(_wa);_wb.y+=.1*s;if(segD2(p,q,_wa,_wb)<(r[1]*s)**2)return 2;
for(const L of'LR'){if(cap(B['arm'+L],B['hand'+L],r[2]))return 1;if(!e.t.fly&&(cap(B['thigh'+L],B['shin'+L],r[2]*1.3)||cap(B['shin'+L],B['foot'+L],r[2])))return 1}return 0}
function combat(dt){const armed=hold>=0&&HG[hold].visible;
if(armed){bladeW(_bb,_bt);if(!bInit){_lb.copy(_bb);_lt.copy(_bt);bInit=true}
 const sp=_tv.copy(_bt).sub(_lt).length()/Math.max(dt,1e-3);
 for(const e of E)if(e.hc>0)e.hc-=dt;
 if(sp<=1.6)for(const e of E)if(e.bin&&!(bladeIn(e,_bb,_bt)))e.bin=0;
 if(sp>1.6&&running&&!over){_m0.copy(_lb).add(_bb).multiplyScalar(.5);_m1.copy(_lt).add(_bt).multiplyScalar(.5);
 for(const e of [...E]){const dx=e.x-_bt.x,dz=e.z-_bt.z;if(dx*dx+dz*dz>10){e.bin=0;continue}
  const h=bladeIn(e,_bb,_bt)||bladeIn(e,_m0,_m1)||bladeIn(e,_lt,_bt),was=e.bin;e.bin=h?1:0;if(!h||was||e.hc>0)continue;
  const k=cl(sp/4,.6,1.25)*(h===2?1.5:1);e.hc=.45;hit(e,Math.round(WD[wi].dmg*k*10)/10,_tv.x,_tv.z);buzz(hold,.35+.45*cl(sp/6,0,1),h===2?70:45)}}
 if(sp>1.2&&running&&!over&&isN)for(let k=0;k<KSP.length;k++){const q=KSP[k];_pv.copy(_bt).sub(q.c);if(Math.abs(_pv.dot(q.out))<.15&&Math.abs(_pv.dot(q.side))<q.w/2+.05&&_pv.y<q.h/2+.05&&_bt.y>hy+.45&&Math.abs(_tv.dot(q.out))>.5*_tv.length()){pickSpot(k);break}}
 _lb.copy(_bb);_lt.copy(_bt)}else bInit=false;
// wrist shop: tap a button with the right hand's blade tip, or its bare index fingertip (only while you're looking at your watch)
wHot=-1;if(WRP.visible&&HANDS[1]&&HG[1].visible){const tip=hold===1&&armed?_bt:fingerTip(1,_ft);WR.m.updateMatrixWorld();_wn.set(0,0,1).transformDirection(WR.m.matrixWorld);WR.m.getWorldPosition(_wa);
 if(_wb.copy(HEADW).sub(_wa).normalize().dot(_wn)>.35&&HEADW.distanceTo(_wa)<.75){const lp=WR.m.worldToLocal(_wa.copy(tip));
  if(Math.abs(lp.z)<.03&&Math.abs(lp.x)<.06&&Math.abs(lp.y)<.048){const px=lp.x*4571+256,py=200-lp.y*4571;WBT.forEach((b,j)=>{if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h)wHot=j})}}}
if(wHot>=0&&wHot!==curNi){buy(WBT[wHot].i);wFlash=.35;wFI=wHot;buzz(0,.6,40);buzz(1,.6,40)}curNi=wHot;if(wFlash>0)wFlash-=dt}

// ================= entering VR
async function enterVR(){if(XRS.session)return;audio();
try{const s=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
R.xr.setReferenceSpaceType('local-floor');R.xr.setFramebufferScaleFactor(.9);await R.xr.setSession(s);
try{const l=s.renderState.baseLayer;if(l&&'fixedFoveation' in l)l.fixedFoveation=1}catch(e){}
try{const fr=s.supportedFrameRates;if(s.updateTargetFrameRate&&fr&&[...fr].includes(72))s.updateTargetFrameRate(72).catch(()=>{})}catch(e){}
XRS.session=s;XRS.on=true;C.fov=115;C.aspect=1.15;C.updateProjectionMatrix();
s.addEventListener('end',()=>{XRS.on=false;XRS.session=null;running=false;$('ov').style.display='flex';$('vr').textContent='Back to VR';C.fov=80;C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix()});
s.addEventListener('visibilitychange',()=>{XRS.visible=s.visibilityState==='visible';if(started&&!over)running=XRS.visible});
$('ov').style.display='none';startVR()}catch(e){setT($('st'),'Could not start VR: '+(e&&e.message||e)+'. If this page is shown inside another site, open it directly in the Quest browser.')}}
function startVR(){GT.init=false;GT.vel.set(0,0,0);RIG.position.set(0,H(0,9.6)-GT.floorOff,9.6);RIG.quaternion.identity();worldPoses();
if(!started){c=DAY+NIGHT*.35;openMenu('main')}else if(!over)running=XRS.visible;bInit=false}
