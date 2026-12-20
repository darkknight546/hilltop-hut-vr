'use strict';
// ================= working the cabin with your hands
// door: slide the barrel bolt (inside) back, then push the door open (it swings out) or pull it by the knob
// windows: slide the little bolt on the lower sash's bottom rail, then lift the sash by that rail
// grip near a thing to take hold of it; a hand that's holding something doesn't climb (GHOLD)
const HOLD=[null,null],DSIDE=[0,0],_ci=new V3(),_cj=new V3();
const DBX0=1.07,DBX1=1.17;// door bolt rod, door-local x: drawn back .. shot into the frame
const hingeA=p=>Math.atan2(p.z-2.35,p.x+.6),hingeR=p=>Math.hypot(p.z-2.35,p.x+.6),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
const doorPt=(x,y,z)=>{const v=DOOR.localToWorld(_cj.set(x,y,z));return {x:v.x,y:v.y,z:v.z,inside:1}};
let doorCT=0,rattleCD=0;
function grabAt(i){if(hold===i||HOLD[i])return;const hp=HG[i].position;DOOR.updateMatrixWorld(true);let best=null,bd=1e9;
 const cand=(d,lim,h)=>{if(d<lim&&d<bd){bd=d;best=h}};
 cand(DBOLT.localToWorld(_ci.set(0,0,-.03)).distanceTo(hp),.1,{k:'dbolt'});
 for(const z of[.085,-.085])cand(DOOR.localToWorld(_ci.set(1.03,.86,z)).distanceTo(hp)*1.1,.14,{k:'knob'});
 for(const W of WIN){W.g.updateMatrixWorld(true);cand(W.bo.localToWorld(_ci.set(0,0,-W.oz*.026)).distanceTo(hp),.09,{k:'wbolt',W});
  const lp=W.g.worldToLocal(_ci.copy(hp)),ry=W.by+W.lift;if(Math.abs(lp.x)<W.w/2-.02&&Math.abs(lp.z)<.17&&lp.y>ry-.1)cand(Math.abs(lp.y-ry)+.25*Math.abs(lp.z)+.02,.16,{k:'sash',W})}
 const gd=hp.distanceTo(GEN.hl);if(gd<.24)cand(gd+.05,.3,{k:'gen'});
 if(!best){grabBody(i);return}
 const H=HOLD[i]=best,p=HANDW[i];buzz(i,.3,25);
 if(H.k==='dbolt')H.off=DOOR.worldToLocal(_ci.copy(p)).x-DBOLT.position.x;
 else if(H.k==='knob'){H.off=wrapA(hingeA(p)-DR.a);DR.held=i}
 else if(H.k==='wbolt')H.off=H.W.g.worldToLocal(_ci.copy(p)).x-H.W.bo.position.x;
 else if(H.k==='sash')H.off=H.W.g.worldToLocal(_ci.copy(p)).y-H.W.lift;
 else if(H.k==='gen'){HOLD[i]=null;genPull(i)}}
function release(i){if(i<0||i>1)return;const H=HOLD[i];if(!H)return;if(H.k==='knob'&&DR.held===i)DR.held=-1;HOLD[i]=null}
// things follow the hand that holds them
function holdStep(dt){rattleCD=Math.max(0,rattleCD-dt);
 for(let i=0;i<2;i++){const H=HOLD[i];if(!H)continue;const h=IN.hand[i];if(!h.ok||h.grip<.4||!started||over){release(i);continue}const p=HANDW[i];
  if(H.k==='dbolt'){DOOR.updateMatrixWorld(true);const lp=DOOR.worldToLocal(_ci.copy(p)),top=DR.a<.02?DBX1:DBX0+.03,x=cl(lp.x-H.off,DBX0,top),nl=(x-DBX0)/(DBX1-DBX0);
   if((nl>.5)!==(DR.lk>.5)){snd.bolt(doorPt(1.12,.7,-.05),nl>.5);buzz(i,.6,40)}DR.lk=nl;if(lp.distanceTo(_cj.set(x,.7,-.075))>.3)release(i)}
  else if(H.k==='knob'){let t=wrapA(hingeA(p)-H.off);if(DR.lk>.5){if(t>.012&&rattleCD<=0){snd.rattle(doorPt(1.03,.86,0));rattleCD=.35;buzz(i,.5,40)}t=Math.min(t,.006)}
   t=cl(t,0,1.75);DR.v=lerp(DR.v,(t-DR.a)/Math.max(dt,1e-3),.5);DR.a=t;if(Math.abs(hingeR(p)-1.03)>.45||p.y<hy-.2||p.y>hy+1.9)release(i)}
  else if(H.k==='wbolt'){const W=H.W;W.g.updateMatrixWorld(true);const lp=W.g.worldToLocal(_ci.copy(p)),top=W.lift<.01?W.bx1:W.bx0+.012,x=cl(lp.x-H.off,W.bx0,top),nl=(x-W.bx0)/(W.bx1-W.bx0);
   if((nl>.5)!==(W.lk>.5)){snd.bolt(Object.assign({inside:1},W.bo.getWorldPosition(_cj)),nl>.5);buzz(i,.5,35)}W.lk=nl;if(Math.abs(lp.y-(W.by+W.lift))>.25||Math.abs(lp.z)>.3)release(i)}
  else if(H.k==='sash'){const W=H.W;W.g.updateMatrixWorld(true);const lp=W.g.worldToLocal(_ci.copy(p));let l=lp.y-H.off;
   if(W.lk>.5){if(l>.01&&W.rcd<=0){snd.rattle({x:W.c.x,y:W.c.y,z:W.c.z,inside:1});W.rcd=.4;buzz(i,.45,40)}l=Math.min(l,.004)}l=cl(l,0,W.max);
   if(Math.abs(l-W.lift)>.003&&W.scd<=0){snd.sash({x:W.c.x,y:W.c.y,z:W.c.z,inside:1});W.scd=.3}W.lift=l;if(Math.abs(lp.x)>W.w/2+.25||Math.abs(lp.z)>.35)release(i)}}
 for(let i=0;i<2;i++)GHOLD[i]=!!HOLD[i]||GPULL.h===i||CORPSES.some(c=>c.grab===i)}
// an open hand pressed into the unbolted door shoves it (inside: open, outside: shut)
const HPREV=[new V3(),new V3()];
function pushDoor(i,dt){if(DR.lk>.5||HOLD[i]||!IN.hand[i].ok){DSIDE[i]=0;return}const p=HANDW[i],r=hingeR(p),av=wrapA(hingeA(p)-hingeA(HPREV[i]))/Math.max(dt,1e-3);
 if(r<.1||r>1.24||p.y<hy+.06||p.y>hy+2.08){DSIDE[i]=0;return}
 const da=wrapA(hingeA(p)-DR.a);if(Math.abs(da)>1.1){DSIDE[i]=0;return}
 const w=r*Math.sin(da),dc=.088;if(Math.abs(w)>=dc){DSIDE[i]=w<0?-1:1;return}const sd=DSIDE[i];if(!sd)return;
 let dA=wrapA(hingeA(p)+(sd<0?1:-1)*Math.asin(Math.min(1,dc/r))-DR.a);if(sd<0?dA<=0:dA>=0)return;
 dA=cl(dA,-7*dt,7*dt);DR.a=cl(DR.a+dA,0,1.75);DR.v=sd<0?cl(av,0,7):cl(av,-7,0);if(Math.abs(dA)>.004)buzz(i,.12,15)}// a moving hand throws it; a still one just stops it
// door swing + window sashes, every frame
function doorStep(dt){doorCT=Math.max(0,doorCT-dt);const a0=DR.a;
 if(DR.held<0){for(let i=0;i<2;i++)pushDoor(i,dt);DR.a+=DR.v*dt;DR.v*=Math.exp(-2.4*dt)}
 if(DR.a>1.75){DR.a=1.75;DR.v=-Math.abs(DR.v)*.2}
 if(DR.a<=0){if(DR.v<-1.4&&doorCT<=0){snd.slam(doorPt(.6,1,0));doorCT=.4;buzz(0,.4,60);buzz(1,.4,60)}DR.a=0;DR.v=Math.max(0,DR.v)}
 if(DR.held<0&&DR.a>0&&DR.a<.06&&Math.abs(DR.v)<.6&&!DSIDE.some((sd,i)=>sd>0&&hingeR(HANDW[i])<1.3)){if(DR.a>.01)snd.bolt(doorPt(1.1,.86,0),0);DR.a=0;DR.v=0}// it clicks shut
 if(DR.lk>.5){DR.a=Math.min(DR.a,.006);if(DR.v>0)DR.v=0}
 if(Math.abs(DR.a-a0)/Math.max(dt,1e-3)>.45&&doorCT<=0){doorCT=.7+rnd()*.5;snd.creak(doorPt(.1,1.5,0))}
 DOOR.rotation.y=-DR.a;DOORA=DR.a;DBOLT.position.x=lerp(DBX0,DBX1,DR.lk);
 let o=DR.a>.3?2:0;
 for(const W of WIN){W.rcd=Math.max(0,(W.rcd||0)-dt);W.scd=Math.max(0,(W.scd||0)-dt);if(W.slam){W.lk=0;W.lift=Math.min(W.max,W.lift+dt*5);if(W.lift>=W.max)W.slam=0}
  W.lo.position.y=W.lift;W.bo.position.x=lerp(W.bx0,W.bx1,W.lk);if(W.lift>.08)o++}
 MUFF=Math.min(20000,900*Math.pow(2.3,o));HPREV[0].copy(HANDW[0]);HPREV[1].copy(HANDW[1])}// outside sounds get through better with things open
