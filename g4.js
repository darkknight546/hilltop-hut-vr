'use strict';
// ================= game state
const P={x:0,z:9.6,hp:100},DAY=75,NIGHT=210;
let c=10,night=0,isN=false,running=false,over=false,started=false,dmgFx=0,tcur=0,insF=0,rain=0,flash=0,hbT=0,ambT=4,dayL=1,booted=false,fno=0,overWhy='';
const E=[],C_ICH=lc(0x2a0904),smokeC=new COL(),dustC=new COL(),_ic=new COL(),_fs=new COL(),_ev=new V3(),_bulbC=new COL(1,.86,.62),_fireC=new COL(1,.48,.19),_hl=new V3();
const msg=t=>showMsg(t);
function rmE(e){if(e.mesh.parent)e.mesh.parent.remove(e.mesh);(POOL[e.t.n]||(POOL[e.t.n]=[])).push(e)}
// knife hits: grey ones go down (ragdoll), pale things burst into smoke
function hit(e,d,dx,dz){if(e.kind==='pale'){hitPale(e);return}e.hp-=d;e.f=1;e.st=.3;e.aw=0;snd.hit(e);
 const dd=Math.hypot(dx,dz)||1,y=e.mesh.position.y+(e.mode==='crawl'?.25:e.mode==='climb'?.7:1.1),ic=_ic.copy(C_ICH).multiplyScalar(.3+.7*dayL+.6*insF);
 for(let i=0;i<12;i++)emit(0,GLOW,e.x,y,e.z,(rnd()-.5)*2.4+dx/dd*1.6,rnd()*2.4,(rnd()-.5)*2.4+dz/dd*1.6,.7,.09+rnd()*.06,ic,0,2);
 if(e.hp<=0){snd.die(e);const k=CRAWL.indexOf(e);if(k>=0)CRAWL.splice(k,1);if(KN.e===e){KN.e=null;KN.st='wait';KN.t=15+rnd()*10}ragdoll(e,dx/dd*2.2,dz/dd*2.2);
  msg(e.revived?'Dead. For real this time.':'Got it · drag the body to the dumpster out back')}}
function hurtP(d){if(!running||over)return;P.hp-=d;dmgFx=1;snd.hurt();buzz(0,.9,150);buzz(1,.9,150);if(P.hp<=0){P.hp=0;end('YOU DIED')}}
function buy(i){if(!running||over)return;
 if(i==3){if(money<15)return msg('Need $15');if(P.hp>=100)return msg("You're not hurt");money-=15;P.hp=Math.min(100,P.hp+50);msg('Wounds bound');snd.buy()}}
function end(why){if(over)return;overWhy=why||'YOU DIED';over=true;running=false;showOver()}
function respawn(){RIG.position.set(0,H(0,9.6)-GT.floorOff,9.6);GT.vel.set(0,0,0);GT.init=false;worldPoses()}
function resetGame(){for(const e of [...E])rmE(e);E.length=0;horrorReset();c=10;night=0;isN=false;P.hp=100;wi=0;setW();bInit=false;rain=0;over=false;running=true;respawn();clearSensors();msg('Day 1 · press A or X to draw your knife')}

// ================= world: time of day, weather, lights, ambience (also runs while paused, frozen time)
const _jsD=new V3();
function world(dt){const th=isN?Math.PI+Math.PI*(c-DAY)/NIGHT:Math.PI*c/DAY;
TERU.uWet.value=lerp(TERU.uWet.value,rain>.3?1:0,dt*.08);AT.uWind.value=rain;
dayL=atmos(th,rain,flash,insF,P.x,P.z);AT.uTime.value=tcur;
C.getWorldPosition(sky.position);
const fl=1+.13*Math.sin(tcur*7.3)+.08*Math.sin(tcur*11.9+1)+.05*Math.sin(tcur*17.3+2);
FL.intensity=2.1*fl;FL.position.set(FX+.015*Math.sin(tcur*3.1),fy+.85+.015*Math.sin(tcur*4.3),FZ+.015*Math.sin(tcur*2.7));
// cabin light: an electric bulb on the generator; with the power cut only the hearth glows
const glow=LANT.children[1];
if(GEN.on){const bz=INS>65&&rnd()<.02?.25:1;HL.position.set(-1.3,2.32,.2);HL.color.copy(_bulbC);HL.intensity=(1.0+.5*(1-dayL))*(1+.025*Math.sin(tcur*120))*bz;glow.material.color.setRGB(2.4*bz,2.0*bz,1.35*bz)}
else{HL.position.set(-2.05,.65,.6);HL.color.copy(_fireC);HL.intensity=(.45+.35*(1-dayL))*fl;glow.material.color.setRGB(.04,.035,.03)}
if(JS.e){HUT.worldToLocal(HL.position.copy(HEADW).add(_jsD.set(0,.22,-.16).applyQuaternion(HEADQ)));HL.color.setRGB(1,.93,.86);HL.intensity=1.3;glow.material.color.setRGB(.04,.035,.03)}// the cabin bulb dies; a hard light on the face in front of you
const ex=lerp(2.15,1.0,dayL)+insF*.5*dayL+insF*.15;R.toneMappingExposure=lerp(R.toneMappingExposure,ex,Math.min(1,dt*1.5));
smokeC.setRGB(.66,.66,.65).multiplyScalar(.05+.95*dayL);dustC.copy(C_DUST).multiplyScalar(.15+.85*dayL);
if(rnd()<dt*30)emit(1,FLAME,FX+(rnd()-.5)*.36,fy+.14,FZ+(rnd()-.5)*.36,(rnd()-.5)*.2,.8+rnd()*.6,(rnd()-.5)*.2,.45+rnd()*.3,.3+rnd()*.2,CFL[0],-.4,1);
if(rnd()<dt*5)emit(1,SPARK,FX+(rnd()-.5)*.3,fy+.35,FZ+(rnd()-.5)*.3,(rnd()-.5)*.7,1.5+rnd()*1.5,(rnd()-.5)*.7,1.1+rnd(),.035,C_EMB,0,0);
if(rnd()<dt*6)emit(0,SMOKE,FX+(rnd()-.5)*.2,fy+1.1,FZ+(rnd()-.5)*.2,(rnd()-.5)*.3+.25,.8,(rnd()-.5)*.3,3.2,.55,_fs.copy(smokeC).lerp(_ic.setRGB(.25,.12,.05),.5*(1-dayL)),3.5);
if(rnd()<dt*16)emit(1,FLAME,HEARTH.x+(rnd()-.5)*.18,HEARTH.y+.04,HEARTH.z+(rnd()-.5)*.35,0,.55+rnd()*.4,0,.45,.28+rnd()*.1,CFL[0],-.5,1);
if(rnd()<dt*4)emit(0,SMOKE,-2.8,hy+6.95,.6,.45,1.1,.1,4.5,.8,smokeC,3);
if(GEN.on&&rnd()<dt*3)emit(0,SMOKE,GEN.p.x-.46,GEN.p.y+.6,GEN.p.z+.16,(rnd()-.5)*.1,.35,(rnd()-.5)*.1,1.6,.18,smokeC,1.5);
updPT(dt);updRain(dt,rain,P.x,P.z);
if(AC){LST();insA=insF;wg.gain.value=(.03+.018*Math.sin(tcur*.4)+.01*Math.sin(tcur*1.3))*(1-.75*insF)*(1+rain);lg.gain.value=(1-dayL)*.011*(1-.8*insF)*(1-rain);rg.gain.value=rain*.07*(1-.55*insF);
fireG.gain.value=.05+.03*Math.sin(tcur*7);if(running){ambT-=dt;if(ambT<=0){ambT=4+rnd()*9;const a=rnd()*6.28,r=25+rnd()*40,p={x:P.x+Math.cos(a)*r,z:P.z+Math.sin(a)*r,y:H(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r)+6};
if(dayL>.5){if(rnd()<.5)snd.crow(p)}else if(dayL<.3){if(rnd()<.15)snd.howl({x:P.x+Math.cos(a)*90,z:P.z+Math.sin(a)*90,y:10});else if(rnd()<.6)snd.owl(p)}}if(rnd()<dt*5)snd.crack()}}}
function upd(dt){tcur+=dt;c+=dt;
if(!isN&&c>=DAY){isN=true;night++;nightFalls()}
if(isN&&c>=DAY+NIGHT){isN=false;c=0;dayBreaks()}
const feet=RIG.position.y+GT.floorOff,ins=Math.abs(HEADW.x)<2.72&&Math.abs(HEADW.z)<2.2&&feet<hy+1.5;insF=lerp(insF,ins?1:0,Math.min(1,dt*4));
rain+=((isN&&night%2==0?1:0)-rain)*Math.min(1,dt*.2);flash=Math.max(0,flash-dt*3);if(rain>.6&&rnd()<dt*.06){flash=1;setTimeout(snd.thunder,500+rnd()*1500)}
if(!isN)P.hp=Math.min(100,P.hp+.6*dt);
horror(dt);
dmgFx=Math.max(0,dmgFx-dt*1.5);
if(AC&&INS<=55){hbT-=dt;if(P.hp<35&&hbT<=0){hbT=.45+.7*P.hp/35;snd.heart();buzz(0,.25,40)}}}

// ================= main loop (the headset drives it while in VR)
let lastT=-1,pvA=0;
function preview(dt){pvA+=dt*.04;const r=15,x=Math.sin(pvA)*r,z=Math.cos(pvA)*r+2;RIG.position.set(x,H(x,z)+2.2,z);RIG.quaternion.identity();C.position.set(0,0,0);C.lookAt(0,hy+1.6,0);
P.x=x;P.z=z;HEADW.copy(RIG.position);C.getWorldQuaternion(HEADQ)}
function simFrame(dt){readInput(null);playerStep(dt);if(running&&!over)upd(dt);else{tcur+=dt;doorStep(dt);scareStep(dt)}world(dt);combat(dt);drawWrist()}
function frame(t,xf){const dt=lastT<0?.014:Math.min(Math.max((t-lastT)/1000,.001),.05);lastT=t;if(!booted)return;
const vr=XRS.on||SIM.on;
if(vr){readInput(xf);playerStep(dt)}else preview(dt);
if(running&&!over)upd(dt);else{tcur+=dt;doorStep(dt);scareStep(dt)}
world(dt);if(vr){combat(dt);drawWrist();C.position.copy(IN.hp);C.quaternion.copy(IN.hq)}
cullAll();if(!key.shadow.autoUpdate)key.shadow.needsUpdate=(fno%3===0);fno++;
syncUI();retroRender()}

// ================= boot
async function boot(){const st=t=>setT($('st'),t),tick=()=>new Promise(r=>setTimeout(r,30));
st('Shaping the land…');await tick();buildTerrain();
st('Growing grass…');await tick();buildGrass();grassQ();
st('Growing the forest…');await tick();buildTrees();
st('Building the cabin…');await tick();buildHut();buildCampfire();buildYard();buildPhys();physYard();buildKnockSpots();
st('Finding your knife…');await tick();buildVM();setW();
st('Sculpting things in the dark…');await Promise.all(CT.map(loadC).concat([loadRig()]));addHands();
await new Promise(r=>{const t0=performance.now(),ck=()=>{if(texReady||performance.now()-t0>25000)r();else{st('Loading textures… '+Math.round(texDone/Math.max(1,texTot)*100)+'%');setTimeout(ck,120)}};ck()});
st('Preparing shaders…');await tick();
ENVT=makeEnv();for(const m of VMET){m.envMap=ENVT;m.needsUpdate=true}
preview(0);world(0);drawWrist();showMsg(' ');openMenu('main');
// compile every shader variant up front (creatures + their shadows, rain, blade, hands, panels, sensors, watchers, glass)
VM.position.set(0,hy+1.4,7);HANDL.position.set(.4,hy+1.4,7);
const dummies=CT.map((t,i)=>{const o=mkCreature(t);o.mesh.position.set((i-1)*.8,hy+.1,6.5);S.add(o.mesh);return o});rLines.visible=true;equip(1);for(const w of WPN)w.visible=true;key.shadow.needsUpdate=true;
const dsen=mkSensor(),dsen2=mkSensor();dsen.g.position.set(.6,hy,6.2);dsen2.g.position.set(-.6,hy,6.2);dsen2.l.material=mLensOn;dsen2.sp.visible=true;S.add(dsen.g,dsen2.g);GHOST.visible=true;GHOST.position.set(0,hy,6);SLIGHT.intensity=.5;SLIGHT.position.set(0,hy+.6,6);for(const r of RAYS)r.m.visible=r.d.visible=true;
const wsp=new THREE.Sprite(mWat);wsp.position.set(0,hy+1,6);S.add(wsp);
C.lookAt(0,hy+1,6.5);cullAll();try{R.compile(S,C);R.compile(SUI,C);R.compile(BLS,BLC);retroRender()}catch(e){}
rLines.visible=false;setW();equip(-1);dummies.forEach(rmE);S.remove(dsen.g,dsen2.g,wsp);GHOST.visible=false;SLIGHT.intensity=0;for(const r of RAYS)r.m.visible=r.d.visible=false;closeMenu();msgT=0;MSG.m.visible=false;
booted=true;
let ok=false;try{ok=!!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'))}catch(e){}
if(ok){st('Put on your headset, stand in a clear space, then:');$('vr').style.display='inline-block';$('vr').onclick=enterVR}
else st(window.isSecureContext===false?'This page needs https to use VR.':'This is a VR game. Open this page in the Meta Quest browser on your headset to play.')}
addEventListener('resize',()=>{if(XRS.on)return;C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
R.setAnimationLoop(frame);boot();
