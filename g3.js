'use strict';
// ================= geometry helpers
const lath=(pts,seg,ps,pl)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(p[0],.001),p[1])),seg||12,ps||0,pl||Math.PI*2);
function capG(r0,r1,len,bul,bp,seg){const pts=[[.001,-len-r1*.8],[r1*.62,-len-r1*.6],[r1*.93,-len-r1*.22]],N=9;
for(let i=N;i>=0;i--){const t=i/N;pts.push([lerp(r0,r1,t)+bul*Math.pow(Math.max(0,Math.sin(Math.PI*cl((t-bp)*1.6+.5,0,1))),2),-len*t])}
pts.push([r0*.93,r0*.22],[r0*.62,r0*.6],[.001,r0*.8]);return lath(pts,seg||10)}
const sphG=(r,sx,sy,sz,ws,hs)=>{const g=new THREE.SphereGeometry(r,ws||12,hs||9);g.scale(sx||1,sy||1,sz||1);return g};

// ================= creatures: sculpted single-skin meshes (c/*.bin) with smooth skin weights
// the knocker (grey, hollow-eyed, starved) and the pale thing that sprints out of the dark
const CT=[{n:'ghoul',hp:4,sp:2.6,dm:14,s:1,eye:0,tint:'vec3(.74,.84,.98)'},{n:'pale',hp:1,sp:9,dm:6,s:1,eye:0,tint:'vec3(.9,.94,.98)'}];
const TPL={},CMU={uSkin:{value:TX.skin}};let ENVT=null;
// ---- PS1-era horror look (low-poly, faceted, chunky nearest-filtered grime texels, 15-bit colour with ordered dither)
const GRIME=(()=>{const N=64,d=new Uint8Array(N*N*4),h=(x,y,s)=>{const v=Math.sin(((x%N+N)%N)*127.1+((y%N+N)%N)*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
const vn=(x,y,f,s)=>{const X=x*f/N,Y=y*f/N,x0=Math.floor(X),y0=Math.floor(Y),tx=X-x0,ty=Y-y0,w=v=>v*N/f,g=(i,j)=>h(w((x0+i)%f),w((y0+j)%f),s),u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
return (g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v};
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,g=.5*vn(x,y,4,1)+.3*vn(x,y,8,2)+.2*vn(x,y,32,3),bl=vn(x,y,16,7)*.6+vn(x,y,32,9)*.4;
d[i]=Math.round(Math.min(1,Math.max(0,(g-.2)*1.6))*5)/5*255;d[i+1]=bl>.74?255:bl>.69?110:0;d[i+2]=h(x,y,11)*255;d[i+3]=255}
const t=new THREE.DataTexture(d,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapNearestFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
// sc: texel density (texture repeats per metre), sat: colour kept, blood: splatter strength, cold: sickly tint
function ps1Mat(p,key,sc,sat,blood,tint,extra){const U={uGr:{value:GRIME}};return MS(Object.assign({vertexColors:true,roughness:1,metalness:0},p),{key,uni:U,
vh:'attribute vec4 aM;varying vec4 vM;varying vec3 vOP;varying vec3 vON;',fh:'varying vec4 vM;varying vec3 vOP;varying vec3 vON;uniform sampler2D uGr;',
vs:s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;vOP=position;vON=normal;')},
fs:s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`vec3 an=abs(vON);vec2 tp=an.x>an.y&&an.x>an.z?vOP.zy:(an.y>an.z?vOP.xz:vOP.xy);vec4 gr=texture2D(uGr,tp*${sc});
vec3 vc=pow(vColor,vec3(2.2));float lu=dot(vc,vec3(.3,.59,.11));vc=mix(vec3(lu),vc,${sat})*${tint};vc*=.62+.55*gr.r;vc=mix(vc,vec3(.075,.01,.006),gr.g*${blood});${extra||''}
diffuseColor.rgb*=vc;`)}})}
function cMat(fly,tint,k){const m=ps1Mat({skinning:true,emissive:fly?lc(0x07050f):new COL(0,0,0)},'crt'+(fly?'f':'')+(k||''),'2.2','.55',fly?'.3':'.6',tint||'vec3(.95,.97,.86)');
m.onBeforeCompile=(f=>s=>{f(s);s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(1.,vM.y,vM.x);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.x*.7;')})(m.onBeforeCompile);return m}
// weapons are merged into the creature mesh, rigidly bound to the right hand
function wpnParts(n,G){const o=[],T=(g,x,y,z)=>{g=g.index?g.toNonIndexed():g;g.translate(G[0]+(x||0),G[1]+(y||0),G[2]+(z||0));return g};
if(n==='goblin'){o.push([T(new THREE.CylinderGeometry(.0115,.0125,.095,8).rotateX(Math.PI/2)),0x3a2a1c,0,.8],[T(boxG(.012,.048,.014,1),0,0,.052),0x55524d,.9,.45],
[T(bladeG(.2,.03,.024,.05,.004,0).rotateY(Math.PI),0,0,.058),0x7c7a74,.9,.42])}
if(n==='orc'){o.push([T(new THREE.CylinderGeometry(.022,.02,.36,8).rotateX(Math.PI/2),0,0,.06),0x3a2a1c,0,.85],[T(lath([[.04,0],[.066,.12],[.086,.28],[.08,.38],[.02,.45]],12).rotateX(Math.PI/2),0,0,.2),0x5a4028,0,.85]);
for(let k=0;k<10;k++){const a=k/5*Math.PI,z=k<5?.43:.53;o.push([T(new THREE.ConeGeometry(.014,.04,6).rotateZ(-Math.PI/2+a),Math.cos(a)*.088,Math.sin(a)*.088,z),0x5e5a54,.9,.45])}}
return o}
// sculpted meshes ship as base64 JSON: magic + JSON header + 4-byte aligned typed arrays
async function fetchBin(u){const r=await fetch(u);if(!r.ok)throw new Error('missing '+u);const b64=atob((await r.json()).b),u8=new Uint8Array(b64.length);for(let i=0;i<b64.length;i++)u8[i]=b64.charCodeAt(i);
const buf=u8.buffer,jl=new DataView(buf).getUint32(4,true),hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,jl)));let o=8+jl;
return {hd,tk:(T,n)=>{const a=new T(buf,o,n);o+=n*T.BYTES_PER_ELEMENT;o=(o+3)&~3;return a}}}
async function loadC(t){const {hd,tk}=await fetchBin('c/'+t.n+'.json');const nv=hd.nv,ni=hd.ni;
const pos=tk(Float32Array,nv*3),nrm=tk(Int8Array,nv*3),col=tk(Uint8Array,nv*3),am=tk(Uint8Array,nv*4),si=tk(Uint8Array,nv*4),sw=tk(Uint8Array,nv*4),idx=tk(Uint16Array,ni);
const bn=hd.bones.map(b=>b[0]),bw=hd.bones.map(b=>b[2]),bi=n=>bn.indexOf(n),hR=bi('handR');
const parts=hd.extra.grip?wpnParts(t.n,hd.extra.grip):[];let nw=0;for(const p of parts)nw+=p[0].attributes.position.count;
const N=nv+nw,P2=new Float32Array(N*3),N2=new Int8Array(N*3),C2=new Uint8Array(N*3),M2=new Uint8Array(N*4),I2=new Uint8Array(N*4),W2=new Uint8Array(N*4),X2=new Uint16Array(ni+nw);
P2.set(pos);N2.set(nrm);C2.set(col);
// hollow, dark eye sockets (PS1 horror faces)
for(const ey of hd.extra.eyes)for(let i=0;i<nv;i++){const d=Math.hypot(pos[i*3]-ey[0],pos[i*3+1]-ey[1],pos[i*3+2]-ey[2]);if(d<.034){const k=Math.min(1,Math.max(.06,(d-.012)/.022));for(let j=0;j<3;j++)C2[i*3+j]=Math.round(C2[i*3+j]*k)}}M2.set(am);I2.set(si);W2.set(sw);X2.set(idx);let v=nv,k=ni;
for(const [g,c,me,ro] of parts){const p=g.attributes.position,q=g.attributes.normal,cc=new COL(c);for(let i=0;i<p.count;i++,v++){P2[v*3]=p.getX(i);P2[v*3+1]=p.getY(i);P2[v*3+2]=p.getZ(i);
N2[v*3]=q.getX(i)*127;N2[v*3+1]=q.getY(i)*127;N2[v*3+2]=q.getZ(i)*127;C2[v*3]=cc.r*255;C2[v*3+1]=cc.g*255;C2[v*3+2]=cc.b*255;M2[v*4]=me*255;M2[v*4+1]=ro*255;M2[v*4+2]=255;I2[v*4]=hR;W2[v*4]=255;X2[k++]=v}}
const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P2,3));geo.setAttribute('normal',new THREE.BufferAttribute(N2,3,true));geo.setAttribute('color',new THREE.BufferAttribute(C2,3,true));
geo.setAttribute('aM',new THREE.BufferAttribute(M2,4,true));geo.setAttribute('skinIndex',new THREE.BufferAttribute(I2,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(W2,4,true));geo.setIndex(new THREE.BufferAttribute(X2,1));
geo.computeBoundingSphere();geo.boundingSphere.radius*=1.35;const hw=bw[bi('head')];
TPL[t.n]={geo,bones:hd.bones.map((b,i)=>{const p=b[1]?bw[bi(b[1])]:[0,0,0];return {name:b[0],parent:b[1]?bi(b[1]):-1,pos:[b[2][0]-p[0],b[2][1]-p[1],b[2][2]-p[2]]}}),
eyes:hd.extra.eyes.map(e=>[e[0]-hw[0],e[1]-hw[1],e[2]-hw[2]]),hipY:bw[0][1]}}
const ROBE=lath([[.56,-1.02],[.47,-.72],[.36,-.4],[.24,-.12],[.15,.06],[.11,.14]],20);
const mRobe=MS({map:TX.robe,alphaTest:.5,side:THREE.DoubleSide,roughness:1,emissive:lc(0x06040c)},{key:'robe',flip:1,vs:windVS(.14,'(1.-uv.y)')});if(GL2)mRobe.alphaToCoverage=true;
const dRobe=depthMat(TX.robe);
// creatures are pooled: re-using meshes/materials avoids GPU program deletion + recompiles (big hitches on phones)
const POOL={};
function mkCreature(t){const pl=POOL[t.n];if(pl&&pl.length){const o=pl.pop();o.mesh.rotation.set(0,0,0);o.mesh.frustumCulled=true;o.dying=null;o.mesh.scale.setScalar(o.sc);o.eyeOn=1;o.fr=0;o.mats[0].emissive.setRGB(0,0,0);
for(const b of o.mesh.skeleton.bones)b.rotation.set(0,0,0);return o}
const T=TPL[t.n],bones=T.bones.map(b=>{const o=new THREE.Bone();o.position.fromArray(b.pos);return o});T.bones.forEach((b,i)=>{if(b.parent>=0)bones[b.parent].add(bones[i])});
const bm=cMat(t.fly,t.tint,t.n),mesh=new THREE.SkinnedMesh(T.geo,bm);mesh.rotation.order='YXZ';mesh.add(bones[0]);mesh.bind(new THREE.Skeleton(bones));
mesh.castShadow=mesh.receiveShadow=true;mesh.layers.enable(1);const Bn={};T.bones.forEach((b,i)=>Bn[b.name]=bones[i]);
if(t.fly){const r=new THREE.Mesh(ROBE,mRobe);r.castShadow=true;r.customDepthMaterial=dRobe;r.layers.enable(1);r.frustumCulled=false;Bn.hips.add(r)}
const sc=.93+rnd()*.14;mesh.scale.setScalar(sc);return {mesh,B:Bn,mats:[bm],hipY:T.hipY,eyes:T.eyes,eyeOn:1,sc,t}}
// procedural animation by mode: walk (hunched creep), knock, reach (lunging through a window or door), attack, crawl, stand (staring), sprint
function animE(e,dt){const B=e.B,m=e.mode||'walk',t=e.bt,mv=e.mvA,sw=Math.sin(e.ph)*mv,cs=Math.cos(e.ph),tw=Math.sin(t*13.7)*Math.max(0,Math.sin(t*2.3))*.5,R_=(b,x,y,z)=>b.rotation.set(x,y||0,z||0);
B.hips.position.set(0,e.hipY,0);R_(B.hips,0,0,0);
const legs=(amp,bend)=>{R_(B.thighL,-sw*amp-bend,0,0);R_(B.thighR,sw*amp-bend,0,0);R_(B.shinL,Math.max(0,cs)*1.1*mv+bend*1.6+.08);R_(B.shinR,Math.max(0,-cs)*1.1*mv+bend*1.6+.08);R_(B.footL,-B.thighL.rotation.x*.4-.05);R_(B.footR,-B.thighR.rotation.x*.4-.05)};
if(m==='walk'||m==='attack'){legs(.55,.18);B.hips.position.y=e.hipY-.06+Math.abs(cs)*.03*mv;R_(B.hips,0,sw*.15,0);R_(B.spine,.48+Math.sin(t*2)*.02,0,Math.sin(t*.8)*.04);R_(B.chest,.2,-sw*.2,0);R_(B.neck,-.62,0,0);R_(B.head,-.12+tw*.15,Math.sin(t*.9)*.2,tw*.3);
 R_(B.armL,-.45+sw*.35,0,-.06);R_(B.foreL,-.55,0,0);let ar=-.45-sw*.35,fr=-.55;if(m==='attack'){const k=cl(e.aw/.45,0,1);ar=k<.6?lerp(-.45,-2.8,k/.6):lerp(-2.8,.2,(k-.6)/.4);fr=k<.6?-1.3:-.2}R_(B.armR,ar,0,.06);R_(B.foreR,fr,0,0);R_(B.handL,-.3,0,0);R_(B.handR,-.3,0,0)}
else if(m==='knock'){legs(0,.08);B.hips.position.y=e.hipY-.03;R_(B.spine,.28,0,0);R_(B.chest,.08,.2,0);R_(B.neck,-.3,0,0);R_(B.head,-.05,-.25+tw*.2,.35+tw*.2);
 const kp=e.kp||0;R_(B.armR,-2.15+.5*kp,0,.25);R_(B.foreR,-1.05+.55*kp,0,0);R_(B.handR,-.5,0,0);R_(B.armL,.08,0,-.05);R_(B.foreL,-.35,0,0);R_(B.handL,-.2,0,0)}
else if(m==='reach'){legs(0,.32);B.hips.position.y=e.hipY-.1;R_(B.spine,.7,0,0);R_(B.chest,.25,0,0);R_(B.neck,-.75,0,0);R_(B.head,-.15+tw*.2,Math.sin(t*7)*.15,tw*.3);
 R_(B.armL,-1.55+.4*Math.sin(t*9),0,-.15);R_(B.armR,-1.55+.4*Math.sin(t*9+2.1),0,.15);R_(B.foreL,-.35-.3*Math.max(0,Math.sin(t*9+1)),0,0);R_(B.foreR,-.35-.3*Math.max(0,Math.sin(t*9+3)),0,0);R_(B.handL,-.4,0,0);R_(B.handR,-.4,0,0)}
else if(m==='lunge'){// bent double, shoving head and arms in through the window you just opened
 legs(0,.62);B.hips.position.y=e.hipY-.26;R_(B.spine,1.12,0,Math.sin(t*9)*.05);R_(B.chest,.42,0,0);R_(B.neck,-1.3,0,0);R_(B.head,-.25+tw*.2,Math.sin(t*7)*.2,tw*.3);
 let ar=-1.45+.45*Math.sin(t*10),al=-1.45+.45*Math.sin(t*10+2);if(e.aw>0){const k=cl(e.aw/.45,0,1);ar=k<.6?lerp(-1.4,-2.6,k/.6):lerp(-2.6,-.7,(k-.6)/.4)}
 R_(B.armL,al,0,-.2);R_(B.armR,ar,0,.2);R_(B.foreL,-.3,0,0);R_(B.foreR,-.3,0,0);R_(B.handL,-.5,0,0);R_(B.handR,-.5,0,0)}
else if(m==='crouch'){// squatting at the generator, ripping at it
 R_(B.thighL,-1.6,0,-.3);R_(B.thighR,-1.6,0,.3);R_(B.shinL,2.2);R_(B.shinR,2.2);R_(B.footL,-.5);R_(B.footR,-.5);B.hips.position.y=e.hipY*.45;
 R_(B.spine,.7,0,0);R_(B.chest,.2,0,0);R_(B.neck,-.6,0,0);R_(B.head,-.1+tw*.2,0,tw*.3);const y=Math.sin(t*14);R_(B.armL,-1.0+.5*y,0,-.2);R_(B.armR,-1.0-.5*y,0,.2);R_(B.foreL,-.9,0,0);R_(B.foreR,-.9,0,0);R_(B.handL,-.4,0,0);R_(B.handR,-.4,0,0)}
else if(m==='throe'){// death spasm: arched back, head thrown back screaming, arms flailing, knees going
 const k=cl(1-(e.dying||0)/.85,0,1),j=()=>rnd()-.5;legs(0,.15+.6*k);B.hips.position.y=e.hipY*(1-.3*k);
 R_(B.spine,-.35+j()*.25,j()*.2,j()*.3);R_(B.chest,-.2+j()*.2,0,j()*.2);R_(B.neck,-.5+j()*.3,0,0);R_(B.head,-.6+j()*.4,j()*.6,j()*.5);
 R_(B.armL,-1.2+j()*1.6,0,-.5+j()*.6);R_(B.armR,-1.2+j()*1.6,0,.5+j()*.6);R_(B.foreL,-.8+j()*.8,0,0);R_(B.foreR,-.8+j()*.8,0,0);R_(B.handL,j(),0,0);R_(B.handR,j(),0,0)}
else if(m==='climb'){// crouched on the window sill, reaching in at you
 R_(B.thighL,-1.75,0,-.28);R_(B.thighR,-1.75,0,.28);R_(B.shinL,2.3);R_(B.shinR,2.3);R_(B.footL,-.5);R_(B.footR,-.5);B.hips.position.y=e.hipY*.43;
 R_(B.spine,.5,0,Math.sin(t*1.3)*.05);R_(B.chest,.2,0,0);R_(B.neck,-.65,0,0);R_(B.head,-.2+tw*.2,Math.sin(t*6)*.18,tw*.35);
 if(e.aw>0){const k=cl(e.aw/.45,0,1);R_(B.armR,k<.6?lerp(-1.4,-2.7,k/.6):lerp(-2.7,-.6,(k-.6)/.4),0,.1);R_(B.foreR,k<.6?-1.2:-.2,0,0)}else{R_(B.armR,-1.45+.35*Math.sin(t*9+2.1),0,.18);R_(B.foreR,-.3-.3*Math.max(0,Math.sin(t*9+3)),0,0)}
 R_(B.armL,-1.45+.35*Math.sin(t*9),0,-.18);R_(B.foreL,-.3-.3*Math.max(0,Math.sin(t*9+1)),0,0);R_(B.handL,-.5,0,0);R_(B.handR,-.5,0,0)}
else if(m==='crawl'){const a=Math.sin(e.ph),b=Math.max(0,a),c=Math.max(0,-a);R_(B.spine,.05,0,a*.12);R_(B.chest,.05,a*.15,0);R_(B.neck,-1.05,0,0);R_(B.head,-.35+tw*.2,a*.2,tw*.3);
 R_(B.armL,-2.9+1.5*b,0,-.25);R_(B.foreL,-.2-.9*c,0,0);R_(B.armR,-2.9+1.5*c,0,.25);R_(B.foreR,-.2-.9*b,0,0);R_(B.handL,-.5,0,0);R_(B.handR,-.5,0,0);
 R_(B.thighL,-.15+.3*a,0,-.1);R_(B.thighR,-.15-.3*a,0,.1);R_(B.shinL,.45,0,0);R_(B.shinR,.45,0,0);R_(B.footL,.6,0,0);R_(B.footR,.6,0,0)}
else if(m==='stand'){legs(0,.02);R_(B.hips,0,0,Math.sin(t*.6)*.04);R_(B.spine,.05,0,0);R_(B.chest,0,0,0);R_(B.neck,-.1,0,0);const j=(t*1.7)%1<.06?(rnd()-.5)*.8:0;R_(B.head,.1+tw*.1,j,.45+.15*Math.sin(t*.7));
 R_(B.armL,.05,0,-.04);R_(B.foreL,-.08,0,0);R_(B.armR,.05,0,.04);R_(B.foreR,-.08,0,0);R_(B.handL,0,0,0);R_(B.handR,0,0,0)}
else if(m==='sprint'){legs(1.05,.2);B.hips.position.y=e.hipY-.04+Math.abs(cs)*.06;R_(B.hips,0,sw*.25,0);R_(B.spine,.42,0,0);R_(B.chest,.15,-sw*.3,0);R_(B.neck,-.45,0,0);R_(B.head,-.15,0,tw*.5);
 R_(B.armL,sw*1.25-.3,0,-.15);R_(B.foreL,-.9,0,0);R_(B.armR,-sw*1.25-.3,0,.15);R_(B.foreR,-.9,0,0);R_(B.handL,0,0,0);R_(B.handR,0,0,0)}
if(e.st>0){B.spine.rotation.x-=e.st*1.2;B.head.rotation.x+=e.st*.8}
const bm=e.mats[0];bm.emissive.setRGB(e.f*.16,e.f*.02,0)}

// ================= first-person hands + weapons
// one sculpted, rigged hand (mirrored for the left); its fingers follow the controller's grip, trigger and thumb sensors
const HG=[new THREE.Group(),new THREE.Group()];S.add(HG[0],HG[1]);const HANDL=HG[0],VM=HG[1];
// first-person hands in the same PS1 horror style: pale, dirty, blood on the knuckles; dark grubby sleeve
const mSkinH=ps1Mat({skinning:true},'hskin','6.','.6','.5','vec3(.8,.72,.66)'),mClothH=ps1Mat({skinning:true},'hcloth','6.','.35','.3','vec3(.42,.4,.38)');
let HRIG=null;const HANDS=[null,null];
async function loadRig(){const {hd,tk}=await fetchBin('c/handR.json'),nv=hd.nv,ni=hd.ni;const P=tk(Float32Array,nv*3),N=tk(Int8Array,nv*3),C3=tk(Uint8Array,nv*3),A4=tk(Uint8Array,nv*4),SI=tk(Uint8Array,nv*4),SW=tk(Uint8Array,nv*4),I=tk(Uint16Array,ni);
const sk=[],ct=[];for(let i=0;i<ni;i+=3){const c=A4[I[i]*4+3]>127||A4[I[i+1]*4+3]>127||A4[I[i+2]*4+3]>127;(c?ct:sk).push(I[i],I[i+1],I[i+2])}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3,true));g.setAttribute('color',new THREE.BufferAttribute(C3,3,true));
g.setAttribute('aM',new THREE.BufferAttribute(A4,4,true));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(Uint16Array.from(SI),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4,true));
g.setIndex(new THREE.BufferAttribute(new Uint16Array(sk.concat(ct)),1));g.addGroup(0,sk.length,0);g.addGroup(sk.length,ct.length,1);g.computeBoundingSphere();
const q=a=>new THREE.Quaternion(a[0],a[1],a[2],a[3]),PO={};for(const k in hd.poses)PO[k]=hd.poses[k].map(q);
// finger groups for posing: which bones curl with which control
const F={index:[],middle:[],ring:[],little:[],thumb:[]};hd.bones.forEach((b,i)=>{const f=b.n.split('_')[0];if(F[f])F[f].push(i)});
HRIG={g,hd,PO,F,tipBone:F.index[2],tipOff:new V3().fromArray(hd.tips[0]).sub(new V3().fromArray(hd.bones[F.index[2]].j))}}
function addHands(){const hd=HRIG.hd;for(let i=0;i<2;i++){const bones=hd.bones.map(()=>new THREE.Bone());
 hd.bones.forEach((b,k)=>{const bo=bones[k];bo.position.fromArray(b.j);if(b.p>=0){bo.position.sub(new V3().fromArray(hd.bones[b.p].j));bones[b.p].add(bo)}});
 const m=new THREE.SkinnedMesh(HRIG.g,[mSkinH,mClothH]);m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));
 if(i===0)m.scale.x=-1;m.castShadow=false;m.receiveShadow=true;m.frustumCulled=false;HG[i].add(m);
 HANDS[i]={m,bones,c:{mid:.2,idx:0,th:0,fist:0}}}}
// pose a hand: curls are 0 (open) .. 1 (fist); idx below 0 straightens the index (pointing); th 0..1 rests the thumb on the controller
const _qa=new THREE.Quaternion(),_qI=new THREE.Quaternion();
function poseHand(i,tg,dt){const H=HANDS[i];if(!H)return;const c=H.c,k=1-Math.pow(1e-4,dt);for(const n in tg)c[n]+=(tg[n]-c[n])*k;
 const {PO,F}=HRIG,B=H.bones,curl=(ids,v)=>{for(const b of ids){if(v>=0)B[b].quaternion.copy(_qI).slerp(PO.fist[b],v);else B[b].quaternion.copy(_qI).slerp(PO.point[b],-v)}};
 const f=c.fist;curl(F.index,c.idx+(1-c.idx)*f);for(const n of['middle','ring','little'])curl(F[n],c.mid+(1-c.mid)*f);
 for(const b of F.thumb){_qa.copy(_qI).slerp(PO.thumbDown[b],c.th);B[b].quaternion.copy(_qa).slerp(PO.fist[b],f)}}
// world position of the index fingertip (for pressing panel buttons with a bare hand)
function fingerTip(i,out){const H=HANDS[i];if(!H)return out.copy(HG[i].position);HG[i].updateMatrixWorld(true);return out.copy(HRIG.tipOff).applyMatrix4(H.bones[HRIG.tipBone].matrixWorld)}
const mRust=MS({map:TX.metal,roughnessMap:TX.metalR,metalness:.65,roughness:1}),mBrass=MS({color:lc(0xb08840),metalness:.9,roughness:.35});
const mIron2=MS({color:lc(0x9da3a9),metalness:.88,roughness:.4}),mSteel=MS({color:lc(0xd4d9df),metalness:.95,roughness:.24}),mMoon=MS({color:lc(0xd8ecff),metalness:.9,roughness:.2,emissive:lc(0x2a78c8),emissiveIntensity:.9});
const mGrip=MS({map:TX.cloth,normalMap:TX.clothN,color:lc(0x3a2516),roughness:.9}),mHandle=MS({map:TX.wood,normalMap:TX.woodN,color:lc(0x8a6448),roughness:.75});
const WPN=[],VMET=[mRust,mBrass,mIron2,mSteel,mMoon];
function bladeG(L,w0,w1,tip,th,knife){const s=new THREE.Shape();if(knife){s.moveTo(0,.017);s.lineTo(L*.93,.012);s.quadraticCurveTo(L,.008,L,.0);s.quadraticCurveTo(L*.88,-.016,L*.55,-.019);s.lineTo(0,-.019)}
else{s.moveTo(0,w0/2);s.lineTo(L-tip,w1/2);s.lineTo(L,0);s.lineTo(L-tip,-w1/2);s.lineTo(0,-w0/2)}s.lineTo(0,knife?.017:w0/2);
const g=new THREE.ExtrudeGeometry(s,{depth:th,bevelEnabled:true,bevelThickness:th*.45,bevelSize:knife?.0012:.0045,bevelSegments:2,curveSegments:6});g.translate(0,0,-th/2);g.rotateY(Math.PI/2);
const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,-p.getZ(i)*3,p.getY(i)*3);return g}
const _o3=new THREE.Object3D();function tg(g,px,py,pz,rx,ry,rz){_o3.position.set(px||0,py||0,pz||0);_o3.rotation.set(rx||0,ry||0,rz||0);_o3.scale.set(1,1,1);_o3.updateMatrix();return g.applyMatrix4(_o3.matrix)}
const WH=new THREE.Group();let hold=-1;// weapon holder; hold = hand holding it (-1: sheathed)
function equip(i){if(WH.parent)WH.parent.remove(WH);hold=i;if(i>=0){HG[i].add(WH);WH.scale.x=i===0?-1:1}WH.visible=i>=0}
function buildVM(){
// 0: rusty kitchen knife
let g=new THREE.Group();const hd=new THREE.Mesh(new THREE.CylinderGeometry(.012,.0128,.12,14),mHandle);hd.scale.set(.9,1,1);hd.rotation.x=Math.PI/2;hd.position.z=.038;g.add(hd);
{const rl=[];for(const z of[.005,.04,.075])for(const x of[-1,1])rl.push(tg(new THREE.CylinderGeometry(.0028,.0028,.002,8),x*.0111,0,z,0,0,Math.PI/2));g.add(new THREE.Mesh(mergeG(rl),mBrass))}
const bol=new THREE.Mesh(new THREE.CylinderGeometry(.0112,.0122,.012,12),mIron2);bol.scale.set(.85,1,1);bol.rotation.x=Math.PI/2;bol.position.z=-.026;g.add(bol);
const kb=new THREE.Mesh(bladeG(.2,0,0,0,.0018,1),mRust);kb.position.set(0,.002,-.03);g.add(kb);WPN.push(g);
// 1-3: swords
for(const [L,w,gw,gl,mat] of[[.5,.046,.13,.1,mIron2],[.8,.05,.19,.16,mSteel],[.86,.052,.2,.16,mMoon]]){g=new THREE.Group();
const bl=new THREE.Mesh(bladeG(L,w,w*.82,w*1.4,.0045,0),mat);bl.position.set(0,0,-.04);g.add(bl);
const fu=new THREE.Mesh(boxG(.0092,.009,L*.6,1),MS({color:lc(0x2a2c30),metalness:.8,roughness:.5}));fu.position.set(0,0,-.048-L*.3);g.add(fu);
const gd=new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,gw,8),mat===mMoon?mSteel:mIron2);gd.position.set(0,0,-.03);g.add(gd);
const gp=new THREE.Mesh(new THREE.CylinderGeometry(.0124,.0124,gl+.021,12),mGrip);gp.rotation.x=Math.PI/2;gp.position.z=(gl-.021)/2;g.add(gp);
const pm=new THREE.Mesh(sphG(.019,1,1,1.2,10,8),mat===mMoon?mSteel:mBrass);pm.position.z=gl+.008;g.add(pm);WPN.push(g)}
for(const w of WPN){w.visible=false;WH.add(w)}WH.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.frustumCulled=false}})}
const WD=[{n:"Rusty kitchen knife",dmg:1,r:2.4,cd:.5,st:6},{n:"Iron shortsword",dmg:2,r:2.9,cd:.55,cost:25,st:8},{n:"Steel longsword",dmg:4,r:3.3,cd:.62,cost:70,st:10},{n:"Moonfire blade",dmg:8,r:3.7,cd:.52,cost:150,st:9}];
let wi=0;function setW(){WPN.forEach((w,i)=>w.visible=i===wi)}

// ================= particles: two instanced billboard batches (additive + alpha), 2 draw calls total
const FLAME=2,SMOKE=3,GLOW=0,SPARK=1,PACT=[],GLW=[];
function mkPS(add,max){const g=new THREE.InstancedBufferGeometry(),q=new THREE.PlaneGeometry(1,1);g.setIndex(q.index);g.setAttribute('position',q.attributes.position);
const mk=n=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*n),n);a.setUsage(THREE.DynamicDrawUsage);return a};const ip=mk(3),ic=mk(4),is=mk(3);
g.setAttribute('iP',ip);g.setAttribute('iC',ic);g.setAttribute('iS',is);g.instanceCount=0;
const m=new THREE.ShaderMaterial({uniforms:{uA:{value:TX.fx},uFogD:AT.uFogD},transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,
vertexShader:'attribute vec3 iP;attribute vec4 iC;attribute vec3 iS;uniform float uFogD;varying vec2 vUv;varying vec4 vC;varying float vF;void main(){vec4 mv=modelViewMatrix*vec4(iP,1.);float c=cos(iS.y),s=sin(iS.y);mv.xy+=vec2(c*position.x-s*position.y,s*position.x+c*position.y)*iS.x;gl_Position=projectionMatrix*mv;vUv=vec2(mod(iS.z,2.),floor(iS.z*.5+.01))*.5+(position.xy+.5)*.5;vC=iC;vF=exp(-uFogD*length(mv.xyz)*.9);}',
fragmentShader:'uniform sampler2D uA;varying vec2 vUv;varying vec4 vC;varying float vF;void main(){vec4 t=texture2D(uA,vUv);gl_FragColor=vec4(sRGBToLinear(vec4(t.rgb,1.)).rgb*vC.rgb'+(add?'*vF':'')+',t.a*vC.a'+(add?'':'*vF')+');\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'});
const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=add?6:5;S.add(me);return {g,ip,ic,is,max}}
const PSA=mkPS(true,700),PSN=mkPS(false,700);
function emit(add,cell,x,y,z,vx,vy,vz,life,size,col,grow,kind){if(PACT.length>1100)return;PACT.push({add,cell,x,y,z,vx,vy,vz,l:life,m:life,z0:size,g:grow||0,k:kind||0,r:rnd()*6.28,rv:(rnd()-.5)*2,cr:col.r,cg:col.g,cb:col.b})}
const CFL=[lc(0xffe6b0).multiplyScalar(1.25),lc(0xff9030).multiplyScalar(.95),lc(0x9a2a08).multiplyScalar(.45)];
function wP(S_,j,x,y,z,r,g,b,a,sz,rot,cell){const P3=S_.ip.array,C4=S_.ic.array,S3=S_.is.array;P3[j*3]=x;P3[j*3+1]=y;P3[j*3+2]=z;C4[j*4]=r;C4[j*4+1]=g;C4[j*4+2]=b;C4[j*4+3]=a;S3[j*3]=sz;S3[j*3+1]=rot;S3[j*3+2]=cell}
function updPT(dt){let na=0,nn=0;
for(let i=PACT.length-1;i>=0;i--){const p=PACT[i];p.l-=dt;if(p.l<=0){PACT[i]=PACT[PACT.length-1];PACT.pop();continue}
const k=p.l/p.m;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.rv*dt;let r=p.cr,g=p.cg,b=p.cb,a;
if(p.k===1){const t=1-k,c0=t<.5?CFL[0]:CFL[1],c1=t<.5?CFL[1]:CFL[2],u=t<.5?t*2:(t-.5)*2;r=lerp(c0.r,c1.r,u);g=lerp(c0.g,c1.g,u);b=lerp(c0.b,c1.b,u);a=Math.min(1,k*2.2)}
else if(p.k===2){p.vy-=9.8*dt;a=k}else a=p.add?k:Math.min(1,(1-k)*6)*k*.42;
if(p.add){if(na<PSA.max)wP(PSA,na++,p.x,p.y,p.z,r,g,b,a,p.z0*(1+p.g*(1-k)),p.r,p.cell)}else if(nn<PSN.max)wP(PSN,nn++,p.x,p.y,p.z,r,g,b,a,p.z0*(1+p.g*(1-k)),p.r,p.cell)}
for(let i=0;i+7<GLW.length&&na<PSA.max;i+=8)wP(PSA,na++,GLW[i],GLW[i+1],GLW[i+2],GLW[i+3],GLW[i+4],GLW[i+5],GLW[i+6],GLW[i+7],0,GLOW);GLW.length=0;
for(const [S_,n] of[[PSA,na],[PSN,nn]]){S_.g.instanceCount=n;for(const at of[S_.ip,S_.ic,S_.is]){at.updateRange.offset=0;at.updateRange.count=n*at.itemSize;at.needsUpdate=true}}}
const C_EMB=lc(0xffa040).multiplyScalar(3),C_DUST=lc(0x8a7a62),C_SPL=lc(0xb8c4d4);

// ================= rain (ground height cached per drop)
const RN=520,rpos=new Float32Array(RN*6),rv=[];for(let i=0;i<RN;i++)rv.push({x:0,y:-99,z:0,gy:0});
const rgeo=new THREE.BufferGeometry();rgeo.setAttribute('position',new THREE.BufferAttribute(rpos,3));
const rLines=new THREE.LineSegments(rgeo,fx(new THREE.LineBasicMaterial({color:lc(0xa4b0c0),transparent:true,opacity:0,depthWrite:false}),{key:'rain'}));rLines.frustumCulled=false;rLines.visible=false;S.add(rLines);
const roofed=(x,z,y)=>Math.abs(x)<3.7&&Math.abs(z)<3.3&&y<hy+5.6;
function updRain(dt,rain,px,pz){const on=rain>.02;rLines.visible=on;if(!on)return;rLines.material.opacity=.38*rain;const n=(RN*rain)|0;
for(let i=0;i<RN;i++){const r=rv[i],o=i*6;if(i>=n){rpos[o+1]=rpos[o+4]=-99;continue}r.y-=24*dt;r.x-=2*dt;
if(r.y<r.gy||Math.abs(r.x-px)>15||Math.abs(r.z-pz)>15||roofed(r.x,r.z,r.y)){if(r.y<r.gy+.3&&rnd()<.25&&!roofed(r.x,r.z,r.y))emit(0,SPARK,r.x,r.gy+.04,r.z,0,.5,0,.18,.1,C_SPL,1.5);
r.x=px+(rnd()-.5)*30;r.z=pz+(rnd()-.5)*30;r.gy=H(r.x,r.z);r.y=r.gy+3+rnd()*13}
rpos[o]=r.x;rpos[o+1]=r.y;rpos[o+2]=r.z;rpos[o+3]=r.x+.08;rpos[o+4]=r.y+.85;rpos[o+5]=r.z}rgeo.attributes.position.needsUpdate=true}

// ================= audio (procedural, positional)
// night ambience + fire stay clean; every other effect goes through a crunchy lo-fi bus with a cheap PS1-style reverb
let AC=null,NB,wg,lg,rg,fireG,insA=0,FXB=null,dragG=null,droneG=null,tinG=null,genG=null,genL=null,MUFF=900,SCR=[],KDR=[],KGL=[],SCRX=null;
// procedural one-shots rendered into buffers at startup: a shrieking scream and knuckle knocks on wood / glass
function prng(s){let a=(s*2654435761>>>0)||1;return()=>{a^=a<<13;a>>>=0;a^=a>>>17;a^=a<<5;a>>>=0;return a/4294967296}}
function biq(f,q,sr){const w=2*Math.PI*f/sr,al=Math.sin(w)/(2*q),c=Math.cos(w),a0=1+al;return{b0:al/a0,b2:-al/a0,a1:-2*c/a0,a2:(1-al)/a0,x1:0,x2:0,y1:0,y2:0}}
function bp(F,x){const y=F.b0*x+F.b2*F.x2-F.a1*F.y1-F.a2*F.y2;F.x2=F.x1;F.x1=x;F.y2=F.y1;F.y1=y;return y}
function mkScream(sr,seed){const r=prng(seed+11),dur=1.45+r()*.3,n=dur*sr|0,o=new Float32Array(n);
 // shrill shriek that cracks and drops into a dying wail
 const fA=560+r()*160,fB=1300+r()*400,crack=.55+r()*.12,vib=6.5+r()*2.5,rgh=72+r()*38,sub=r()<.5?.5:.66;
 const FM=[[950+r()*200,5],[1500+r()*300,6],[2900+r()*300,7],[3700+r()*400,6]].map(([f,q])=>biq(f,q,sr)),FG=[.9,.8,1.2,.75];
 const PR=biq(3100,1.3,sr);// ear-canal 'presence' band: what makes it piercing
 let p1=0,p2=0,ps=0,j1=0,j2=0,nz=0;
 for(let i=0;i<n;i++){const t=i/sr,u=t/dur;if(i%48===0){j1=(r()-.5)*.05;j2=(r()-.5)*.07}
  const cu=Math.max(0,(u-crack)/(1-crack));// 0 while shrieking, then 0..1 as it dies
  let f0=t<.05?fA+(fB-fA)*Math.pow(t/.05,.6):fB*(1+.06*Math.min(1,u/crack))*(1-.55*Math.pow(cu,.8));
  f0*=1+(.035+.03*cu)*Math.sin(2*Math.PI*vib*t)+j1*(1+2*cu);
  p1+=f0/sr;p1-=Math.floor(p1);p2+=f0*1.414*(1+j2)/sr;p2-=Math.floor(p2);ps+=f0*sub/sr;ps-=Math.floor(ps);
  // harsh pulses (two voices a tritone apart) + a subharmonic growl that grows as it dies
  const g1=(1-2*p1)+(p1<.08?(1-p1/.08)*1.2:0),g2=(1-2*p2)*(.55-.3*cu),gs=(ps<.5?1:-1)*(.3+.5*cu);
  const am=1-(.55+.3*cu)*(.5+.5*Math.sin(2*Math.PI*(rgh-25*cu)*t+3*Math.sin(2*Math.PI*2.3*t)));// fast roughness: the 'scream' quality
  nz+=(r()*2-1-nz)*.6;const src=(g1+g2+gs)*am+nz*(.5+.5*cu);
  let y=0;for(let k=0;k<4;k++)y+=bp(FM[k],src)*FG[k];y+=bp(PR,y)*1.5;
  const env=Math.min(1,t/.015)*(1-.35*cu)*(u>.82?Math.pow(Math.max(0,(1-u)/.18),1.2):1);
  o[i]=Math.tanh(y*2.6)*env}
 let mx=0;for(const v of o)mx=Math.max(mx,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.95/(mx||1);return o}
// a knuckle on a plank door (wood='1') or a pane of glass: a few ringing modes + the contact click
function mkKnock(sr,glass,seed){const r=prng(seed*7+(glass?3:1)),n=(glass?.22:.3)*sr|0,o=new Float32Array(n);
 const M=glass?[[610,.05,.45],[1330,.035,.75],[2470,.022,.7],[3980,.014,.5],[5600,.009,.3],[150,.035,.5]]
  :[[104,.08,.6],[212,.07,.9],[338,.055,1],[520,.04,.85],[880,.028,.6],[1420,.014,.4],[2300,.006,.25]];
 for(const [f0,dc,a] of M){const f=f0*(1+(r()-.5)*.1),aa=a*(.8+r()*.4);for(let i=0;i<n;i++){const t=i/sr;o[i]+=aa*Math.sin(2*Math.PI*f*t)*Math.exp(-t/dc)}}
 const F=biq(glass?3200:1900,.8,sr),cl=(glass?.003:.005)*sr|0;for(let i=0;i<cl;i++)o[i]+=bp(F,r()*2-1)*(glass?1.6:1.8)*(1-i/cl);
 const B=biq(glass?900:420,1.2,sr),bl=(glass?.03:.05)*sr|0;for(let i=0;i<bl;i++)o[i]+=bp(B,r()*2-1)*.55*Math.exp(-i/(bl*.3));
 for(let i=0;i<Math.min(n,sr*.0015|0);i++)o[i]*=i/(sr*.0015);
 let mx=0;for(const v of o)mx=Math.max(mx,Math.abs(v));for(let i=0;i<n;i++)o[i]*=.95/(mx||1);return o}
function playB(b,node,t,rate,g){const s=AC.createBufferSource();s.buffer=b;s.playbackRate.value=rate||1;const gn=AC.createGain();gn.gain.value=g==null?1:g;s.connect(gn);gn.connect(node);s.start(t||0)}

function pan(pp,y){const p=AC.createPanner(),f=AC.createBiquadFilter();p.panningModel=pp.clean||pp.cheap?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=pp.ref||4;p.rolloffFactor=1.3;
const py=y!=null?y:(pp.y!=null?pp.y:H(pp.x,pp.z)+1.2);if(p.positionX){p.positionX.value=pp.x;p.positionY.value=py;p.positionZ.value=pp.z}else p.setPosition(pp.x,py,pp.z);
f.frequency.value=insA>.5&&!pp.inside?MUFF:20000;p.connect(f);f.connect(pp.clean||!FXB?AC.destination:FXB);return p}
const _lf=new V3(),_lu=new V3();
function LST(){if(!AC)return;const L=AC.listener;_lf.set(0,0,-1).applyQuaternion(HEADQ);_lu.set(0,1,0).applyQuaternion(HEADQ);
if(L.positionX){L.positionX.value=HEADW.x;L.positionY.value=HEADW.y;L.positionZ.value=HEADW.z;L.forwardX.value=_lf.x;L.forwardY.value=_lf.y;L.forwardZ.value=_lf.z;L.upX.value=_lu.x;L.upY.value=_lu.y;L.upZ.value=_lu.z}
else{L.setPosition(HEADW.x,HEADW.y,HEADW.z);L.setOrientation(_lf.x,_lf.y,_lf.z,_lu.x,_lu.y,_lu.z)}}
const outN=p=>p?(p.connect?p:pan(p)):(FXB||AC.destination),pp=p=>!AC?null:p&&!p.connect?pan(p):p;
function nz(f0,f1,q,v,dur,type,pp,dl){if(!AC)return;const t0=AC.currentTime+(dl||0),s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);
const g=AC.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f);f.connect(g);g.connect(outN(pp));s.start(t0,rnd());s.stop(t0+dur+.05)}
function tn(f0,f1,v,dur,type,pp,dl){if(!AC)return;const t0=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+Math.min(.02,dur*.2));g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g);g.connect(outN(pp));o.start(t0);o.stop(t0+dur+.05)}
// held noise (flat level, then a fade) for breaths, scrapes, static
function nzh(f,q,v,dur,type,pp,dl,fall){if(!AC)return;const t0=AC.currentTime+(dl||0),s=AC.createBufferSource();s.buffer=NB;const fl=AC.createBiquadFilter();fl.type=type||'bandpass';fl.Q.value=q;fl.frequency.setValueAtTime(f,t0);if(fall)fl.frequency.exponentialRampToValueAtTime(fall,t0+dur);
const g=AC.createGain();g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(v,t0+dur*.25);g.gain.linearRampToValueAtTime(v*.7,t0+dur*.7);g.gain.linearRampToValueAtTime(.0001,t0+dur);s.connect(fl);fl.connect(g);g.connect(outN(pp));s.start(t0,rnd());s.stop(t0+dur+.05)}
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
const n=AC.sampleRate*2;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;
// knuckle knocks now, the screams a moment later (they take a few hundred ms to synthesize); a scream file of your own (sfx/scream.mp3) replaces them
const mkB=a=>{const b=AC.createBuffer(1,a.length,AC.sampleRate);b.getChannelData(0).set(a);return b};KDR=[0,1,2].map(k=>mkB(mkKnock(AC.sampleRate,0,k)));KGL=[0,1,2].map(k=>mkB(mkKnock(AC.sampleRate,1,k)));
[0,1,2].forEach(k=>setTimeout(()=>SCR.push(mkB(mkScream(AC.sampleRate,k))),400+k*350));
fetch('sfx/scream.mp3').then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&AC.decodeAudioData(b)).then(x=>{if(x)SCRX=x}).catch(()=>{});
// lo-fi bus: drive + coarse amplitude steps (crunch) + dull top end + short grimy reverb
FXB=AC.createGain();const sh=AC.createWaveShaper(),cu=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1023.5-1,y=Math.tanh(x*1.8)/Math.tanh(1.8);cu[i]=Math.round(y*40)/40}sh.curve=cu;
const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;lp.Q.value=.4;FXB.connect(sh);sh.connect(lp);lp.connect(AC.destination);
const ir=AC.createBuffer(2,AC.sampleRate*1.4|0,AC.sampleRate);for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(rnd()*2-1)*Math.pow(1-i/b.length,3.2)*(i<AC.sampleRate*.012?0:1)}
const cv=AC.createConvolver();cv.buffer=ir;const rvg=AC.createGain();rvg.gain.value=.3;const rvl=AC.createBiquadFilter();rvl.type='lowpass';rvl.frequency.value=2600;FXB.connect(cv);cv.connect(rvl);rvl.connect(rvg);rvg.connect(AC.destination);
const loop=(type,fq,q,off)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);s.start(0,off);return g};
wg=loop('lowpass',420,.7,0);wg.connect(AC.destination);rg=loop('highpass',1400,.7,.7);rg.connect(AC.destination);fireG=loop('bandpass',520,.6,1.3);fireG.connect(pan({x:FX,z:FZ,clean:1},fy+.5));
const o=AC.createOscillator(),lf=AC.createOscillator(),cg=AC.createGain();lg=AC.createGain();o.frequency.value=4400;lf.frequency.value=14;cg.gain.value=0;lg.gain.value=0;o.connect(cg);cg.connect(AC.destination);lf.connect(lg);lg.connect(cg.gain);o.start();lf.start();
// body-drag scrape, dread drone (rises with madness), tinnitus, generator engine
dragG=loop('lowpass',650,1.2,.4);dragG.connect(FXB);
droneG=AC.createGain();droneG.gain.value=0;const dl=AC.createBiquadFilter();dl.type='lowpass';dl.frequency.value=260;dl.connect(droneG);droneG.connect(FXB);
for(const [f,ty] of[[43.65,'sawtooth'],[44.3,'sawtooth'],[65.4,'triangle'],[92.5,'sine']]){const os=AC.createOscillator();os.type=ty;os.frequency.value=f;const og=AC.createGain();og.gain.value=ty==='sine'?.25:.5;os.connect(og);og.connect(dl);os.start()}
tinG=AC.createGain();tinG.gain.value=0;{const os=AC.createOscillator();os.frequency.value=7350;os.connect(tinG);tinG.connect(AC.destination);os.start()}
genG=AC.createGain();genG.gain.value=0;{const e1=AC.createOscillator(),e2=AC.createOscillator(),am=AC.createOscillator(),amg=AC.createGain(),gl=AC.createBiquadFilter();e1.type='sawtooth';e1.frequency.value=47;e2.type='square';e2.frequency.value=94.5;
 gl.type='lowpass';gl.frequency.value=420;am.frequency.value=11.5;amg.gain.value=.35;am.connect(amg);const vg=AC.createGain();vg.gain.value=.6;amg.connect(vg.gain);e1.connect(gl);e2.connect(gl);gl.connect(vg);vg.connect(genG);
 const r=AC.createBufferSource();r.buffer=NB;r.loop=true;const rf=AC.createBiquadFilter();rf.type='bandpass';rf.frequency.value=180;rf.Q.value=1.2;const rgn=AC.createGain();rgn.gain.value=.35;r.connect(rf);rf.connect(rgn);rgn.connect(genG);
 genL=pan({x:GEN.p.x,z:GEN.p.z,y:GEN.p.y+.4,ref:1.4,cheap:1});genG.connect(genL);e1.start();e2.start();am.start();r.start(0,.9)}}
// ---- the sound library: grimy, lo-fi, Puppet Combo-ish horror (night ambience + fire keep their original sound)
const snd={wood:v=>{v=v||.4;nz(260,110,.9,.22*v+.06,.12,'lowpass');tn(85,52,.1*v+.03,.1)},thunder:()=>{nz(160,30,.5,.8,3,'lowpass');nz(90,30,.5,.5,2,'lowpass',null,.3)},
creak:p=>{const o=pp(p);for(let i=0;i<16;i++)tn(330+rnd()*90,250+rnd()*40,.045,.05+rnd()*.03,'sawtooth',o,i*.055+rnd()*.02);tn(150,92,.05,1.1,'sawtooth',o)},
hand:v=>{v=v||.3;nz(500+300*v,160,.7,.04+.09*v,.08,'lowpass');nz(2600,1300,1.2,.012+.02*v,.05,'bandpass')},swish:()=>nz(700,2200,1.5,.12,.16),
hit:p=>{const o=pp(p);nz(1100,240,2.4,.55,.15,'bandpass',o);tn(190,55,.3,.12,'sine',o);nz(3200,900,1.4,.16,.05,'highpass',o);nz(420,160,3,.25,.22,'bandpass',o,.05)},
stab:p=>{const o=pp(p);nz(900,240,2.4,.35,.1,'bandpass',o);tn(160,55,.25,.1,'sine',o)},
// the ear-piercing shriek when you stab one (cuts through walls)
scream:(p,v)=>{if(!AC)return;const o=pan({x:p.x,z:p.z,y:p.y,inside:1,ref:5}),b=SCRX||(SCR.length?SCR[rnd()*SCR.length|0]:null);if(!b){snd.screech(o);snd.screech(o);return}playB(b,o,AC.currentTime+.01,SCRX?1:.93+rnd()*.14,(v||1)*1.3)},
hurt:()=>{nz(900,300,3,.45,.28,'bandpass');tn(150,62,.28,.32,'sawtooth');nzh(5200,.4,.12,.25,'highpass')},
buy:()=>{tn(150,92,.16,.12,'square');nz(2600,1800,4,.06,.09)},die:p=>{for(let i=0;i<7;i++)nz(700-i*60,300,6,.18,.12,'bandpass',p,i*.09);tn(110,45,.3,.9,'sawtooth',p);nz(300,80,1,.45,.3,'lowpass',p,.55)},
owl:p=>{p.clean=1;tn(390,355,.09,.32,'sine',p);tn(400,350,.11,.55,'sine',p,.5);tn(395,345,.07,.35,'sine',p,1.15)},
crow:p=>{for(let k=0;k<2+(rnd()*2|0);k++){nz(1500,850,5,.09,.22,'bandpass',p,k*.34);tn(620,430,.03,.2,'sawtooth',p,k*.34)}},
howl:p=>{p.clean=1;tn(310,520,.05,1.2,'sine',p);tn(520,470,.06,1.8,'sine',p,1.15);tn(470,300,.05,1.4,'sine',p,2.9)},crack:()=>nz(2500,900,2,.06+rnd()*.06,.04,'bandpass',{x:FX,z:FZ,y:fy+.4,clean:1}),
// the knocker: real-sounding knuckle knocks (sampled at startup), placed exactly at the door / window so you can tell which one
knockDoor:p=>{const hits=[],n=2+(rnd()*3|0),slow=rnd()<.3;let t=0;for(let k=0;k<n;k++){hits.push(t+.03);t+=slow?.6+rnd()*.3:.19+rnd()*.1}if(!AC||!KDR.length)return{hits};
 const o=pan(Object.assign({inside:1,ref:2.6},p)),t0=AC.currentTime;hits.forEach((h,k)=>playB(KDR[rnd()*KDR.length|0],o,t0+h,.92+rnd()*.14,(k===n-1?1.3:1.05)*(.85+rnd()*.25)));return{hits}},
knockGlass:p=>{const hits=[],n=2+(rnd()*3|0),slow=rnd()<.3;let t=0;for(let k=0;k<n;k++){hits.push(t+.03);t+=slow?.55+rnd()*.3:.16+rnd()*.08}if(!AC||!KGL.length)return{hits};
 const o=pan(Object.assign({inside:1,ref:2.6},p)),t0=AC.currentTime;hits.forEach((h,k)=>playB(KGL[rnd()*KGL.length|0],o,t0+h,.95+rnd()*.1,(k===n-1?1.1:.9)*(.85+rnd()*.25)));return{hits}},
scratch:p=>{const o=pp(p);nzh(2300,9,.09,1.3,'bandpass',o,0,1700);nzh(1500,7,.07,.9,'bandpass',o,.5,2700)},breath:p=>{const o=pp(p);nzh(650,4,.12,.9,'bandpass',o,0,480);nzh(1000,3,.07,.7,'bandpass',o,1.05,760)},
giggle:p=>{const o=pp(p);for(let k=0;k<5;k++){tn(640-k*22,560-k*22,.09,.09,'triangle',o,k*.13);nz(1300,900,8,.04,.08,'bandpass',o,k*.13)}},
screech:p=>{const o=pp(p);tn(900,480,.32,.65,'sawtooth',o);tn(1350,690,.22,.6,'square',o);nz(2200,600,2,.45,.65,'bandpass',o);tn(70,40,.4,.4,'sine',o)},
shatter:p=>{for(let i=0;i<12;i++)nz(3800+rnd()*3500,2200,9,.16,.05+rnd()*.2,'bandpass',p,rnd()*.3);nz(2200,500,1,.5,.35,'highpass',p);tn(120,60,.3,.15,'sine',p)},
doorBurst:p=>{const o=pp(p);nz(420,80,1,1,.55,'lowpass',o);tn(70,32,.7,.45,'sine',o);nz(1800,500,2,.3,.2,'bandpass',o);snd.creak(o)},
bang:p=>{const o=pp(p);tn(110,60,.5,.15,'sine',o);nz(480,150,1,.45,.12,'lowpass',o)},
step:(p,v)=>{if(!AC)return;v=v||1;const o=pan({x:p.x,z:p.z,y:H(p.x,p.z)+.1,ref:2.2});nz(260,80,1,.55*v,.09,'lowpass',o);nz(1700,900,1.5,.08*v,.05,'bandpass',o)},
clank:p=>{const o=pp(p);tn(380+rnd()*500,260,.12,.18,'square',o);nz(3000,1500,3,.22,.07,'bandpass',o);nz(500,200,1,.3,.1,'lowpass',o)},
slam:p=>{const o=pp(p);nz(520,90,1,1,.35,'lowpass',o);tn(78,38,.8,.3,'sine',o);nz(2000,700,2,.22,.12,'bandpass',o)},
bolt:(p,lock)=>{const o=pp(p);nzh(3000,4,.07,.12,'bandpass',o,0,2200);nz(2600,1400,4,.38,.05,'bandpass',o,.11);tn(lock?950:700,lock?600:480,.14,.05,'square',o,.11)},
rattle:p=>{const o=pp(p);for(let k=0;k<3;k++)nz(1400+rnd()*600,700,3,.28,.04,'bandpass',o,k*.07);tn(150,90,.2,.08,'sine',o)},
sash:p=>{const o=pp(p);nzh(800+rnd()*300,2,.1,.32,'bandpass',o,0,1250);nz(300,120,1,.12,.1,'lowpass',o,.25)},
genCut:p=>{tn(85,38,.55,.35,'square',p);nz(650,90,1,.5,.3,'lowpass',p);tn(120,30,.25,1.4,'sawtooth',p,.1)},genPull:p=>nz(700,2600,2.2,.35,.28,'bandpass',p),
genCough:p=>{const o=pp(p);for(let k=0;k<4;k++){tn(62,40,.2,.1,'square',o,k*.13);nz(320,100,1,.14,.1,'lowpass',o,k*.13)}},genStart:p=>{const o=pp(p);for(let k=0;k<7;k++)tn(55+k*3,42+k*3,.18,.1,'square',o,k*.09)},
clang:p=>{const o=pp(p);for(const f of[212,337,521,790,1130])tn(f,f*.985,.12,1.5,'sine',o);nz(3000,700,1,.45,.25,'bandpass',o);tn(92,48,.55,.35,'sine',o)},
coins:()=>{for(let k=0;k<4;k++)tn(2300+rnd()*700,2200,.05,.16,'sine',null,k*.08)},
skitter:p=>{const o=pp(p);for(let k=0;k<6;k++)nz(1900,1100,5,.13,.03,'bandpass',o,k*.055)},gurgle:p=>{const o=pp(p);for(let k=0;k<6;k++)nz(380+rnd()*300,260,9,.16,.1,'bandpass',o,k*.1)},
thump:p=>nz(300,90,1,.38,.08,'lowpass',p),
scare:()=>{nz(1900,480,1.2,1.0,.95,'bandpass');tn(330,170,.55,.95,'sawtooth');tn(480,250,.45,.95,'square');tn(56,30,.9,.7,'sine');nzh(6500,.3,.6,.55,'highpass')},
whisper:p=>{const o=pp(p);for(let k=0;k<9;k++)nz(2000+rnd()*2600,1500+rnd()*1800,4,.05,.11+rnd()*.1,'bandpass',o,k*.1+rnd()*.03)},
stinger:()=>{tn(233,226,.2,2.6,'sawtooth');tn(247,240,.18,2.6,'sawtooth');tn(110,104,.32,2.6,'square');nzh(900,1,.12,2,'bandpass')},
heart:()=>{tn(62,38,.45,.15);tn(55,34,.32,.13,'sine',null,.17)},static:v=>nzh(5800,.3,v||.25,.4,'highpass'),
revive:p=>{const o=pp(p);nz(500,180,1,.65,.22,'lowpass',o);snd.screech(o);snd.gurgle(o)},
dissolve:p=>{const o=pp(p);nzh(600,1,.35,.7,'lowpass',o,0,90);tn(240,60,.25,.6,'sawtooth',o)}};

