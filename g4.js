'use strict';
// ================= game state
const P={x:0,z:9.6,hp:100},hutS={hp:100,max:100},DAY=60,NIGHT=60;
let gold=30,c=10,night=0,isN=false,q=0,sp=0,sd=1,kills=0,running=false,over=false,started=false,dmgFx=0,tcur=0,insF=0,rain=0,flash=0,doorO=false,hbT=0,ambT=4,dayL=1,booted=false,fno=0;
const E=[],Cp=[];
const C_ICH=lc(0x2a0904),C_ICH2=lc(0x1a1028),smokeC=new COL(),dustC=new COL(),_ic=new COL(),_fs=new COL(),_ev=new V3(),_ec=new COL();
const msg=t=>showMsg(t);
function spawn(){let t=CT[0],k=rnd();if(night>=3&&k<.25)t=CT[2];else if(night>=2&&k<.25+.05*night)t=CT[1];const o=mkCreature(t),a=rnd()*6.283;S.add(o.mesh);
const e=Object.assign(o,{t,s:t.s,hp:t.hp,f:0,x:Math.cos(a)*70,z:Math.sin(a)*70,cd:1,aw:0,sk:0,st:0,kx:0,kz:0,ph:rnd()*6,bt:rnd()*9,v:.85+rnd()*.3,mvA:0,look:0,ls:0,yaw:a+Math.PI,hc:0,fly:0,bin:0});
E.push(e);if(rnd()<.5)snd.grr(e)}
function rmE(e){S.remove(e.mesh);(POOL[e.t.n]||(POOL[e.t.n]=[])).push(e)}
function kill(e){E.splice(E.indexOf(e),1);Cp.push({e,t:0,dir:rnd()<.5?1:-1});gold+=e.t.g;kills++;snd.die(e);e.eyeOn=0}
function hit(e,d,dx,dz){e.hp-=d;e.f=1;e.st=.35;e.aw=0;const dd=Math.hypot(dx,dz)||1,kb=d>=4?7:4.5;e.kx=dx/dd*kb;e.kz=dz/dd*kb;snd.hit(e);
const y=e.mesh.position.y+e.hipY*e.sc+.25,ic=_ic.copy(e.t.fly?C_ICH2:C_ICH).multiplyScalar(.3+.7*dayL+.6*insF);
for(let i=0;i<10;i++)emit(0,GLOW,e.x,y,e.z,(rnd()-.5)*2.4+dx/dd*1.6,rnd()*2.4,(rnd()-.5)*2.4+dz/dd*1.6,.7,.09+rnd()*.06,ic,0,2);if(e.hp<=0)kill(e)}
function hurtP(d){P.hp-=d;dmgFx=1;snd.hurt();buzz(0,.9,150);buzz(1,.9,150)}
function buy(i){if(!running||over)return;
if(i==1){if(gold<20)return msg("Need 20 gold");if(hutS.hp>=hutS.max)return msg("The hut is fine");gold-=20;hutS.hp=Math.min(hutS.max,hutS.hp+40);msg("Hut repaired");snd.buy()}
if(i==2){const n=WD[wi+1];if(!n)return msg("Your blade is fully upgraded");if(gold<n.cost)return msg("Need "+n.cost+" gold");gold-=n.cost;wi++;setW();bInit=false;msg("Now wielding: "+n.n);snd.buy()}
if(i==3){if(gold<15)return msg("Need 15 gold");if(P.hp>=100)return msg("You're not hurt");gold-=15;P.hp=Math.min(100,P.hp+50);msg("Wounds bound");snd.buy()}}
function end(){over=true;running=false;showOver()}
function dawn(){E.forEach(rmE);E.length=0;Cp.forEach(o=>rmE(o.e));Cp.length=0;q=0;const b=15+night*5;gold+=b;hutS.hp=Math.min(hutS.max,hutS.hp+20);msg("☀ Dawn. The creatures flee. +"+b+" gold")}
function respawn(){RIG.position.set(0,H(0,9.6)-GT.floorOff,9.6);GT.vel.set(0,0,0);GT.init=false;worldPoses()}
function resetGame(){E.forEach(rmE);E.length=0;Cp.forEach(o=>rmE(o.e));Cp.length=0;gold=30;c=10;night=0;isN=false;q=0;kills=0;P.hp=100;hutS.hp=hutS.max;wi=0;setW();bInit=false;rain=0;over=false;running=true;respawn();clearSensors();msg('Day 1 · press A or X to draw your knife')}

// ================= per-frame update
const kdE=dt=>Math.pow(.02,dt);
function eyes(e){if(!e.eyeOn||(e.fr=(e.fr||0)+1)<3)return;const hm=e.B.head.matrixWorld,c=_ec.set(e.t.eye).convertSRGBToLinear(),k=(1.6+2.2*(1-dayL))*(e.t.fly?1.3:1);
for(const p of e.eyes){_ev.set(p[0],p[1],p[2]).applyMatrix4(hm);GLW.push(_ev.x,_ev.y,_ev.z,c.r*k,c.g*k,c.b*k,1,.05*e.s)}}
function world(dt){// time, weather, lights, ambience (also runs while paused, frozen time)
const th=isN?Math.PI+Math.PI*(c-DAY)/NIGHT:Math.PI*c/DAY;
TERU.uWet.value=lerp(TERU.uWet.value,rain>.3?1:0,dt*.08);AT.uWind.value=rain;
dayL=atmos(th,rain,flash,insF,P.x,P.z);AT.uTime.value=tcur;
C.getWorldPosition(sky.position);
const fl=1+.13*Math.sin(tcur*7.3)+.08*Math.sin(tcur*11.9+1)+.05*Math.sin(tcur*17.3+2);
FL.intensity=2.1*fl;FL.position.set(FX+.015*Math.sin(tcur*3.1),fy+.85+.015*Math.sin(tcur*4.3),FZ+.015*Math.sin(tcur*2.7));
HL.intensity=(1.15+1.0*(1-dayL))*(1+.07*Math.sin(tcur*6.1)+.04*Math.sin(tcur*9.7+1.3));
const ex=lerp(2.15,1.0,dayL)+insF*.5*dayL+insF*.15;R.toneMappingExposure=lerp(R.toneMappingExposure,ex,Math.min(1,dt*1.5));
smokeC.setRGB(.66,.66,.65).multiplyScalar(.05+.95*dayL);dustC.copy(C_DUST).multiplyScalar(.15+.85*dayL);
if(rnd()<dt*30)emit(1,FLAME,FX+(rnd()-.5)*.36,fy+.14,FZ+(rnd()-.5)*.36,(rnd()-.5)*.2,.8+rnd()*.6,(rnd()-.5)*.2,.45+rnd()*.3,.3+rnd()*.2,CFL[0],-.4,1);
if(rnd()<dt*5)emit(1,SPARK,FX+(rnd()-.5)*.3,fy+.35,FZ+(rnd()-.5)*.3,(rnd()-.5)*.7,1.5+rnd()*1.5,(rnd()-.5)*.7,1.1+rnd(),.035,C_EMB,0,0);
if(rnd()<dt*6)emit(0,SMOKE,FX+(rnd()-.5)*.2,fy+1.1,FZ+(rnd()-.5)*.2,(rnd()-.5)*.3+.25,.8,(rnd()-.5)*.3,3.2,.55,_fs.copy(smokeC).lerp(_ic.setRGB(.25,.12,.05),.5*(1-dayL)),3.5);
if(rnd()<dt*16)emit(1,FLAME,HEARTH.x+(rnd()-.5)*.18,HEARTH.y+.04,HEARTH.z+(rnd()-.5)*.35,0,.55+rnd()*.4,0,.45,.28+rnd()*.1,CFL[0],-.5,1);
if(rnd()<dt*4)emit(0,SMOKE,-2.8,hy+6.95,.6,.45,1.1,.1,4.5,.8,smokeC,3);
updPT(dt);updRain(dt,rain,P.x,P.z);
if(AC){LST();insA=insF;wg.gain.value=(.03+.018*Math.sin(tcur*.4)+.01*Math.sin(tcur*1.3))*(1-.75*insF)*(1+rain);lg.gain.value=(1-dayL)*.011*(1-.8*insF)*(1-rain);rg.gain.value=rain*.07*(1-.55*insF);
fireG.gain.value=.05+.03*Math.sin(tcur*7);if(running){ambT-=dt;if(ambT<=0){ambT=4+rnd()*9;const a=rnd()*6.28,r=25+rnd()*40,p={x:P.x+Math.cos(a)*r,z:P.z+Math.sin(a)*r,y:H(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r)+6};
if(dayL>.5&&rain<.3)snd.bird(p);else if(dayL<.3){if(rnd()<.15)snd.howl({x:P.x+Math.cos(a)*90,z:P.z+Math.sin(a)*90,y:10});else if(rnd()<.6)snd.owl(p)}}if(rnd()<dt*5)snd.crack()}}}
function upd(dt){tcur+=dt;c+=dt;
if(!isN&&c>=DAY){isN=true;night++;q=4+night*4;sd=(NIGHT-12)/q;sp=3;msg("🌙 Night "+night+" falls. Defend the hut!")}
if(isN&&c>=DAY+NIGHT){isN=false;c=0;dawn()}
const feet=RIG.position.y+GT.floorOff,ins=Math.abs(HEADW.x)<2.72&&Math.abs(HEADW.z)<2.2&&feet<hy+1.5;insF=lerp(insF,ins?1:0,Math.min(1,dt*4));
rain+=((isN&&night%2==0?1:0)-rain)*Math.min(1,dt*.2);flash=Math.max(0,flash-dt*3);if(rain>.6&&rnd()<dt*.06){flash=1;setTimeout(snd.thunder,500+rnd()*1500)}
const dop=Math.hypot(P.x,P.z-2.5)<2.6&&feet<hy+1.5;if(dop!==doorO){doorO=dop;snd.creak()}DOOR.rotation.y=lerp(DOOR.rotation.y,dop?1.6:0,Math.min(1,dt*3));
if(!isN)P.hp=Math.min(100,P.hp+.8*dt);
if(isN&&q>0){sp-=dt;if(sp<=0){spawn();q--;sp=sd*(.6+rnd()*.8)}}
// enemies chase you (or batter the hut); they can't reach you up on the roof, but wraiths float up after you
const kd=kdE(dt);
for(const e of E){e.bt+=dt;e.st=Math.max(0,e.st-dt);e.sk=Math.max(0,e.sk-dt);e.cd-=dt;e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=kd;e.kz*=kd;
const pd=Math.hypot(P.x-e.x,P.z-e.z),up=feet-H(e.x,e.z),canReach=e.t.fly?up<3.4:up<.8+.3*e.s,tp=pd<11&&!ins&&canReach,tx=tp?P.x:0,tz=tp?P.z:0,dx=tx-e.x,dz=tz-e.z,dd=Math.hypot(dx,dz)||1;
const hdist=Math.hypot(Math.max(Math.abs(e.x)-3.05,0),Math.max(Math.abs(e.z)-2.6,0)),reach=tp?pd<1.05+e.s*.45:hdist<.55+e.s*.35;let moving=0;
if(e.st<=0&&e.aw===0){if(!reach){moving=e.t.sp*e.v;e.x+=dx/dd*moving*dt;e.z+=dz/dd*moving*dt}else if(e.cd<=0)e.aw=.001}
if(e.aw>0&&e.st<=0){e.aw+=dt;if(e.aw>=.5){e.aw=0;e.cd=1.15+rnd()*.3;e.sk=.25;if(tp){if(pd<1.7+e.s*.45)hurtP(e.t.dm)}else{hutS.hp-=e.t.dm*.8;snd.thud(e);for(let i=0;i<4;i++)emit(0,SMOKE,e.x*.88,hy+.6+rnd(),e.z*.88,(rnd()-.5)*.6,.4,(rnd()-.5)*.6,1.4,.45,dustC,2.2)}}}
for(const o of E){if(o===e)continue;const ax=e.x-o.x,az=e.z-o.z,ad=Math.hypot(ax,az),mn=(e.s+o.s)*.42;if(ad<mn&&ad>.001){e.x+=ax/ad*(mn-ad)*.5;e.z+=az/ad*(mn-ad)*.5}}
collide(e,.32*e.s,true);
e.mvA=lerp(e.mvA,moving?Math.min(1,moving/2.6):0,Math.min(1,dt*6));e.ph+=dt*moving*2.3/e.s;
const sn=Math.sin(e.ph);if(moving&&!e.t.fly&&sn*e.ls<0&&pd<18)snd.estep(e);e.ls=sn;if(pd<22&&rnd()<dt*.12)snd.grr(e);
const ty=Math.atan2(dx,dz);let da=ty-e.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));e.yaw+=da*Math.min(1,dt*7);
let la=Math.atan2(P.x-e.x,P.z-e.z)-e.yaw;e.look=Math.atan2(Math.sin(la),Math.cos(la));
if(e.t.fly)e.fly=lerp(e.fly,tp?cl(up-.4,0,2.8):0,Math.min(1,dt*1.5));
e.mesh.position.set(e.x,H(e.x,e.z)+(e.t.fly?.12+e.fly:0),e.z);e.mesh.rotation.y=e.yaw;
e.f=Math.max(0,e.f-dt*4);const bm=e.mats[0];if(e.t.fly)bm.emissive.setRGB(.004+e.f*.18,.003+e.f*.03,.009);else bm.emissive.setRGB(e.f*.16,e.f*.02,0);
animE(e,dt);eyes(e)}
for(let i=Cp.length-1;i>=0;i--){const o=Cp[i],e=o.e;o.t+=dt;
if(e.t.fly){const k=Math.max(.01,1-o.t/1.2);e.mesh.scale.setScalar(k);if(rnd()<.5)emit(0,SMOKE,e.x,e.mesh.position.y+1,e.z,(rnd()-.5),.6,(rnd()-.5),1.5,.6,C_ICH2,2);if(o.t>1.3){rmE(e);Cp.splice(i,1)}continue}
const f2=Math.min(1,o.t/.65),ef=f2*f2;e.mesh.rotation.x=o.dir*1.42*ef;e.mvA=0;e.aw=0;e.sk=0;e.st=0;animE(e,dt);
const B=e.B;B.thighL.rotation.x=B.thighR.rotation.x=-.5*f2;B.shinL.rotation.x=B.shinR.rotation.x=.7*f2;B.armL.rotation.x=B.armR.rotation.x=-o.dir*1.3*f2;B.spine.rotation.x=.1;B.head.rotation.x=.4*f2;
e.mesh.position.y=H(e.x,e.z)-(o.t>6?(o.t-6)*.3:0)+.08*f2;if(o.t>9.5){rmE(e);Cp.splice(i,1)}}
if(P.hp<=0){P.hp=100;respawn();gold=Math.floor(gold/2);msg("You were knocked out! Lost half your gold")}
if(hutS.hp<=0)end();
dmgFx=Math.max(0,dmgFx-dt*1.5);
if(AC){hbT-=dt;if(P.hp<35&&hbT<=0){hbT=.45+.7*P.hp/35;tn(65,38,.4,.14);tn(58,35,.28,.12,'sine',null,.17);buzz(0,.25,40)}}}

// ================= main loop (the headset drives it while in VR)
let lastT=-1,pvA=0;
function preview(dt){pvA+=dt*.04;const r=15,x=Math.sin(pvA)*r,z=Math.cos(pvA)*r+2;RIG.position.set(x,H(x,z)+2.2,z);RIG.quaternion.identity();C.position.set(0,0,0);C.lookAt(0,hy+1.6,0);
P.x=x;P.z=z;HEADW.copy(RIG.position);C.getWorldQuaternion(HEADQ)}
function simFrame(dt){readInput(null);playerStep(dt);if(running&&!over)upd(dt);else tcur+=dt;world(dt);combat(dt);drawWrist()}
function frame(t,xf){const dt=lastT<0?.014:Math.min(Math.max((t-lastT)/1000,.001),.05);lastT=t;if(!booted)return;
const vr=XRS.on||SIM.on;
if(vr){readInput(xf);playerStep(dt)}else preview(dt);
if(running&&!over)upd(dt);else tcur+=dt;
world(dt);if(vr){combat(dt);drawWrist();C.position.copy(IN.hp);C.quaternion.copy(IN.hq)}
cullAll();if(!key.shadow.autoUpdate)key.shadow.needsUpdate=(fno%3===0);fno++;
syncUI();retroRender()}

// ================= boot
async function boot(){const st=t=>setT($('st'),t),tick=()=>new Promise(r=>setTimeout(r,30));
st('Shaping the land…');await tick();buildTerrain();
st('Growing grass…');await tick();buildGrass();grassQ();
st('Growing the forest…');await tick();buildTrees();
st('Building the cabin…');await tick();buildHut();buildCampfire();buildPhys();
st('Forging your knife…');await tick();buildVM();setW();
st('Sculpting creatures and hands…');await Promise.all(CT.map(loadC).concat([loadRig()]));addHands();
await new Promise(r=>{const t0=performance.now(),ck=()=>{if(texReady||performance.now()-t0>25000)r();else{st('Loading textures… '+Math.round(texDone/Math.max(1,texTot)*100)+'%');setTimeout(ck,120)}};ck()});
st('Preparing shaders…');await tick();
ENVT=makeEnv();for(const m of VMET){m.envMap=ENVT;m.needsUpdate=true}
preview(0);world(0);drawWrist();showMsg(' ');openMenu('main');
// compile every shader variant up front (creatures + their shadows, rain, all blades, hands, panels)
VM.position.set(0,hy+1.4,7);HANDL.position.set(.4,hy+1.4,7);
const dummies=CT.map((t,i)=>{const o=mkCreature(t);o.mesh.position.set((i-1)*.8,hy+.1,6.5);S.add(o.mesh);return o});rLines.visible=true;equip(1);for(const w of WPN)w.visible=true;key.shadow.needsUpdate=true;
const dsen=mkSensor(),dsen2=mkSensor();dsen.g.position.set(.6,hy,6.2);dsen2.g.position.set(-.6,hy,6.2);dsen2.l.material=mLensOn;dsen2.sp.visible=true;S.add(dsen.g,dsen2.g);GHOST.visible=true;GHOST.position.set(0,hy,6);SLIGHT.intensity=.5;SLIGHT.position.set(0,hy+.6,6);for(const r of RAYS)r.m.visible=r.d.visible=true;
C.lookAt(0,hy+1,6.5);cullAll();try{R.compile(S,C);R.compile(SUI,C);R.compile(BLS,BLC);retroRender()}catch(e){}
rLines.visible=false;setW();equip(-1);dummies.forEach(rmE);S.remove(dsen.g,dsen2.g);GHOST.visible=false;SLIGHT.intensity=0;for(const r of RAYS)r.m.visible=r.d.visible=false;closeMenu();msgT=0;MSG.m.visible=false;
booted=true;
let ok=false;try{ok=!!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'))}catch(e){}
if(ok){st('Put on your headset, stand in a clear space, then:');$('vr').style.display='inline-block';$('vr').onclick=enterVR}
else st(window.isSecureContext===false?'This page needs https to use VR.':'This is a VR game. Open this page in the Meta Quest browser on your headset to play.')}
addEventListener('resize',()=>{if(XRS.on)return;C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
R.setAnimationLoop(frame);boot();
