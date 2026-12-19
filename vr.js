'use strict';
// ================= VR: session, controllers, hands, movement, real knife combat, wrist panel
const XRS={on:false,session:null,grips:[],src:[null,null],turnArmed:true,visible:true};
// SIM drives the same code without a headset (used for testing): poses are in tracking space (metres, floor = 0)
const SIM={on:false,head:{p:[0,1.62,0],q:[0,0,0,1]},hand:[{p:[-.22,1.02,-.28],q:[0,0,0,1],trig:0,grip:0,ax:0,ay:0,a:0,b:0},{p:[.22,1.02,-.28],q:[0,0,0,1],trig:0,grip:0,ax:0,ay:0,a:0,b:0}]};
const mkH=()=>({p:new V3(0,1,-.3),q:new THREE.Quaternion(),ok:false,trig:0,grip:0,ax:0,ay:0,a:0,b:0,pt:0,pa:0,pb:0,sc:0,psc:0});
const IN={hp:new V3(0,1.62,0),hq:new THREE.Quaternion(),hand:[mkH(),mkH()]};
const HEADW=new V3(),HEADQ=new THREE.Quaternion(),HANDW=[new V3(),new V3()],HANDQ=[new THREE.Quaternion(),new THREE.Quaternion()];
for(let i=0;i<2;i++){const g=R.xr.getControllerGrip(i);RIG.add(g);XRS.grips.push(g);g.addEventListener('connected',e=>{g.userData.src=e.data});g.addEventListener('disconnected',()=>{g.userData.src=null})}
function readInput(xf){for(const h of IN.hand){h.pt=h.trig;h.pa=h.a;h.pb=h.b;h.psc=h.sc}
if(XRS.on&&xf){const pose=xf.getViewerPose(R.xr.getReferenceSpace());if(pose){const t=pose.transform;IN.hp.set(t.position.x,t.position.y,t.position.z);IN.hq.set(t.orientation.x,t.orientation.y,t.orientation.z,t.orientation.w)}
 for(const h of IN.hand)h.ok=false;
 for(const g of XRS.grips){const s=g.userData.src;if(!s||!s.gripSpace)continue;const i=s.handedness==='left'?0:1,h=IN.hand[i];XRS.src[i]=s;
  if(g.visible){h.p.copy(g.position);h.q.copy(g.quaternion);h.ok=true}
  const gp=s.gamepad;if(gp){const B=gp.buttons,A=gp.axes;h.trig=B[0]?B[0].value:0;h.grip=B[1]?B[1].value:0;h.ax=A.length>2?A[2]:0;h.ay=A.length>3?A[3]:0;h.a=B[4]&&B[4].pressed?1:0;h.b=B[5]&&B[5].pressed?1:0;h.sc=B[3]&&B[3].pressed?1:0}}}
else if(SIM.on){IN.hp.fromArray(SIM.head.p);IN.hq.fromArray(SIM.head.q);for(let i=0;i<2;i++){const s=SIM.hand[i],h=IN.hand[i];h.p.fromArray(s.p);h.q.fromArray(s.q);h.ok=true;h.trig=s.trig;h.grip=s.grip;h.ax=s.ax;h.ay=s.ay;h.a=s.a;h.b=s.b;h.sc=s.sc||0}}
worldPoses()}
function worldPoses(){RIG.updateMatrixWorld();HEADW.copy(IN.hp).applyMatrix4(RIG.matrixWorld);HEADQ.copy(RIG.quaternion).multiply(IN.hq);
for(let i=0;i<2;i++){HANDW[i].copy(IN.hand[i].p).applyMatrix4(RIG.matrixWorld);HANDQ[i].copy(RIG.quaternion).multiply(IN.hand[i].q)}}
function buzz(i,v,ms){try{const s=XRS.src[i],h=s&&s.gamepad&&s.gamepad.hapticActuators&&s.gamepad.hapticActuators[0];if(h&&h.pulse)h.pulse(Math.min(1,v),ms)}catch(e){}}

// ================= floating panels (canvas textures)
function panel(w,h,pw,ph){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;
const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshBasicMaterial({map:tx,transparent:true,toneMapped:false,fog:false,depthWrite:false}));m.renderOrder=20;m.frustumCulled=false;return {cv,cx:cv.getContext('2d'),tx,m}}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const FNT='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
// wrist panel on the back of the left wrist (like a watch): health, hut, gold, time, shop buttons you tap with your blade tip
const WR=panel(512,400,.112,.0875);HANDL.add(WR.m);WR.m.visible=false;// placement only: a sharp copy draws in the UI pass
const WRP=new THREE.Mesh(WR.m.geometry,WR.m.material);WRP.matrixAutoUpdate=false;WRP.renderOrder=20;WRP.frustumCulled=false;SUI.add(WRP);
function syncUI(){HANDL.updateMatrixWorld(true);WRP.matrix.copy(WR.m.matrixWorld);WRP.matrixWorldNeedsUpdate=true;WRP.visible=HANDL.visible&&started}
{const wr=new V3(-.031,.0645,.0723),F=new V3(-.139,.4185,.8975).normalize(),n=new V3(-1,0,0);n.addScaledVector(F,-n.dot(F)).normalize();
const rt=F.clone().negate();rt.addScaledVector(n,-rt.dot(n)).normalize();const up=new V3().crossVectors(n,rt);
WR.m.position.copy(wr).addScaledVector(F,.012).addScaledVector(n,.042);WR.m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt,up,n))}
const WBT=[{x:20,y:262,w:150,h:118,l:'Repair hut',c:20,i:1},{x:181,y:262,w:150,h:118,l:'',c:0,i:2},{x:342,y:262,w:150,h:118,l:'Bandage',c:15,i:3}];let wKey='',wHot=-1,wFlash=0,wFI=-1;
function drawWrist(){const n=WD[wi+1],cost=[20,n?n.cost:0,15],tm=isN?'Night '+night+' · dawn '+Math.max(0,Math.ceil(DAY+NIGHT-c))+'s':(started?'Day · dusk '+Math.max(0,Math.ceil(DAY-c))+'s':'Ready'),
k=[tm,Math.round(hutS.hp),Math.round(P.hp),gold,wi,wHot,wFlash>0?wFI:-1].join('|');if(k===wKey)return;wKey=k;const x=WR.cx;x.clearRect(0,0,512,400);
rr(x,4,4,504,392,26);x.fillStyle='rgba(18,14,11,.86)';x.fill();x.lineWidth=3;x.strokeStyle='rgba(255,220,170,.35)';x.stroke();
x.fillStyle='#fff';x.font='600 34px '+FNT;x.textBaseline='middle';x.fillText((isN?'🌙 ':'☀ ')+tm,24,44);x.textAlign='right';x.fillText('💰 '+gold,490,44);x.textAlign='left';
const bar=(y,l,v,col)=>{x.font='500 26px '+FNT;x.fillStyle='#ddd';x.fillText(l,24,y);rr(x,140,y-13,346,26,13);x.fillStyle='rgba(255,255,255,.12)';x.fill();if(v>0){rr(x,140,y-13,346*Math.min(1,v/100),26,13);x.fillStyle=col;x.fill()}};
bar(102,'Hut',hutS.hp/hutS.max*100,'#e0a040');bar(146,'You',P.hp,'#d84a4a');
x.font='500 25px '+FNT;x.fillStyle='#cdb';x.fillText('⚔ '+WD[wi].n,24,196);x.fillStyle='rgba(255,255,255,.55)';x.font='400 21px '+FNT;x.fillText('Shop: tap a button with your blade tip',24,234);
WBT.forEach((b,j)=>{const ok=j===1?!!n&&gold>=n.cost:gold>=b.c,lab=j===1?(n?n.n.split(' ').slice(-1)[0]:'Maxed'):b.l;rr(x,b.x,b.y,b.w,b.h,16);
x.fillStyle=wFlash>0&&wFI===j?'#f3c060':j===wHot?(ok?'rgba(224,160,64,.55)':'rgba(255,255,255,.18)'):ok?'rgba(224,160,64,.28)':'rgba(255,255,255,.08)';x.fill();
x.textAlign='center';x.fillStyle=ok?'#fff':'rgba(255,255,255,.45)';x.font='600 25px '+FNT;x.fillText(j===1?'Upgrade':lab,b.x+b.w/2,b.y+38);x.font='500 22px '+FNT;x.fillText(j===1?(n?lab+' '+n.cost+'g':'Maxed'):b.c+'g',b.x+b.w/2,b.y+78);x.textAlign='left'});
WR.tx.needsUpdate=true}
// message banner that floats in front of you
const MSG=panel(1024,200,1.3,.254);SUI.add(MSG.m);MSG.m.material.depthTest=false;let msgT=0;const _mv=new V3();
function showMsg(t){const x=MSG.cx;x.clearRect(0,0,1024,200);x.font='700 58px '+FNT;const w=Math.min(1000,x.measureText(t).width+80);rr(x,512-w/2,40,w,120,40);x.fillStyle='rgba(10,8,6,.62)';x.fill();
x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(t,512,102);MSG.tx.needsUpdate=true;msgT=3.6;placeFront(MSG.m,1.7,-.12,true)}
function placeFront(m,dist,dy,snap){_mv.set(0,0,-1).applyQuaternion(HEADQ);_mv.y=0;if(_mv.lengthSq()<1e-6)_mv.set(0,0,-1);_mv.normalize();const tx=HEADW.x+_mv.x*dist,tz=HEADW.z+_mv.z*dist,ty=HEADW.y+dy;
if(snap)m.position.set(tx,ty,tz);else{m.position.x+=(tx-m.position.x)*.04;m.position.y+=(ty-m.position.y)*.04;m.position.z+=(tz-m.position.z)*.04}m.lookAt(HEADW.x,m.position.y,HEADW.z)}
// start / game-over board
const BRD=panel(1024,700,1.5,1.025);SUI.add(BRD.m);BRD.m.material.depthTest=false;
function showBoard(title,lines,foot){const x=BRD.cx;x.clearRect(0,0,1024,700);rr(x,8,8,1008,684,44);x.fillStyle='rgba(16,12,9,.84)';x.fill();x.lineWidth=4;x.strokeStyle='rgba(255,210,150,.4)';x.stroke();
x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='800 70px '+FNT;x.fillText(title,512,92);x.font='400 37px '+FNT;x.fillStyle='rgba(255,255,255,.88)';lines.forEach((l,i)=>x.fillText(l,512,190+i*62));
x.fillStyle='#f0b050';x.font='700 44px '+FNT;x.fillText(foot,512,630);BRD.tx.needsUpdate=true;BRD.m.visible=true;placeFront(BRD.m,2.1,-.05,true)}
const BOARD_START=()=>showBoard('🛖 Hilltop Hut',['Move like Gorilla Tag: push off the ground, walls,','rocks and trees with your hands. Climb the cabin!','Swing your knife for real to fight.','Look at your left wrist: health, hut, gold and shop.','Right stick: turn. Left stick: up/down = height, click = pixel size.'],'Stand up straight and pull the right trigger');
function showOver(){showBoard('🔥 The hut has fallen',['You survived '+Math.max(0,night-(isN?1:0))+' full night(s)','and defeated '+kills+' creatures.'],'Pull the right trigger to play again')}
// red flash around your head when hurt
const DMG=new THREE.Mesh(new THREE.SphereGeometry(.3,16,10),new THREE.MeshBasicMaterial({color:0x8a0000,side:THREE.BackSide,transparent:true,opacity:0,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));DMG.renderOrder=30;DMG.frustumCulled=false;C.add(DMG);

// ================= per-frame player update (movement, hands, turning, start/restart)
let curNi=0;const HGT={h:.6,armed:true};try{const v=+localStorage.hh_h2;if(v>=.35&&v<=1.3)HGT.h=v}catch(e){}
const setChest=()=>{GT.CHEST=Math.min(.42,HGT.h*.5)};setChest();
function playerStep(dt){if(!XRS.on){C.position.copy(IN.hp);C.quaternion.copy(IN.hq)}
// snap turn on the right stick
const ax=IN.hand[1].ax;if(Math.abs(ax)>.72&&XRS.turnArmed){XRS.turnArmed=false;rigTurn(ax>0?-Math.PI/6:Math.PI/6,HEADW.clone());worldPoses()}else if(Math.abs(ax)<.3)XRS.turnArmed=true;
// left stick up/down: raise or lower yourself (5 cm steps)
const ay=IN.hand[0].ay;if(Math.abs(ay)>.72&&HGT.armed&&started){HGT.armed=false;const d=ay>0?.05:-.05;const nh=cl(HGT.h-d,.35,1.3),dd=HGT.h-nh;HGT.h=nh;setChest();GT.floorOff=cl(GT.floorOff+dd,0,1.6);RIG.position.y-=dd;worldPoses();try{localStorage.hh_h2=HGT.h}catch(e){}showMsg(d>0?'Lower':'Higher')}else if(Math.abs(ay)<.3)HGT.armed=true;
if(IN.hand[0].sc&&!IN.hand[0].psc){setPx(pxi+1);showMsg('Pixels: '+PXM[pxi].n)}
const was0=GT.col[0],was1=GT.col[1];
gtStep(dt,HEADW,HANDW);worldPoses();
// visible hands sit where the hands stopped against surfaces
HANDL.position.copy(GT.last[0]);HANDL.quaternion.copy(HANDQ[0]);VM.position.copy(GT.last[1]);VM.quaternion.copy(HANDQ[1]);
HANDL.visible=IN.hand[0].ok||SIM.on;VM.visible=IN.hand[1].ok||SIM.on;
for(let i=0;i<2;i++){const now=GT.col[i],was=i?was1:was0;if(now&&!was){const v=Math.min(1,GT.avg.length()/4);buzz(i,.15+.5*v,25);if(running&&rnd()<.8)(insF>.5?snd.wood:snd.hand)(v)}}
P.x=HEADW.x;P.z=HEADW.z;
// trigger: start / restart
const tr=IN.hand[1].trig>.75&&IN.hand[1].pt<=.75;
if(!started&&tr){GT.floorOff=cl(IN.hp.y-HGT.h,0,1.6);started=true;running=true;BRD.m.visible=false;showMsg('Day 1 · get ready for nightfall');snd.buy()}
else if(over&&tr){resetGame();BRD.m.visible=false}
if(BRD.m.visible)placeFront(BRD.m,2.1,-.05,false);
if(msgT>0){msgT-=dt;MSG.m.visible=true;MSG.m.material.opacity=Math.min(1,msgT/.6);placeFront(MSG.m,1.7,-.12,false)}else MSG.m.visible=false;
DMG.material.opacity=Math.min(.55,dmgFx*.5+(P.hp<30&&running?.12+.08*Math.sin(tcur*6):0));DMG.visible=DMG.material.opacity>.01}

// ================= real knife combat: the blade sweeps through creatures' bodies
const BL=[{z0:.03,L:.2},{z0:.045,L:.5},{z0:.045,L:.8},{z0:.045,L:.86}];
const _bb=new V3(),_bt=new V3(),_lb=new V3(),_lt=new V3(),_tv=new V3(),_m0=new V3(),_m1=new V3(),_wa=new V3(),_wb=new V3();let bInit=false;
const HR_={goblin:[.12,.1,.055],orc:[.21,.13,.085],wraith:[.12,.11,.05]};
function bladeW(a,b){const z=BL[wi];a.set(0,0,-z.z0).applyQuaternion(VM.quaternion).add(VM.position);b.set(0,0,-(z.z0+z.L)).applyQuaternion(VM.quaternion).add(VM.position)}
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
function combat(dt){if(!VM.visible){bInit=false;return}bladeW(_bb,_bt);if(!bInit){_lb.copy(_bb);_lt.copy(_bt);bInit=true}
const sp=_tv.copy(_bt).sub(_lt).length()/Math.max(dt,1e-3);
for(const e of E)if(e.hc>0)e.hc-=dt;
if(sp<=1.6)for(const e of E)if(e.bin&&!(bladeIn(e,_bb,_bt)))e.bin=0;
if(sp>1.6&&running&&!over){_m0.copy(_lb).add(_bb).multiplyScalar(.5);_m1.copy(_lt).add(_bt).multiplyScalar(.5);
for(const e of [...E]){const dx=e.x-_bt.x,dz=e.z-_bt.z;if(dx*dx+dz*dz>10){e.bin=0;continue}
 const h=bladeIn(e,_bb,_bt)||bladeIn(e,_m0,_m1)||bladeIn(e,_lt,_bt),was=e.bin;e.bin=h?1:0;if(!h||was||e.hc>0)continue;
 const k=cl(sp/4,.6,1.25)*(h===2?1.5:1);e.hc=.45;hit(e,Math.round(WD[wi].dmg*k*10)/10,_tv.x,_tv.z);buzz(1,.35+.45*cl(sp/6,0,1),h===2?70:45)}}
// wrist shop: tap a button with the blade tip
wHot=-1;const lp=WR.m.worldToLocal(_wa.copy(_bt));
if(Math.abs(lp.z)<.03&&Math.abs(lp.x)<.06&&Math.abs(lp.y)<.048){const px=lp.x*4571+256,py=200-lp.y*4571;WBT.forEach((b,j)=>{if(px>b.x&&px<b.x+b.w&&py>b.y&&py<b.y+b.h)wHot=j})}
if(wHot>=0&&wHot!==curNi){buy(WBT[wHot].i);wFlash=.35;wFI=wHot;buzz(0,.6,40);buzz(1,.6,40)}curNi=wHot;if(wFlash>0)wFlash-=dt;
_lb.copy(_bb);_lt.copy(_bt)}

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
if(!started)BOARD_START();else if(!over)running=XRS.visible;bInit=false}
