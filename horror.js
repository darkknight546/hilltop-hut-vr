'use strict';
// ================= CABIN FEVER: knocking at night, the generator, bodies for the dumpster, and losing your mind
let money=30,bodies=0,INS=0,scareFx=0,staticFx=0,doorTarget=0,doorFast=0;
function doorStep(dt){DOORA+=(doorTarget-DOORA)*Math.min(1,dt*(doorFast?12:2.6));if(Math.abs(doorTarget-DOORA)<.01)doorFast=0;DOOR.rotation.y=DOORA}
function hostiles(){const a=E.filter(e=>e.kind!=='pale');if(KN.e&&!a.includes(KN.e))a.push(KN.e);return a}
const KN={st:'off',t:0,spot:-1,tries:2,kt:0,rt:0,e:null,ft:0,path:[],relo:0},KSP=[],CORPSES=[],SPR=[],WAT=[];
const _h1=new V3(),_h2=new V3(),_h3=new V3();
const inCabin=(x,z)=>Math.abs(x)<2.72&&Math.abs(z)<2.2,groundY=(x,z)=>inCabin(x,z)?hy+.08:H(x,z);
const insideCabin=()=>Math.abs(HEADW.x)<2.72&&Math.abs(HEADW.z)<2.2&&RIG.position.y+GT.floorOff<hy+1.5;
function buildKnockSpots(){KSP.length=0;
 KSP.push({n:'the door',door:1,c:new V3(0,hy+1.03,2.35),out:new V3(0,0,1),side:new V3(1,0,0),w:1.24,h:2.1});
 ['the front window','the back window','the side window'].forEach((n,i)=>{const g=GLASS[i];KSP.push({n,gl:g,c:g.c,out:g.n,side:new V3(Math.abs(g.n.z),0,Math.abs(g.n.x)),w:g.w,h:g.h})})}
const spotOpen=s=>s.door?DOORA>.3:!s.gl.ok;
function standPos(s,out){const p=_h1.copy(s.c).addScaledVector(s.out,s.door?.6:.62);if(!s.door)p.addScaledVector(s.side,.72);p.y=H(p.x,p.z);return out.copy(p)}
function revealPos(s,out){const p=_h1.copy(s.c).addScaledVector(s.out,s.door?.42:.5);p.y=s.door?Math.max(H(p.x,p.z),hy-.05):s.c.y-s.h/2-.04;return out.copy(p)}

// ---- creatures ----------------------------------------------------------------
function newGhoul(x,z){const o=mkCreature(CT[0]);S.add(o.mesh);return Object.assign(o,{t:CT[0],s:1,hp:CT[0].hp,f:0,x,z,yaw:0,ph:rnd()*6,bt:rnd()*9,mvA:0,aw:0,cd:1,hc:0,bin:0,st:0,kx:0,kz:0,look:0,mode:'walk',kp:0,kind:'ghoul'})}
function placeE(e,y){e.mesh.position.set(e.x,y!=null?y:groundY(e.x,e.z),e.z);e.mesh.rotation.set(0,e.yaw,0)}
function faceTo(e,x,z,k){let da=Math.atan2(x-e.x,z-e.z)-e.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));e.yaw+=da*k}
function walkTo(e,x,z,v,dt){const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d<.05){e.mvA=lerp(e.mvA,0,dt*6);return true}const st=Math.min(d,v*dt);e.x+=dx/d*st;e.z+=dz/d*st;faceTo(e,x,z,Math.min(1,dt*6));
 e.mvA=lerp(e.mvA,Math.min(1,v/2.6),Math.min(1,dt*6));e.ph+=dt*v*2.4;return false}
function dropE(e){const i=E.indexOf(e);if(i>=0)E.splice(i,1)}
function freeE(e){dropE(e);rmE(e)}

// ---- the knocker ---------------------------------------------------------------------
function knockStart(){const ok=KSP.map((s,i)=>i).filter(i=>!spotOpen(KSP[i])&&i!==KN.spot);if(!ok.length){KN.st='wait';KN.t=6;return}
 KN.spot=ok[rnd()*ok.length|0];KN.tries=2;KN.rt=0;KN.kt=1.2+rnd();const s=KSP[KN.spot];standPos(s,_h2);
 // it comes out of the woods behind that wall (sensor lights out there will catch it)
 const a=Math.atan2(s.out.x,s.out.z)+(rnd()-.5)*1.2,r=24;if(!KN.e)KN.e=newGhoul(s.c.x+Math.sin(a)*r,s.c.z+Math.cos(a)*r);
 const e=KN.e;e.mode='walk';e.hp=CT[0].hp;KN.path=[[s.c.x+s.out.x*5+s.side.x*(rnd()-.5)*4,s.c.z+s.out.z*5+s.side.z*(rnd()-.5)*4],[_h2.x,_h2.z]];KN.st='approach'}
function knocker(dt){const e=KN.e,s=KSP[KN.spot];
 if(KN.st==='wait'){KN.t-=dt;if(KN.t<=0)knockStart();return}
 if(!e)return;e.bt+=dt;e.st=Math.max(0,e.st-dt);e.f=Math.max(0,e.f-dt*4);
 const out=!insideCabin(),pd=Math.hypot(HEADW.x-e.x,HEADW.z-e.z);
 if((KN.st==='approach'||KN.st==='knock')&&out&&pd<8){KN.st='hunt';e.mode='walk';if(!E.includes(e))E.push(e);snd.screech(e);INS=Math.min(100,INS+3)}
 if(KN.st==='approach'){const w=KN.path[0];if(walkTo(e,w[0],w[1],2.3,dt)){KN.path.shift();if(!KN.path.length){KN.st='knock';e.mode='knock';e.mvA=0}}placeE(e);animE(e,dt);return}
 if(KN.st==='knock'){KN.rt+=dt;KN.kt-=dt;faceTo(e,s.c.x,s.c.z,Math.min(1,dt*5));placeE(e);
  if(KN.kt<=0){KN.kt=2.2+rnd()*2.4-Math.min(1.2,night*.15);e.kseq=0;const p={x:s.c.x+s.out.x*.1,z:s.c.z+s.out.z*.1,y:s.c.y,ref:3};s.door?snd.knockDoor(p):snd.knockGlass(p);
   if(s.door)DOOR.position.z=2.35+.004;else s.gl.g.position.addScaledVector(s.out,-.004);if(rnd()<.3)setTimeout(()=>KN.st==='knock'&&snd.breath({x:e.x,z:e.z,y:H(e.x,e.z)+1.4}),1300);if(rnd()<.18)setTimeout(()=>KN.st==='knock'&&snd.scratch({x:s.c.x,z:s.c.z,y:s.c.y}),1600)}
  if(e.kseq!=null){e.kseq+=dt;e.kp=Math.max(0,1-Math.abs(((e.kseq%(s.door?.32:.27))/(s.door?.32:.27))-.5)*4);if(e.kseq>.95){e.kseq=null;e.kp=0;DOOR.position.z=2.35;for(const g of GLASS)g.g.position.copy(g.c)}}
  if(KN.rt>42){KN.st='wait';KN.t=4;e.mode='walk';freeE(e);KN.e=null;return}// it gets bored and goes round to another one
  animE(e,dt);return}
 // found out: it bursts in (crouched in the broken window a moment, then drops inside), or comes through the door
 if(KN.st==='enter'){KN.t-=dt;faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*3));placeE(e,e.by);animE(e,dt);
  if(KN.t<=0){if(s.door){KN.st='hunt';e.mode='walk';e.by=null}else{KN.st='leap';KN.t=0;e.lf=[e.x,e.by,e.z];_h2.copy(s.c).addScaledVector(s.out,-.95);e.lt=[_h2.x,hy+.08,_h2.z];snd.thump(e)}}return}
 if(KN.st==='leap'){KN.t+=dt;const k=Math.min(1,KN.t/.5),a=e.lf,b=e.lt;e.x=lerp(a[0],b[0],k);e.z=lerp(a[2],b[2],k);e.by=lerp(a[1],b[1],k)+Math.sin(Math.PI*k)*.3;placeE(e,e.by);animE(e,dt);
  if(k>=1){KN.st='hunt';e.mode='walk';e.by=null;e.cd=.5;snd.thump(e);buzz(0,.6,60);buzz(1,.6,60)}return}
 if(KN.st==='hunt'){if(!E.includes(e)){KN.e=null;KN.st='wait';KN.t=14+rnd()*10;return}
  e.cd-=dt;const gIn=inCabin(e.x,e.z),pIn=insideCabin();
  if(!gIn&&pIn&&DOORA<.3){KN.st='leave';KN.t=1.4;dropE(e);snd.giggle(e);msg('It slipped back into the dark');return}// you shut it out
  let tx=HEADW.x,tz=HEADW.z;
  if(gIn!==pIn){const atDoor=Math.abs(e.x)<.6&&e.z>1.45&&e.z<3.15;
   if(gIn){tx=0;tz=atDoor?3.3:1.75;if(atDoor&&DOORA<.3){doorTarget=1.6;doorFast=1;snd.doorBurst({x:0,z:2.35,y:hy+1})}}
   else if(atDoor){tx=0;tz=1.3}else if(e.z<2.65){tx=(e.x<0?-3.45:3.45);tz=3.1;if(Math.abs(e.x)>3.2&&e.z>2.5){tx=0}}else{tx=0;tz=3.05}}
  if(pd>1.0||tx!==HEADW.x)walkTo(e,tx,tz,2.6+.12*night,dt);else{e.mvA=lerp(e.mvA,0,dt*8);faceTo(e,HEADW.x,HEADW.z,Math.min(1,dt*8))}
  collide(e,.3,DOORA<.3);
  const reach=pd<1.15&&Math.abs(HEADW.y-(e.mesh.position.y+.7))<1.3&&(gIn===pIn||DOORA>.3&&Math.abs(e.x)<.7);
  if(e.aw===0&&e.cd<=0&&reach&&e.st<=0){e.aw=.001;snd.screech(e)}
  if(e.aw>0){e.aw+=dt;if(e.aw>=.45){e.aw=0;e.cd=1.2+rnd()*.4;if(reach)hurtP(15)}}
  e.mode=e.aw>0?'attack':'walk';placeE(e);animE(e,dt);return}
 if(KN.st==='leave'){KN.t-=dt;const a=Math.atan2(e.x,e.z);walkTo(e,e.x+Math.sin(a)*3,e.z+Math.cos(a)*3,3,dt);placeE(e);animE(e,dt);if(KN.t<=0){freeE(e);KN.e=null;KN.st='wait';KN.t=16+rnd()*10}}}
// you stabbed door/window i: was it the right one?
let pickCD=0;
function pickSpot(i){const s=KSP[i];if(pickCD>0||spotOpen(s)||!(KN.st==='knock'||KN.st==='wait'||KN.st==='approach'||KN.st==='cut'))return;pickCD=.9;const p={x:s.c.x,z:s.c.z,y:s.c.y};
 if(KN.st!=='knock'){snd.bang(p);return}
 if(i===KN.spot){const e=KN.e;revealPos(s,_h2);e.x=_h2.x;e.z=_h2.z;e.by=_h2.y;e.yaw=Math.atan2(-s.out.x,-s.out.z);e.mode=s.door?'reach':'climb';e.aw=0;e.cd=.7;e.hp=CT[0].hp;e.st=0;if(!E.includes(e))E.push(e);KN.st='enter';KN.t=s.door?.55:.85;
  if(s.door){DOORA=Math.max(DOORA,.01);doorTarget=1.6;doorFast=1;snd.doorBurst(p)}else smash(s.gl);snd.screech(e);INS=Math.min(100,INS+4);scareFx=.5;buzz(0,1,120);buzz(1,1,120);return}
 snd.bang(p);KN.tries--;const r=KSP[KN.spot];setTimeout(()=>{if(KN.st==='knock'||KN.st==='cut')snd.giggle({x:r.c.x+r.out.x*.6,z:r.c.z+r.out.z*.6,y:r.c.y})},700);
 if(KN.tries<=0)cutPower();else msg('Nothing there · 1 try left')}
function smash(g){if(!g.ok)return;g.ok=false;g.pane.visible=false;g.bars.visible=false;snd.shatter({x:g.c.x,z:g.c.z,y:g.c.y});
 for(let k=0;k<26;k++)emit(0,GLOW,g.c.x+(rnd()-.5)*g.w*.8*Math.abs(g.n.z||0)+(g.n.x?0:0),g.c.y+(rnd()-.5)*g.h*.8,g.c.z+(rnd()-.5)*g.w*.8*Math.abs(g.n.x||0),-g.n.x*rnd()*2.5+(rnd()-.5),rnd()*1.5,-g.n.z*rnd()*2.5+(rnd()-.5),.9,.025,_gc,0,2)}
const _gc=new COL(.5,.62,.6);
function cutPower(){GEN.on=false;KN.st='cut';if(KN.e){freeE(KN.e);KN.e=null}snd.genCut({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.5});snd.stinger();setTimeout(()=>snd.giggle({x:GEN.p.x,z:GEN.p.z-2,y:GEN.p.y+1.3}),2200);
 GENLAMP.material=mLampOff;msg('Something cut the power · fix the generator out back');buzz(0,.8,200);buzz(1,.8,200)}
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
 const cp={e,P,Q,cons,grab:-1,pin:-1,t:0,sleep:0,rev:null,revived:e.revived||0,acc,dump:-1};CORPSES.push(cp);e.mode='dead';return cp}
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
 for(const b of e.mesh.skeleton.bones)b.quaternion.identity();e.B.hips.position.y=e.hipY;E.push(e);CRAWL.push(e);snd.revive(e);INS=Math.min(100,INS+8);scareFx=.6;buzz(0,1,200);buzz(1,1,200);msg("It's still alive!")}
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
function nightFalls(){KN.st='wait';KN.t=10+rnd()*8;snd.stinger();msg('Night '+night+' · stay inside · listen')}
function dayBreaks(){KN.st='off';if(KN.e){freeE(KN.e);KN.e=null}for(const e of [...SPR])freeE(e);SPR.length=0;for(const w of WAT)S.remove(w.sp);WAT.length=0;
 for(const e of [...CRAWL]){freeE(e)}CRAWL.length=0;for(const g of GLASS)if(!g.ok){g.ok=true;g.pane.visible=g.bars.visible=true}if(!GEN.on)fixPower();msg('☀ Dawn · the windows are boarded up and fixed')}
function horrorReset(){dayBreaks();for(const cp of CORPSES)rmE(cp.e);CORPSES.length=0;INS=0;money=30;bodies=0;GEN.on=true;GENLAMP.material=mLampOn;doorTarget=0;DOORA=0;KN.st='off';KN.e=null}
function horror(dt){pickCD=Math.max(0,pickCD-dt);doorStep(dt);if(isN&&KN.st!=='off')knocker(dt);genStep();corpses(dt);crawlers(dt);sanity(dt);scareStep(dt);
 if(AC&&genG)genG.gain.value=lerp(genG.gain.value,GEN.on?.11:0,.05)}
