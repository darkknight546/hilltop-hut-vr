'use strict';
// ================= CABIN FEVER: knocking at night, the generator, bodies for the dumpster, and losing your mind
let money=30,bodies=0,INS=0,scareFx=0,staticFx=0;
function hostiles(){const a=E.filter(e=>e.kind!=='pale');if(KN.e&&!a.includes(KN.e))a.push(KN.e);return a}
const KN={st:'off',t:0,spot:-1,tries:2,kt:0,e:null,path:[],v:2.5,hq:[],ht:0,sh:0},KSP=[],CORPSES=[],SPR=[],WAT=[],DYING=[];
const _h1=new V3(),_h2=new V3(),_h3=new V3();
const inCabin=(x,z)=>Math.abs(x)<2.72&&Math.abs(z)<2.2,groundY=(x,z)=>inCabin(x,z)?hy+.08:H(x,z);
const insideCabin=()=>Math.abs(HEADW.x)<2.72&&Math.abs(HEADW.z)<2.2&&RIG.position.y+GT.floorOff<hy+1.5;
function buildKnockSpots(){KSP.length=0;
 KSP.push({n:'the door',door:1,c:new V3(0,hy+1.07,2.35),out:new V3(0,0,1),side:new V3(1,0,0),w:1.24,h:2.0,sd:1,was:false});
 ['the front window','the back window','the side window'].forEach((n,i)=>{const W=WIN[i];KSP.push({n,win:W,c:W.c,out:W.n,side:new V3(Math.abs(W.n.z),0,Math.abs(W.n.x)),w:W.w,h:W.h,sd:i===0?-1:1,was:false})})}
// a guess is opening one: the door swung out past ~20°, or a sash lifted 10 cm
const spotOpen=s=>s.door?DR.a>.35:s.win.lift>.1,spotShut=s=>s.door?DR.a<.08:s.win.lift<.03;
// where it stands to knock: square in front of the door, or pressed against the wall beside a window (so you can't just look)
function standPos(s,out){const p=_h1.copy(s.c).addScaledVector(s.out,s.door?.62:.45);if(!s.door)p.addScaledVector(s.side,s.sd*.95);p.y=H(p.x,p.z);return out.copy(p)}
function revealPos(s,out){const p=_h1.copy(s.c).addScaledVector(s.out,s.door?.5:.42);p.y=Math.max(H(p.x,p.z),hy-.12);return out.copy(p)}
// running round the outside of the cabin: a ring of waypoints clear of the walls, chimney and woodpile
const RING=[[0,3.6],[-4.2,3.6],[-4.2,0],[-4.2,-3.6],[0,-3.6],[4.95,-3.6],[4.95,0],[4.95,3.6]];
function ringNear(x,z){let b=0,bd=1e9;RING.forEach(([rx,rz],i)=>{const d=Math.hypot(rx-x,rz-z);if(d<bd){bd=d;b=i}});return b}
function ringPath(x0,z0,x1,z1){const a=ringNear(x0,z0),b=ringNear(x1,z1),n=RING.length,f=(b-a+n)%n,r=(a-b+n)%n,o=[];
 if(f<=r)for(let k=0;k<=f;k++)o.push(RING[(a+k)%n]);else for(let k=0;k<=r;k++)o.push(RING[(a-k+n)%n]);o.push([x1,z1]);
 if(o.length>2&&Math.hypot(o[1][0]-x0,o[1][1]-z0)<Math.hypot(o[1][0]-o[0][0],o[1][1]-o[0][1]))o.shift();return o.map(p=>[p[0],p[1]])}

// ---- creatures ----------------------------------------------------------------
function newGhoul(x,z){const o=mkCreature(CT[0]);S.add(o.mesh);return Object.assign(o,{t:CT[0],s:1,hp:CT[0].hp,f:0,x,z,yaw:0,ph:rnd()*6,bt:rnd()*9,mvA:0,aw:0,cd:1,hc:0,bin:0,st:0,kx:0,kz:0,look:0,mode:'walk',kp:0,kind:'ghoul'})}
function placeE(e,y){e.mesh.position.set(e.x,y!=null?y:groundY(e.x,e.z),e.z);e.mesh.rotation.set(0,e.yaw,0)}
function faceTo(e,x,z,k){let da=Math.atan2(x-e.x,z-e.z)-e.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));e.yaw+=da*k}
function walkTo(e,x,z,v,dt){const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d<.05){e.mvA=lerp(e.mvA,0,dt*6);return true}const st=Math.min(d,v*dt);e.x+=dx/d*st;e.z+=dz/d*st;faceTo(e,x,z,Math.min(1,dt*6));
 e.mvA=lerp(e.mvA,Math.min(1,v/2.6),Math.min(1,dt*6));e.ph+=dt*v*2.4;return false}
function dropE(e){const i=E.indexOf(e);if(i>=0)E.splice(i,1)}
function freeE(e){dropE(e);rmE(e)}

// ---- the knocker ---------------------------------------------------------------------
// it walks out of the trees to one door/window and knocks, and stays there knocking until you guess by opening one.
// right guess: it's right there. wrong: it runs round to another one. two wrong guesses: it runs to the generator and cuts it.
function knockStart(){const ok=KSP.map((s,i)=>i).filter(i=>spotShut(KSP[i]));if(!ok.length){KN.st='wait';KN.t=5;return}
 KN.spot=ok[rnd()*ok.length|0];KN.tries=2;const s=KSP[KN.spot];standPos(s,_h2);
 const a=Math.atan2(s.out.x,s.out.z)+(rnd()-.5)*1.0,r=17;if(!KN.e)KN.e=newGhoul(s.c.x+Math.sin(a)*r,s.c.z+Math.cos(a)*r);
 const e=KN.e;e.mode='walk';KN.path=[[s.c.x+s.out.x*4.5+s.side.x*s.sd*1.5,s.c.z+s.out.z*4.5+s.side.z*s.sd*1.5],[_h2.x,_h2.z]];KN.st='approach';KN.v=2.6}
function goKnock(e,k,v){KN.spot=k;standPos(KSP[k],_h2);KN.path=ringPath(e.x,e.z,_h2.x,_h2.z);KN.st='move';KN.v=v||5.2;e.mode='sprint';dropE(e)}
function nearestShut(e,not){let b=-1,bd=1e9;KSP.forEach((q,i)=>{if(i===not||!spotShut(q))return;standPos(q,_h3);const d=Math.hypot(_h3.x-e.x,_h3.z-e.z);if(d<bd){bd=d;b=i}});return b}
function toHunt(e){KN.st='hunt';e.mode='walk';e.by=null;e.cd=.6;if(!E.includes(e))E.push(e);snd.screech(e);INS=Math.min(100,INS+3)}
function knocker(dt){
 // opening a door or window is your guess
 for(let k=0;k<KSP.length;k++){const q=KSP[k];if(!q.was&&spotOpen(q)){q.was=true;openGuess(k)}else if(q.was&&spotShut(q))q.was=false}
 const e=KN.e,s=KSP[KN.spot];
 if(KN.st==='wait'){KN.t-=dt;if(KN.t<=0)knockStart();return}
 if(!e||KN.st==='cut')return;e.bt+=dt;e.st=Math.max(0,e.st-dt);e.f=Math.max(0,e.f-dt*4);
 const out=!insideCabin(),pd=Math.hypot(HEADW.x-e.x,HEADW.z-e.z);
 // you went out and walked right up to it
 if((KN.st==='approach'||KN.st==='knock'||KN.st==='move')&&out&&pd<3.2){toHunt(e);return}
 if(KN.st==='approach'||KN.st==='move'||KN.st==='tocut'||KN.st==='flee'){const w=KN.path[0];if(w&&walkTo(e,w[0],w[1],KN.v,dt))KN.path.shift();collide(e,.3,true);
  // snagged on the cabin? go round it
  if(w){const d=Math.hypot(w[0]-e.x,w[1]-e.z);KN.stk=d>(KN.ld||1e9)-.004?(KN.stk||0)+dt:0;KN.ld=d;if(KN.stk>1.2){const f=KN.path[KN.path.length-1];KN.path=ringPath(e.x,e.z,f[0],f[1]);KN.stk=0;KN.ld=1e9}}
  const run=KN.st!=='approach';e.mode=run?'sprint':'walk';if(run){e.mvA=1;const sn=Math.sin(e.ph);if(sn*(e.ls||0)<0)snd.step(e);e.ls=sn}else{const sn=Math.sin(e.ph);if(sn*(e.ls||0)<0&&rnd()<.6)snd.step(e,.45);e.ls=sn}
  if(!KN.path.length){
   if(KN.st==='tocut'){KN.st='cutting';KN.t=1.5;e.mode='crouch';e.mvA=0}
   else if(KN.st==='flee'){freeE(e);KN.e=null;KN.st=GEN.on?'wait':'cut';KN.t=16+rnd()*8;return}
   else if(!spotShut(s)){const k=nearestShut(e,KN.spot);if(k>=0)goKnock(e,k,KN.st==='approach'?3:5.2);else toHunt(e)}// that one's open now: round to another
   else{const first=KN.st==='approach';KN.st='knock';e.mode='knock';e.mvA=0;KN.kt=first?.4+rnd()*.8:1+rnd()*1.2;if(!first)snd.giggle({x:e.x,z:e.z,y:H(e.x,e.z)+1.4})}}
  placeE(e);animE(e,dt);return}
 if(KN.st==='cutting'){KN.t-=dt;faceTo(e,GEN.p.x,GEN.p.z,Math.min(1,dt*6));e.mode='crouch';placeE(e);animE(e,dt);if(rnd()<dt*7)snd.clank({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.4});
  if(KN.t<=0){cutPower();KN.st='flee';const a=Math.atan2(e.x,e.z);KN.path=[[e.x+Math.sin(a)*15,e.z+Math.cos(a)*15]];KN.v=5.6;e.mode='sprint';snd.giggle({x:e.x,z:e.z,y:H(e.x,e.z)+1.3})}return}
 if(KN.st==='knock'){faceTo(e,s.c.x,s.c.z,Math.min(1,dt*5));placeE(e);KN.kt-=dt;
  if(KN.kt<=0){KN.kt=2.8+rnd()*2.4-Math.min(1.2,night*.15);const p={x:s.c.x+s.out.x*.06,z:s.c.z+s.out.z*.06,y:s.door?hy+1.3:s.c.y},kk=s.door?snd.knockDoor(p):snd.knockGlass(p);KN.hq=kk.hits.slice();KN.ht=0;
   if(rnd()<.3)setTimeout(()=>KN.st==='knock'&&KN.e===e&&snd.breath({x:e.x,z:e.z,y:H(e.x,e.z)+1.4}),1500);if(rnd()<.2)setTimeout(()=>KN.st==='knock'&&KN.e===e&&snd.scratch({x:s.c.x,z:s.c.z,y:s.c.y,inside:1}),2000)}
  KN.ht+=dt;while(KN.hq.length&&KN.ht>=KN.hq[0]){KN.hq.shift();KN.sh=.07;e.kp=1}
  e.kp=Math.max(0,(e.kp||0)-dt*6);animE(e,dt);return}
 if(KN.st==='reveal'){KN.t-=dt;e.cd-=dt;revealPos(s,_h2);e.x=lerp(e.x,_h2.x,Math.min(1,dt*12));e.z=lerp(e.z,_h2.z,Math.min(1,dt*12));faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*6));
  e.B.head.getWorldPosition(_h3);const reach=pd<1.55&&Math.abs(HEADW.y-_h3.y)<1.2;
  if(e.aw===0&&e.cd<=0&&reach&&e.st<=0){e.aw=.001;snd.screech(e)}
  if(e.aw>0){e.aw+=dt;if(e.aw>=.45){e.aw=0;e.cd=1.1+rnd()*.3;if(reach)hurtP(14)}}
  e.mode=s.door?(e.aw>0?'attack':'reach'):'lunge';placeE(e);animE(e,dt);
  if(KN.t<=0){if(s.door)toHunt(e);else{KN.st='leap';KN.t=0;e.lf=[e.x,0,e.z];_h2.copy(s.c).addScaledVector(s.out,-.95);e.lt=[_h2.x,hy+.08,_h2.z];snd.thump(e)}}return}
 if(KN.st==='leap'){KN.t+=dt;const k=Math.min(1,KN.t/.65),a=e.lf,b=e.lt,sk=k*k*(3-2*k),sill=s.c.y-s.h/2;e.x=lerp(a[0],b[0],sk);e.z=lerp(a[2],b[2],sk);
  e.by=k<.72?sill-.04:lerp(sill-.04,b[1],(k-.72)/.28);e.mode='crawl';e.ph+=dt*9;placeE(e,e.by);e.mesh.rotation.set(k<.72?1.38:1.38*(1-(k-.72)/.28),e.yaw,0);animE(e,dt);
  if(k>=1){toHunt(e);snd.thump(e)}return}
 if(KN.st==='hunt'){if(!E.includes(e)){KN.e=null;KN.st='wait';KN.t=14+rnd()*10;return}
  e.cd-=dt;const gIn=inCabin(e.x,e.z),pIn=insideCabin();
  if(!gIn&&pIn&&DR.a<.3){const k=nearestShut(e,-1);if(k>=0){goKnock(e,k,4.6);snd.giggle({x:e.x,z:e.z,y:H(e.x,e.z)+1.4});return}}// you shut yourself in: it goes back to knocking
  let tx=HEADW.x,tz=HEADW.z;
  if(gIn!==pIn){const atDoor=Math.abs(e.x)<.6&&e.z>1.45&&e.z<3.15;
   if(gIn){tx=0;tz=atDoor?3.3:1.75;if(atDoor&&DR.a<.3){DR.lk=0;DR.v=7;snd.doorBurst({x:0,z:2.35,y:hy+1})}}
   else if(atDoor){tx=0;tz=1.3}else if(e.z<2.65){tx=(e.x<0?-3.45:3.45);tz=3.1;if(Math.abs(e.x)>3.2&&e.z>2.5){tx=0}}else{tx=0;tz=3.05}}
  if(pd>1.0||tx!==HEADW.x)walkTo(e,tx,tz,2.7+.12*night,dt);else{e.mvA=lerp(e.mvA,0,dt*8);faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*8))}
  collide(e,.3,DR.a<.3);
  const reach=pd<1.15&&Math.abs(HEADW.y-(e.mesh.position.y+.7))<1.3&&(gIn===pIn||DR.a>.3&&Math.abs(e.x)<.7);
  if(e.aw===0&&e.cd<=0&&reach&&e.st<=0){e.aw=.001;snd.screech(e)}
  if(e.aw>0){e.aw+=dt;if(e.aw>=.45){e.aw=0;e.cd=1.2+rnd()*.4;if(reach)hurtP(15)}}
  e.mode=e.aw>0?'attack':'walk';placeE(e);animE(e,dt)}}
// the knocking shakes the door / window a hair
function knockShake(dt){KN.sh=Math.max(0,KN.sh-dt);const s=KSP[KN.spot],k=KN.sh>0&&KN.st==='knock'?1:0;
 DOOR.position.z=2.35+(k&&s&&s.door?-.004:0);for(const W of WIN)W.g.position.copy(W.c).addScaledVector(W.n,k&&s&&s.win===W?-.004:0)}
// you opened spot k
function openGuess(k){if(!isN||!running||over)return;const e=KN.e;
 if(KN.st==='knock'){if(k===KN.spot)reveal(k);else wrongGuess(k);return}
 if(e&&(KN.st==='move'||KN.st==='approach')&&Math.hypot(e.x-KSP[k].c.x,e.z-KSP[k].c.z)<1.7)reveal(k)}// caught it running past
function wrongGuess(k){const e=KN.e,s=KSP[KN.spot];KN.tries--;
 setTimeout(()=>{if(KN.e===e)snd.giggle({x:e.x,z:e.z,y:H(e.x,e.z)+1.4})},500);
 if(KN.tries<=0){msg("Nothing there · it's going for the generator");KN.st='tocut';KN.v=5.4;KN.path=ringPath(e.x,e.z,GEN.p.x,GEN.p.z-.75);e.mode='sprint';dropE(e);INS=Math.min(100,INS+5);return}
 const ok=KSP.map((q,i)=>i).filter(i=>i!==KN.spot&&i!==k&&spotShut(KSP[i]));
 msg('Nothing there · 1 guess left');goKnock(e,ok.length?ok[rnd()*ok.length|0]:KN.spot);INS=Math.min(100,INS+3)}
// right guess: it lunges into the doorway / the open window at you (then comes in after you)
function reveal(k){const s=KSP[k],e=KN.e;KN.spot=k;e.mode=s.door?'reach':'lunge';e.aw=0;e.cd=.55;e.st=0;e.by=null;if(!E.includes(e))E.push(e);KN.st='reveal';KN.t=s.door?1.1:1.7;
 if(s.door){release(DR.held);DR.held=-1;DR.lk=0;DR.v=Math.max(DR.v,6.5);snd.doorBurst({x:0,z:2.4,y:hy+1,inside:1})}else{for(let i=0;i<2;i++)if(HOLD[i]&&HOLD[i].W===s.win)release(i);s.win.slam=1;snd.bang({x:s.c.x,z:s.c.z,y:s.c.y,inside:1})}
 snd.screech(e);INS=Math.min(100,INS+5);scareFx=.55;buzz(0,1,140);buzz(1,1,140);msg('There it is!')}
function cutPower(){GEN.on=false;GENLAMP.material=mLampOff;snd.genCut({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.5});snd.stinger();
 for(let k=0;k<14;k++)emit(0,GLOW,GEN.p.x+(rnd()-.5)*.4,GEN.p.y+.5+rnd()*.3,GEN.p.z+(rnd()-.5)*.3,(rnd()-.5)*2,1+rnd()*2,(rnd()-.5)*2,.5,.03,_spk,0,2);
 msg('It cut the power · fix the generator out back');buzz(0,.8,200);buzz(1,.8,200)}
const _spk=new COL(3,2.2,.8);
function fixPower(){GEN.on=true;GENLAMP.material=mLampOn;snd.genStart({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.4});msg("The power's back");if(KN.st==='cut'){KN.st=isN?'wait':'off';KN.t=12+rnd()*8}}
// generator pull-cord: grab the handle (grip) and yank it out
const GPULL={h:-1,n:0,a:new V3()};
function genPull(i){GPULL.h=i;GPULL.a.copy(GEN.hl)}
const GH0=new V3(.53,.3,0);
function genStep(){const H_=GEN.handle,cd=GEN.cord;if(GPULL.h<0){H_.position.copy(GH0);cd.position.set(.39,.28,0);cd.scale.x=1;cd.rotation.set(0,0,0);return}const i=GPULL.h,hp=HG[i].position;
 if(IN.hand[i].grip<.4){GPULL.h=-1;return}const d=hp.distanceTo(GPULL.a);_h3.copy(hp).sub(GENG.position);H_.position.copy(_h3);
 _h2.set(.25,.28,0);_h1.subVectors(H_.position,_h2);cd.position.copy(_h2).addScaledVector(_h1,.5);cd.scale.x=_h1.length()/.3;cd.rotation.set(0,Math.atan2(-_h1.z,_h1.x),Math.atan2(_h1.y,Math.hypot(_h1.x,_h1.z)));
 if(d>.42){GPULL.h=-1;snd.genPull({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.3});buzz(i,.7,80);if(!GEN.on){GPULL.n++;if(rnd()<.28+.22*GPULL.n){GPULL.n=0;fixPower()}else setTimeout(()=>snd.genCough({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.4}),250)}}}

// ---- ragdoll bodies: verlet points at the joints, bones aimed along them -----------------------
const RB=['hips','spine','chest','neck','head','armL','foreL','handL','armR','foreR','handR','thighL','shinL','footL','thighR','shinR','footR'];
const RB_END=[['head',0,.2,.02],['handL',0,-.1,0],['handR',0,-.1,0],['footL',0,-.02,.13],['footR',0,-.02,.13]];// extra tip points (bone-local offsets)
const RB_R=[.12,.11,.13,.06,.1,.05,.045,.04,.05,.045,.04,.07,.05,.045,.07,.05,.045,.1,.03,.03,.04,.04];
const RB_BR=[[0,2],[0,3],[2,5],[2,8],[5,8],[0,5],[0,8],[11,14],[2,11],[2,14],[3,17],[0,4]];
function ragdoll(e,vx,vz){dropE(e);e.mesh.updateMatrixWorld(true);const B=e.B,P=[],Q=[],T=TPL[e.t.n];
 for(const nm of RB){const v=new V3();B[nm].getWorldPosition(v);P.push(v)}
 for(const [nm,x,y,z] of RB_END)P.push(new V3(x,y,z).applyMatrix4(B[nm].matrixWorld));
 for(const p of P)Q.push(p.clone().sub(_h1.set(vx,1.2,vz).multiplyScalar(1/72)));
 const cons=[],L=(a,b)=>cons.push([a,b,P[a].distanceTo(P[b])]);
 for(let i=1;i<RB.length;i++){const pi=T.bones[i].parent;if(pi>=0)L(pi,i)}
 RB_END.forEach(([nm],k)=>L(RB.indexOf(nm),RB.length+k));for(const [a,b] of RB_BR)L(a,b);
 const acc={};T.bones.forEach(b=>{const p=b.parent>=0?acc[T.bones[b.parent].name]:[0,0,0];acc[b.name]=[p[0]+b.pos[0],p[1]+b.pos[1],p[2]+b.pos[2]]});
 const cp={e,P,Q,cons,grab:-1,pin:-1,t:0,sleep:0,rev:null,revived:e.revived||0,acc,dump:-1};CORPSES.push(cp);e.mode='dead';e.mesh.frustumCulled=false;return cp}
const _a=new V3(),_b=new V3(),_c=new V3(),_d=new V3(),_qa2=new THREE.Quaternion(),_qb2=new THREE.Quaternion(),_m4=new THREE.Matrix4();
function stepCorpse(cp,dt){const P=cp.P,Q=cp.Q,g=-9.8*dt*dt;
 if(cp.grab>=0){const hp=HG[cp.grab].position;P[cp.pin].lerp(hp,.6);Q[cp.pin].copy(P[cp.pin]);cp.sleep=0}
 if(cp.sleep>1.5&&cp.grab<0)return;let mv=0;
 for(let i=0;i<P.length;i++){if(cp.grab>=0&&i===cp.pin)continue;const p=P[i],q=Q[i],vx=(p.x-q.x)*.985,vy=(p.y-q.y)*.985,vz=(p.z-q.z)*.985;q.copy(p);p.x+=vx;p.y+=vy+g;p.z+=vz;mv+=Math.abs(vx)+Math.abs(vy)+Math.abs(vz)}
 for(let it=0;it<6;it++){for(const [a,b,l] of cp.cons){const pa=P[a],pb=P[b];_a.subVectors(pb,pa);const d=_a.length()||1e-6,k=(d-l)/d*.5;
   const wa=cp.grab>=0&&a===cp.pin?0:1,wb=cp.grab>=0&&b===cp.pin?0:1,ws=wa+wb;if(!ws)continue;pa.addScaledVector(_a,k*2*wa/ws);pb.addScaledVector(_a,-k*2*wb/ws)}
  for(let i=0;i<P.length;i++){const p=P[i],r=RB_R[i],d=sdW(p.x,p.y,p.z)-r;if(d<0){nW(p,_b);p.addScaledVector(_b,-d);const q=Q[i];_c.subVectors(p,q);_c.addScaledVector(_b,-_c.dot(_b));q.addScaledVector(_c,.55)}}}
 cp.sleep=mv<.004?cp.sleep+dt:0}
// head/hand/foot bones aim at their tip points: their bind direction is the tip offset
const TIPDIR={head:[0,1,0],handL:[0,-1,0],handR:[0,-1,0],footL:[0,-.15,1],footR:[0,-.15,1]};
function corpses(dt){for(let i=CORPSES.length-1;i>=0;i--){const cp=CORPSES[i];cp.t+=dt;stepCorpse(cp,dt);
  if(cp.dump>=0){cp.dump+=dt;const k=Math.min(1,cp.dump/.6),dp=DUMP.p;for(const p of cp.P)p.lerp(_h1.set(dp.x,dp.y+1.5-.9*k*k,dp.z),.25);poseCorpse(cp);
   if(k>=1){CORPSES.splice(i,1);rmE(cp.e);snd.clang({x:dp.x,z:dp.z,y:dp.y+1});snd.coins();money+=25;bodies++;msg('Body dumped · +$25')}continue}
  poseCorpse(cp);
  if(cp.grab>=0){cp.dragT=(cp.dragT||0)+dt;if(cp.rev&&cp.dragT>cp.rev){revive(cp);continue}
   if(IN.hand[cp.grab].grip<.4){cp.grab=-1}}
  // reached the dumpster? heave it in
  if(cp.grab>=0){const dp=DUMP.p;for(const k of[cp.pin,0,2]){const p=cp.P[k];if(Math.abs(p.x-dp.x)<1.4&&Math.abs(p.z-dp.z)<1.05){cp.grab=-1;cp.dump=0;snd.thump({x:p.x,z:p.z,y:p.y});if(AC&&dragG)dragG.gain.value=0;break}}}}
 if(AC&&dragG){let v=0;for(const cp of CORPSES)if(cp.grab>=0&&cp.dump<0){const p=cp.P[0],q=cp.Q[0];v=Math.max(v,Math.hypot(p.x-q.x,p.z-q.z)*72)}dragG.gain.value=lerp(dragG.gain.value,Math.min(.35,v*.25),.2)}}
function poseCorpse(cp){const e=cp.e,B=e.B,P=cp.P,A=cp.acc,m=e.mesh;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.setScalar(e.sc);
 const wq={},I=_qb2.identity();
 const setW=(nm,q,pq)=>{wq[nm]=q.clone();B[nm].quaternion.copy(pq).invert().multiply(q)};
 const basis=(nm,upA,upB,sdA,sdB,pq)=>{_a.subVectors(P[upB],P[upA]).normalize();_b.subVectors(P[sdB],P[sdA]);_b.addScaledVector(_a,-_b.dot(_a)).normalize();_c.crossVectors(_b,_a);
  _m4.makeBasis(_b,_a,_c);_qa2.setFromRotationMatrix(_m4);setW(nm,_qa2,pq)};
 const aim=(nm,bindDir,ptA,ptB,pq)=>{_a.copy(bindDir).normalize();_c.subVectors(P[ptB],P[ptA]).normalize();_qa2.setFromUnitVectors(_a,_c);setW(nm,_qa2,pq)};
 const bd=(a,b)=>_d.fromArray(A[b]).sub(_h3.fromArray(A[a]));
 basis('hips',0,1,11,14,I);B.hips.position.copy(P[0]).multiplyScalar(1/e.sc);
 aim('spine',bd('spine','chest'),1,2,wq.hips);basis('chest',2,3,5,8,wq.spine);aim('neck',bd('neck','head'),3,4,wq.chest);aim('head',_h2.fromArray(TIPDIR.head),4,17,wq.neck);
 for(const s of'LR'){const o=s==='L'?0:3,l=s==='L'?0:3,tp=s==='L'?18:19,tf=s==='L'?20:21;
  aim('arm'+s,bd('arm'+s,'fore'+s),5+o,6+o,wq.chest);aim('fore'+s,bd('fore'+s,'hand'+s),6+o,7+o,wq['arm'+s]);aim('hand'+s,_h2.fromArray(TIPDIR['hand'+s]),7+o,tp,wq['fore'+s]);
  aim('thigh'+s,bd('thigh'+s,'shin'+s),11+l,12+l,wq.hips);aim('shin'+s,bd('shin'+s,'foot'+s),12+l,13+l,wq['thigh'+s]);aim('foot'+s,_h2.fromArray(TIPDIR['foot'+s]),13+l,tf,wq['shin'+s])}}
function grabBody(i){let best=null,bd=.3,bi=-1;const hp=HG[i].position;for(const cp of CORPSES){if(cp.grab>=0)continue;cp.P.forEach((p,k)=>{const d=p.distanceTo(hp);if(d<bd){bd=d;best=cp;bi=k}})}
 if(!best)return false;best.grab=i;best.pin=bi;best.sleep=0;if(best.rev==null&&!best.revived)best.rev=rnd()<(isN?.14:.07)?1+rnd()*4:0;if(!best.rev)best.rev=0;snd.thump({x:hp.x,z:hp.z,y:hp.y});buzz(i,.5,40);return true}
// it wasn't dead: it lets go of you and comes crawling, fast
function revive(cp){const i=CORPSES.indexOf(cp);if(i>=0)CORPSES.splice(i,1);const e=cp.e;e.revived=1;cp.grab=-1;
 e.x=cp.P[0].x;e.z=cp.P[0].z;e.yaw=Math.atan2(HEADW.x-e.x,HEADW.z-e.z);e.mode='crawl';e.hp=2.5;e.cd=.6;e.aw=0;e.st=0;e.kind='crawl';e.ph=0;
 for(const b of e.mesh.skeleton.bones)b.quaternion.identity();e.B.hips.position.y=e.hipY;e.mesh.frustumCulled=true;E.push(e);CRAWL.push(e);snd.revive(e);INS=Math.min(100,INS+8);scareFx=.6;buzz(0,1,200);buzz(1,1,200);msg("It's still alive!")}
const CRAWL=[];
function crawlers(dt){for(let i=CRAWL.length-1;i>=0;i--){const e=CRAWL[i];if(!E.includes(e)){CRAWL.splice(i,1);continue}e.bt+=dt;e.cd-=dt;e.st=Math.max(0,e.st-dt);e.f=Math.max(0,e.f-dt*4);
 const pd=Math.hypot(HEADW.x-e.x,HEADW.z-e.z);if(e.st<=0&&pd>.85){const v=4.6;const dx=HEADW.x-e.x,dz=HEADW.z-e.z;e.x+=dx/pd*v*dt;e.z+=dz/pd*v*dt;e.ph+=dt*11;collide(e,.3,false)}
 faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*8));if(rnd()<dt*5)snd.skitter(e);if(rnd()<dt*.8)snd.gurgle(e);
 if(pd<1.0&&e.cd<=0&&e.st<=0){e.cd=1.1;hurtP(16);snd.screech(e);scareFx=.4;INS=Math.min(100,INS+4)}
 e.mesh.position.set(e.x,groundY(e.x,e.z)+.2*e.sc,e.z);e.mesh.rotation.set(1.38,e.yaw,0);animE(e,dt)}}

// ---- madness: the meter fills at night outside (and in the dark); things come out of the trees ----------
const mWat=(()=>{const c=document.createElement('canvas');c.width=32;c.height=96;const x=c.getContext('2d');x.fillStyle='rgba(0,0,0,0)';x.fillRect(0,0,32,96);
 x.fillStyle='#050505';x.beginPath();x.ellipse(16,13,8,10,0,0,6.3);x.fill();x.fillRect(9,21,14,34);x.beginPath();x.moveTo(9,24);x.lineTo(3,62);x.lineTo(6,62);x.lineTo(12,30);x.fill();x.beginPath();x.moveTo(23,24);x.lineTo(29,62);x.lineTo(26,62);x.lineTo(20,30);x.fill();
 x.fillRect(10,55,5,40);x.fillRect(17,55,5,40);x.fillStyle='#d8d2c4';x.fillRect(11,11,3,2);x.fillRect(18,11,3,2);x.fillStyle='#8a1a12';x.fillRect(13,18,6,1);
 const t=new THREE.CanvasTexture(c);t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;return new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:.3,fog:true})})();
function sanity(dt){const out=!insideCabin();let r;
 if(isN)r=out?.8+.08*night:GEN.on?-.4:.3;else r=-2;
 INS=cl(INS+r*dt,0,100);if(INS>=100&&running&&!over)loseMind();
 scareFx=Math.max(0,scareFx-dt*1.6);staticFx=Math.max(0,staticFx-dt*2);
 // whispers, heartbeat, tinnitus, drone
 if(AC){if(INS>35&&rnd()<dt*(INS-35)/180){const a=rnd()*6.28;snd.whisper({x:HEADW.x+Math.cos(a)*1.3,z:HEADW.z+Math.sin(a)*1.3,y:HEADW.y,ref:1})}
  hbT-=dt;if(INS>55&&hbT<=0){hbT=1.15-INS/140;snd.heart();if(INS>75)buzz(0,.2,30)}
  tinG.gain.value=lerp(tinG.gain.value,INS>80?.004+.006*(INS-80)/20:0,.05);droneG.gain.value=lerp(droneG.gain.value,(isN?.05:0)+.16*Math.pow(INS/100,1.5),.02)}
 // the things: watchers stand at the tree line and vanish when looked at; runners sprint at you
 if(running&&!over&&isN){const dark=out||!GEN.on;
  if(dark&&INS>30&&WAT.length<(INS>70?3:2)&&rnd()<dt*.12*(INS-25)/75)spawnWatcher();
  if(INS>38&&SPR.length<(INS>80?2:1)&&rnd()<dt*.1*(INS-33)/67&&(out||(!GEN.on&&INS>60)))spawnRunner(out)}
 watchers(dt);runners(dt)}
function viewDir(v){return v.set(0,0,-1).applyQuaternion(HEADQ)}
function spawnWatcher(){viewDir(_h1);const ya=Math.atan2(_h1.x,_h1.z)+(rnd()<.5?-1:1)*(.55+rnd()*.5),r=11+rnd()*12,x=HEADW.x+Math.sin(ya)*r,z=HEADW.z+Math.cos(ya)*r;
 if(Math.hypot(x,z)<4.4)return;const sp=new THREE.Sprite(mWat);sp.scale.set(.75,2.25,1);sp.position.set(x,H(x,z)+1.12,z);S.add(sp);WAT.push({sp,t:0,life:5+rnd()*6})}
function watchers(dt){viewDir(_h1);for(let i=WAT.length-1;i>=0;i--){const w=WAT[i];w.t+=dt;_h2.subVectors(w.sp.position,HEADW);_h2.y=0;const d=_h2.length(),cs=_h2.normalize().dot(_h3.set(_h1.x,0,_h1.z).normalize());
 if(w.t>w.life||(cs>.985&&w.t>.4)||d<5){S.remove(w.sp);WAT.splice(i,1);if(cs>.985)snd.whisper({x:w.sp.position.x,z:w.sp.position.z,y:w.sp.position.y})}}}
function spawnRunner(out){let x,z;
 if(out){viewDir(_h1);const ya=Math.atan2(_h1.x,_h1.z)+(rnd()-.5)*2.2,r=13+rnd()*9;let best=null,bd=9;for(const t of TRK){const d=Math.hypot(t[0]-HEADW.x,t[2]-HEADW.z);if(d<12||d>24)continue;
  const a=Math.atan2(t[0]-HEADW.x,t[2]-HEADW.z),da=Math.abs(Math.atan2(Math.sin(a-ya),Math.cos(a-ya)));if(da<bd){bd=da;best=t}}
  if(best){const a=Math.atan2(best[0]-HEADW.x,best[2]-HEADW.z);x=best[0]+Math.sin(a)*.6;z=best[2]+Math.cos(a)*.6}else{x=HEADW.x+Math.sin(ya)*r;z=HEADW.z+Math.cos(ya)*r}if(Math.hypot(x,z)<4.4)return}
 else{let bd=-1;for(const [cx,cz] of[[-2.3,-1.85],[2.3,-1.85],[2.3,1.8],[-2.2,1.9]]){const d=Math.hypot(cx-HEADW.x,cz-HEADW.z);if(d>bd){bd=d;x=cx;z=cz}}}
 const o=mkCreature(CT[1]);S.add(o.mesh);const e=Object.assign(o,{t:CT[1],s:1,hp:CT[1].hp,f:0,x,z,yaw:Math.atan2(HEADW.x-x,HEADW.z-z),ph:0,bt:rnd()*9,mvA:0,aw:0,cd:0,hc:0,bin:0,st:0,look:0,mode:'stand',kind:'pale',wait:out?1.4+rnd()*1.8:.7,inside:!out});
 SPR.push(e);E.push(e);placeE(e,e.inside?hy+.08:null);if(!out)snd.whisper({x,z,y:hy+1.5})}
function runners(dt){for(let i=SPR.length-1;i>=0;i--){const e=SPR[i];if(!E.includes(e)){SPR.splice(i,1);continue}e.bt+=dt;const pd=Math.hypot(HEADW.x-e.x,HEADW.z-e.z);faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*10));
 if(e.mode==='stand'){e.wait-=dt;if(e.wait<=0){e.mode='sprint';tn(520,900,.12,1.2,'sawtooth',e);nz(1500,2500,2,.2,1.2,'bandpass',e)}}
 else if(e.mode==='sprint'){const v=9.5;e.x+=(HEADW.x-e.x)/pd*v*dt;e.z+=(HEADW.z-e.z)/pd*v*dt;if(!e.inside)collide(e,.3,true);e.ph+=dt*v*1.6;e.mvA=1;if(Math.sin(e.ph)*e.ls<0)snd.thump(e);e.ls=Math.sin(e.ph);if(pd<.75){jumpscare(e);continue}}
 placeE(e,e.inside?hy+.08:null);animE(e,dt);if(e.bt>25){freeE(e);SPR.splice(i,1)}}}
// right in your face: shriek, static, flash, then gone
const JS={e:null,t:0};
function jumpscare(e){dropE(e);const i=SPR.indexOf(e);if(i>=0)SPR.splice(i,1);e.mode='scare';C.add(e.mesh);e.mesh.position.set(0,0,0);e.mesh.rotation.set(0,0,0);
 const B=e.B;for(const b of e.mesh.skeleton.bones)b.rotation.set(0,0,0);B.hips.position.set(0,e.hipY,0);B.spine.rotation.x=.3;B.chest.rotation.x=.12;B.neck.rotation.x=-.3;
 B.armL.rotation.set(-2.25,0,-.5);B.armR.rotation.set(-2.25,0,.5);B.foreL.rotation.x=B.foreR.rotation.x=-.55;B.handL.rotation.x=B.handR.rotation.x=-.7;
 // put its face right in front of your eyes
 e.mesh.updateMatrixWorld(true);B.head.getWorldPosition(_h1);e.mesh.worldToLocal(_h1).multiplyScalar(e.sc);e.js0=[-_h1.x,-.12-_h1.y,-.34-_h1.z];e.mesh.position.fromArray(e.js0);JS.e=e;JS.t=.65;
 snd.scare();scareFx=1;staticFx=.55;INS=Math.min(100,INS+12);hurtP(6);buzz(0,1,350);buzz(1,1,350)}
function scareStep(dt){if(!JS.e)return;JS.t-=dt;const e=JS.e,B=e.B,k=1-JS.t/.65;e.bt+=dt;B.head.rotation.set(-.22+(rnd()-.5)*.3,(rnd()-.5)*.4,(rnd()-.5)*.5);
 B.armL.rotation.x=-2.25+(rnd()-.5)*.2;B.armR.rotation.x=-2.25+(rnd()-.5)*.2;const j=e.js0;e.mesh.position.set(j[0]+(rnd()-.5)*.012,j[1]+(rnd()-.5)*.012,j[2]+.1*k);
 if(JS.t<=0){C.remove(e.mesh);e.mesh.position.set(0,0,0);rmE(e);JS.e=null}}
function hitPale(e){dropE(e);snd.dissolve(e);for(let k=0;k<22;k++)emit(0,SMOKE,e.x+(rnd()-.5)*.6,H(e.x,e.z)+.3+rnd()*1.8,e.z+(rnd()-.5)*.6,(rnd()-.5)*.8,.4+rnd()*.6,(rnd()-.5)*.8,1.2,.5,_blk,2.5);rmE(e);INS=Math.max(0,INS-4)}
const _blk=new COL(.01,.01,.012);
function loseMind(){snd.scare();staticFx=1.2;end('YOU LOST YOUR MIND')}

// ---- night / day ---------------------------------------------------------------
function nightFalls(){KN.st='wait';KN.t=7+rnd()*5;snd.stinger();for(const W of WIN)if(W.lift<.01)W.lk=1;
 if(insideCabin()&&DR.a<.05&&DR.lk<.5){DR.lk=1;snd.bolt(doorPt(1.12,.7,-.05),1)}// you bolt up for the night
 msg('Night '+night+' · bolted in · listen for the knocking')}
function dayBreaks(){KN.st='off';if(KN.e){freeE(KN.e);KN.e=null}for(const e of [...SPR])freeE(e);SPR.length=0;for(const w of WAT)S.remove(w.sp);WAT.length=0;
 for(const e of [...CRAWL]){freeE(e)}CRAWL.length=0;for(const e of [...DYING]){e.dying=null;rmE(e)}DYING.length=0;if(!GEN.on)fixPower();msg('☀ Dawn')}
function horrorReset(){dayBreaks();for(const cp of CORPSES)rmE(cp.e);CORPSES.length=0;INS=0;money=30;bodies=0;GEN.on=true;GENLAMP.material=mLampOn;DR.a=DR.v=DR.lk=0;DR.held=-1;release(0);release(1);for(const W of WIN){W.lift=0;W.lk=1;W.slam=0}for(const q of KSP)q.was=false;KN.st='off';KN.e=null}
function horror(dt){if(isN&&KN.st!=='off')knocker(dt);knockShake(dt);genStep();corpses(dt);crawlers(dt);dyingStep(dt);sanity(dt);scareStep(dt);
 if(AC&&genG)genG.gain.value=lerp(genG.gain.value,GEN.on?.03:0,.05)}
// one good stab: it shrieks, thrashes, and drops
function dying(e,vx,vz){const k=CRAWL.indexOf(e);if(k>=0)CRAWL.splice(k,1);if(KN.e===e){KN.e=null;KN.st='wait';KN.t=15+rnd()*10}dropE(e);e.dying=.85;e.dvx=vx;e.dvz=vz;e.mode='throe';DYING.push(e)}
function dyingStep(dt){for(let i=DYING.length-1;i>=0;i--){const e=DYING[i];e.dying-=dt;e.bt+=dt;e.f=Math.max(0,e.f-dt*3);animE(e,dt);
 if(e.dying<=0){DYING.splice(i,1);e.dying=null;ragdoll(e,e.dvx,e.dvz);snd.thump(e);msg(e.revived?'Dead. For real this time.':'Dead · drag the body to the dumpster out back')}}}
