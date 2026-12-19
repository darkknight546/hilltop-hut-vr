'use strict';
// ================= geometry helpers
const lath=(pts,seg,ps,pl)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(Math.max(p[0],.001),p[1])),seg||12,ps||0,pl||Math.PI*2);
function capG(r0,r1,len,bul,bp,seg){const pts=[[.001,-len-r1*.8],[r1*.62,-len-r1*.6],[r1*.93,-len-r1*.22]],N=9;
for(let i=N;i>=0;i--){const t=i/N;pts.push([lerp(r0,r1,t)+bul*Math.pow(Math.max(0,Math.sin(Math.PI*cl((t-bp)*1.6+.5,0,1))),2),-len*t])}
pts.push([r0*.93,r0*.22],[r0*.62,r0*.6],[.001,r0*.8]);return lath(pts,seg||10)}
const sphG=(r,sx,sy,sz,ws,hs)=>{const g=new THREE.SphereGeometry(r,ws||12,hs||9);g.scale(sx||1,sy||1,sz||1);return g};

// ================= creatures: sculpted single-skin meshes (c/*.bin) with smooth skin weights
const CT=[{n:'goblin',hp:5,sp:3.2,dm:5,s:.84,g:3,eye:0xffc22e},{n:'orc',hp:16,sp:1.9,dm:12,s:1.15,g:8,eye:0xff3a1e},{n:'wraith',hp:8,sp:4,dm:7,s:1.12,g:6,fly:1,eye:0x76ffee}];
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
function cMat(fly){const m=ps1Mat({skinning:true,emissive:fly?lc(0x07050f):new COL(0,0,0)},'crt'+(fly?'f':''),'2.2','.55',fly?'.3':'.6','vec3(.95,.97,.86)');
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
function mkCreature(t){const pl=POOL[t.n];if(pl&&pl.length){const o=pl.pop();o.mesh.rotation.set(0,0,0);o.mesh.scale.setScalar(o.sc);o.eyeOn=1;o.fr=0;o.mats[0].emissive.setRGB(0,0,0);
for(const b of o.mesh.skeleton.bones)b.rotation.set(0,0,0);return o}
const T=TPL[t.n],bones=T.bones.map(b=>{const o=new THREE.Bone();o.position.fromArray(b.pos);return o});T.bones.forEach((b,i)=>{if(b.parent>=0)bones[b.parent].add(bones[i])});
const bm=cMat(t.fly),mesh=new THREE.SkinnedMesh(T.geo,bm);mesh.rotation.order='YXZ';mesh.add(bones[0]);mesh.bind(new THREE.Skeleton(bones));
mesh.castShadow=mesh.receiveShadow=true;mesh.layers.enable(1);const Bn={};T.bones.forEach((b,i)=>Bn[b.name]=bones[i]);
if(t.fly){const r=new THREE.Mesh(ROBE,mRobe);r.castShadow=true;r.customDepthMaterial=dRobe;r.layers.enable(1);r.frustumCulled=false;Bn.hips.add(r)}
const sc=.93+rnd()*.14;mesh.scale.setScalar(sc);return {mesh,B:Bn,mats:[bm],hipY:T.hipY,eyes:T.eyes,eyeOn:1,sc,t}}
// procedural animation (ph: gait phase, mvA: 0..1 moving)
function animE(e,dt){const B=e.B,s=e.s,mv=e.mvA,sw=Math.sin(e.ph)*mv,cs=Math.cos(e.ph),t=e.t,lean=t.n==='goblin'?.3:t.fly?.12:.08,br=Math.sin(e.bt*2.1)*.02;
if(!t.fly){B.thighL.rotation.x=-sw*.6-.05;B.thighR.rotation.x=sw*.6-.05;B.shinL.rotation.x=(Math.max(0,cs)*.95*mv)+.1;B.shinR.rotation.x=(Math.max(0,-cs)*.95*mv)+.1;
B.footL.rotation.x=-B.thighL.rotation.x*.4-.05;B.footR.rotation.x=-B.thighR.rotation.x*.4-.05;B.hips.position.y=e.hipY-.02*(1-mv)+Math.abs(cs)*.03*s*mv-(t.n==='goblin'?.035:0);}
else B.hips.position.y=e.hipY+Math.sin(e.bt*1.7)*.06;
B.hips.rotation.y=sw*.12;B.chest.rotation.y=-sw*.16;B.spine.rotation.x=lean+br-e.st*1.4;B.spine.rotation.z=Math.sin(e.bt*.7)*.02;B.chest.rotation.x=br*.5+(e.aw>0?.15*cl(e.aw/.5,0,1):0);
B.neck.rotation.x=-lean*.6;B.head.rotation.y=cl(e.look,-.9,.9)*.7;B.head.rotation.x=-.04+e.st*.6;
B.armL.rotation.x=sw*.5+(t.fly?-.6:0);B.armL.rotation.z=t.fly?.05:-.04;B.foreL.rotation.x=-.3-Math.abs(sw)*.25-(t.fly?.55:0);
let ar=-sw*.5,fr=-.3-Math.abs(sw)*.25;if(e.aw>0){const k=cl(e.aw/.5,0,1);ar=lerp(ar,-2.6,k);fr=lerp(fr,-1.1,k)}else if(e.sk>0){const k=1-e.sk/.25;ar=lerp(-2.6,.5,Math.min(1,k*1.6));fr=lerp(-1.1,-.15,k)}
B.armR.rotation.x=ar+(t.fly?-.6:0);B.armR.rotation.z=t.fly?-.05:.04;B.foreR.rotation.x=fr;B.handR.rotation.x=e.aw>0?-.3:0}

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
let AC=null,NB,wg,lg,rg,fireG,insA=0;
function pan(pp,y){const p=AC.createPanner(),f=AC.createBiquadFilter();p.panningModel=MOB?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=4;p.rolloffFactor=1.3;
const py=y!=null?y:(pp.g?pp.g.position.y+1:H(pp.x,pp.z)+1.5);if(p.positionX){p.positionX.value=pp.x;p.positionY.value=py;p.positionZ.value=pp.z}else p.setPosition(pp.x,py,pp.z);
f.frequency.value=insA>.5?900:20000;p.connect(f);f.connect(AC.destination);return p}
const _lf=new V3(),_lu=new V3();
function LST(){if(!AC)return;const L=AC.listener;_lf.set(0,0,-1).applyQuaternion(HEADQ);_lu.set(0,1,0).applyQuaternion(HEADQ);
if(L.positionX){L.positionX.value=HEADW.x;L.positionY.value=HEADW.y;L.positionZ.value=HEADW.z;L.forwardX.value=_lf.x;L.forwardY.value=_lf.y;L.forwardZ.value=_lf.z;L.upX.value=_lu.x;L.upY.value=_lu.y;L.upZ.value=_lu.z}
else{L.setPosition(HEADW.x,HEADW.y,HEADW.z);L.setOrientation(_lf.x,_lf.y,_lf.z,_lu.x,_lu.y,_lu.z)}}
function nz(f0,f1,q,v,dur,type,pp,dl){if(!AC)return;const t0=AC.currentTime+(dl||0),s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type=type||'bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t0);f.frequency.exponentialRampToValueAtTime(f1,t0+dur);
const g=AC.createGain();g.gain.setValueAtTime(v,t0);g.gain.exponentialRampToValueAtTime(.001,t0+dur);s.connect(f);f.connect(g);g.connect(pp?pan(pp):AC.destination);s.start(t0,rnd());s.stop(t0+dur+.05)}
function tn(f0,f1,v,dur,type,pp,dl){if(!AC)return;const t0=AC.currentTime+(dl||0),o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f0,t0);o.frequency.exponentialRampToValueAtTime(f1,t0+dur);
g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(v,t0+Math.min(.02,dur*.2));g.gain.exponentialRampToValueAtTime(.001,t0+dur);o.connect(g);g.connect(pp?pan(pp,pp.y):AC.destination);o.start(t0);o.stop(t0+dur+.05)}
function audio(){if(AC){if(AC.state!=='running')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
const n=AC.sampleRate*2;NB=AC.createBuffer(1,n,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<n;i++)d[i]=rnd()*2-1;
const loop=(type,fq,q,off)=>{const s=AC.createBufferSource();s.buffer=NB;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);s.start(0,off);return g};
wg=loop('lowpass',420,.7,0);wg.connect(AC.destination);rg=loop('highpass',1400,.7,.7);rg.connect(AC.destination);fireG=loop('bandpass',520,.6,1.3);fireG.connect(pan({x:FX,z:FZ},fy+.5));
const o=AC.createOscillator(),lf=AC.createOscillator(),cg=AC.createGain();lg=AC.createGain();o.frequency.value=4400;lf.frequency.value=14;cg.gain.value=0;lg.gain.value=0;o.connect(cg);cg.connect(AC.destination);lf.connect(lg);lg.connect(cg.gain);o.start();lf.start()}
const snd={wood:()=>{nz(500,200,1.4,.2,.09,'lowpass');tn(110,70,.1,.08)},thunder:()=>{nz(160,30,.5,.8,3,'lowpass');nz(90,30,.5,.5,2,'lowpass',null,.3)},creak:()=>tn(220+rnd()*40,140,.05,.55,'sawtooth'),
step:()=>{nz(380,140,.8,.13,.1,'lowpass');nz(2400,1200,.8,.025,.06,'bandpass')},hand:v=>{v=v||.3;nz(300+200*v,110,.8,.05+.12*v,.09,'lowpass');nz(1800,900,.9,.012+.02*v,.05,'bandpass')},swish:()=>nz(500,2800,1.2,.2,.2),hit:p=>{tn(140,45,.45,.14,'sine',p);nz(1400,250,1,.3,.09,'bandpass',p)},
hurt:()=>{tn(220,90,.3,.25,'square');nz(400,100,1,.3,.12,'lowpass')},grr:p=>{tn(80+rnd()*40,48,.16,.8,'sawtooth',p);nz(320,110,2,.06,.7,'bandpass',p)},estep:p=>nz(220,90,.8,.35,.1,'lowpass',p),
buy:()=>tn(660,990,.1,.15),thud:p=>{tn(90,40,.5,.25,'sine',p);nz(300,80,1,.35,.2,'lowpass',p)},die:p=>{tn(150,40,.3,.6,'sawtooth',p);nz(500,120,1.5,.1,.5,'bandpass',p)},
owl:p=>{tn(390,355,.09,.32,'sine',p);tn(400,350,.11,.55,'sine',p,.5);tn(395,345,.07,.35,'sine',p,1.15)},
bird:p=>{const b=2400+rnd()*1600;for(let i=0;i<3+rnd()*4;i++)tn(b*(1+rnd()*.3),b*(1.2+rnd()*.5),.03,.07,'sine',p,i*.11)},
howl:p=>{tn(310,520,.05,1.2,'sine',p);tn(520,470,.06,1.8,'sine',p,1.15);tn(470,300,.05,1.4,'sine',p,2.9)},crack:()=>nz(2500,900,2,.06+rnd()*.06,.04,'bandpass',{x:FX,z:FZ,y:fy+.4})};
