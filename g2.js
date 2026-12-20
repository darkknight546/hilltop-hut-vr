'use strict';
// ================= terrain height field
function hsh(i,j){let n=(Math.imul(i,374761393)+Math.imul(j,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
function vn(x,z){const xi=Math.floor(x),zi=Math.floor(z);let u=x-xi,v=z-zi;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hsh(xi,zi),b=hsh(xi+1,zi),c=hsh(xi,zi+1),d=hsh(xi+1,zi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
function fbm(x,z){return vn(x,z)*.5+vn(x*2.03+17.1,z*2.03+5.3)*.25+vn(x*4.07+31.7,z*4.07+9.1)*.125+vn(x*8.11+3.3,z*8.11+41.9)*.0625}
const n3=(x,y,z)=>(vn(x+y*.71,z-y*.37)+vn(y+z*.53+7.1,x+z*.27-3.3))*.5;
function H(x,z){const r=Math.hypot(x,z);let h=9.5*Math.exp(-Math.pow(Math.max(0,r-7.5),2)/750);const w=cl((r-9)/22,0,1);
h+=(fbm(x*.03,z*.03)-.47)*8*w+(vn(x*.17,z*.17)-.5)*.5*w;const m=cl((r-115)/170,0,1);h+=m*m*(60+(fbm(x*.011+40,z*.011+7)-.5)*90);return h}
const hy=H(0,0),FX=3.6,FZ=6.4,fy=H(FX,FZ);
const PATH=[[0,2.6],[.8,8],[3,14.5],[7.5,23],[14,32],[23,41],[33,51],[45,60]];
function pathD(x,z){let b=1e9;for(let i=0;i<PATH.length-1;i++){const [ax,az]=PATH[i],[bx,bz]=PATH[i+1],vx=bx-ax,vz=bz-az,t=cl(((x-ax)*vx+(z-az)*vz)/(vx*vx+vz*vz),0,1),dx=x-ax-vx*t,dz=z-az-vz*t;b=Math.min(b,dx*dx+dz*dz)}return Math.sqrt(b)}
function groundW(x,z,ny){const r=Math.hypot(x,z);
let d=sst(7.6,5.0,r+(vn(x*.6,z*.6)-.5)*2.2);
d=Math.max(d,sst(1.5,.6,pathD(x,z)+(vn(x*.8,z*.8)-.5)*.7)*.92);
d=Math.max(d,sst(.68,.8,fbm(x*.08+3,z*.08+9))*.75,sst(2.3,1.1,Math.hypot(x-FX,z-FZ)));
let rk=sst(.84,.7,ny);rk=Math.max(rk,sst(.74,.88,fbm(x*.05+11,z*.05+2))*.85*cl((r-14)/10,0,1),cl((r-160)/90,0,1)*sst(.9,.78,ny));
const g=Math.max(0,1-d-rk),s=g+d+rk;return [g/s,d/s,rk/s]}
const nyAt=(x,z)=>{const e=.6,a=H(x+e,z)-H(x-e,z),b=H(x,z+e)-H(x,z-e);return 2*e/Math.sqrt(a*a+b*b+4*e*e)};

// ================= colliders (axis aligned rects [x0,x1,z0,z1] and circles in a grid)
const WL=[],EWL=[],CG=new Map();
function addCirc(x,z,r){const k=Math.floor(x/8)+','+Math.floor(z/8);if(!CG.has(k))CG.set(k,[]);CG.get(k).push([x,z,r])}
function nearCirc(x,z,d){const gx=Math.floor(x/8),gz=Math.floor(z/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=CG.get((gx+i)+','+(gz+j));if(c)for(const t of c)if(Math.hypot(x-t[0],z-t[1])<d+t[2])return true}return false}
function pushR(o,r,list){for(const w of list){const cx=cl(o.x,w[0],w[1]),cz=cl(o.z,w[2],w[3]),dx=o.x-cx,dz=o.z-cz,d=Math.hypot(dx,dz);if(d<r){if(d>1e-4){o.x=cx+dx/d*r;o.z=cz+dz/d*r}else{const a=o.x-w[0],b=w[1]-o.x,c=o.z-w[2],e=w[3]-o.z,m=Math.min(a,b,c,e);if(m===a)o.x=w[0]-r;else if(m===b)o.x=w[1]+r;else if(m===c)o.z=w[2]-r;else o.z=w[3]+r}}}}
function pushC(o,r){const gx=Math.floor(o.x/8),gz=Math.floor(o.z/8);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const c=CG.get((gx+i)+','+(gz+j));if(!c)continue;for(const t of c){const dx=o.x-t[0],dz=o.z-t[1],d=Math.hypot(dx,dz),m=r+t[2];if(d<m&&d>1e-4){o.x=t[0]+dx/d*m;o.z=t[1]+dz/d*m}}}}
function collide(o,r,en){pushR(o,r,WL);if(en)pushR(o,r,EWL);pushC(o,r)}

// ================= geometry helpers
const w_m=new THREE.Matrix4(),w_q=new THREE.Quaternion(),w_e=new THREE.Euler(),w_p=new V3(),w_s=new V3(),_up=new V3(0,1,0);
function mergeG(list){let n=0;const L=list.map(g=>g.index?g.toNonIndexed():g);for(const g of L)n+=g.attributes.position.count;
const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
for(const g of L){const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(g.attributes.uv)U.set(g.attributes.uv.array,o*2);o+=c}
const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('uv',new THREE.BufferAttribute(U,2));r.computeBoundingSphere();return r}
function boxG(w,h,d,t){const g=new THREE.BoxGeometry(w,h,d),uv=g.attributes.uv,sc=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const f=(i/4)|0;uv.setXY(i,uv.getX(i)*sc[f][0]/t,uv.getY(i)*sc[f][1]/t)}return g}
function xf(g,x,y,z,rx,ry,rz,s){w_e.set(rx||0,ry||0,rz||0,'YXZ');w_q.setFromEuler(w_e);w_m.compose(w_p.set(x,y,z),w_q,w_s.set(s||1,s||1,s||1));g.applyMatrix4(w_m);return g}
function sliceG(g,a,c){const r=new THREE.BufferGeometry();for(const k of['position','normal','uv']){const at=g.attributes[k],s=at.itemSize;r.setAttribute(k,new THREE.BufferAttribute(at.array.slice(a*s,(a+c)*s),s))}return r}
const BAT=new Map();function addB(m,g){if(!BAT.has(m))BAT.set(m,[]);BAT.get(m).push(g)}
function flushB(par,l1){for(const [m,l] of BAT){const me=new THREE.Mesh(mergeG(l),m);me.castShadow=me.receiveShadow=true;if(l1)me.layers.enable(1);par.add(me)}BAT.clear()}
function smoothN(g){const p=g.attributes.position,n=g.attributes.normal,m=new Map(),k=i=>Math.round(p.getX(i)*1e3)+','+Math.round(p.getY(i)*1e3)+','+Math.round(p.getZ(i)*1e3);
for(let i=0;i<p.count;i++){const s=k(i);const v=m.get(s)||[0,0,0];v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i);m.set(s,v)}
for(let i=0;i<p.count;i++){const v=m.get(k(i)),l=Math.hypot(v[0],v[1],v[2])||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}return g}
function depthMat(map){return new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:map,alphaTest:.4,side:THREE.DoubleSide})}

// ================= materials
const mLog=MS({map:TX.log,normalMap:TX.logN,roughness:.92}),mEnd=MS({map:TX.logEnd,roughness:.95});
const mWood=MS({map:TX.wood,normalMap:TX.woodN,roughness:.86}),mWoodD=MS({map:TX.wood,normalMap:TX.woodN,color:lc(0x9c8c7c),roughness:.9});
const mThatch=MS({map:TX.thatch,normalMap:TX.thatchN,roughness:1}),mStone=MS({map:TX.stone,normalMap:TX.stoneN,roughness:.95});
const mChink=MS({map:TX.dirt,normalMap:TX.dirtN,color:lc(0xbdb3a2),roughness:1}),mIron=MS({map:TX.metal,roughnessMap:TX.metalR,color:lc(0x77726c),metalness:.75,roughness:1});
const mBark=MS({map:TX.bark,normalMap:TX.barkN,normalScale:new THREE.Vector2(1.3,1.3),roughness:.96}),mBarkP=MS({map:TX.bark,normalMap:TX.barkN,color:lc(0xb89a88),roughness:.96});
const mCloth=c=>MS({map:TX.cloth,normalMap:TX.clothN,color:lc(c),roughness:1});
const mSoot=MS({color:lc(0x0e0c0a),roughness:1});
const mLeaf=MS({map:TX.leaf,alphaTest:.4,side:THREE.DoubleSide,roughness:.8},{key:'leaf',flip:1,vs:windVS(.045),fs:transl});
const mPine=MS({map:TX.pine,alphaTest:.4,side:THREE.DoubleSide,roughness:.85},{key:'pine',flip:1,vs:windVS(.03),fs:transl});
const mFern=MS({map:TX.fern,alphaTest:.42,side:THREE.DoubleSide,roughness:.85},{key:'fern',flip:1,vs:windVS(.03,'(uv.y)'),fs:transl});
const GDU={value:58};
const mGrass=MS({map:TX.grassB,alphaTest:.42,side:THREE.DoubleSide,roughness:1},{key:'grs',flip:1,uni:{uGD:GDU},vh:'uniform float uGD;',vs:s=>{windVS(.09,'(uv.y*uv.y)')(s);s.vertexShader=s.vertexShader.replace('#include <project_vertex>','{vec4 gw=modelMatrix*vec4(instanceMatrix[3].xyz,1.);float gf=smoothstep(uGD,uGD-16.,distance(gw.xz,cameraPosition.xz));transformed*=vec3(mix(.3,1.,gf),gf,mix(.3,1.,gf));}\n#include <project_vertex>')},
fs:s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=mix(.35,1.,smoothstep(0.,.6,vUv.y));');transl(s)}});
const mRock=MS({map:TX.rock,color:lc(0xd8d8d8),roughness:.94},{key:'rock',vh:'varying vec3 vOP;varying vec3 vON;',fh:'varying vec3 vOP;varying vec3 vON;',
vs:s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOP=position;vON=normal;')},
fs:s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 bw=pow(abs(vON),vec3(4.));bw/=bw.x+bw.y+bw.z;
vec3 tc=mapTexelToLinear(texture2D(map,vOP.zy*.42)).rgb*bw.x+mapTexelToLinear(texture2D(map,vOP.xz*.42)).rgb*bw.y+mapTexelToLinear(texture2D(map,vOP.xy*.42)).rgb*bw.z;
float mo=smoothstep(.5,.85,vON.y)*smoothstep(.3,.6,texture2D(map,vOP.xz*.13).g);tc=mix(tc,tc*vec3(.55,.75,.38),mo*.8);diffuseColor.rgb*=tc;`)}});
for(const m of[mLeaf,mPine,mFern,mGrass])if(GL2)m.alphaToCoverage=true;
const TERU={uDirt:{value:TX.dirt},uDirtN:{value:TX.dirtN},uRock:{value:TX.rock},uRockN:{value:TX.rockN},uNz:{value:TX.noise},uWet:{value:0}};
const terM=MS({map:TX.grass,normalMap:TX.grassN,roughness:1},{key:'ter',uni:TERU,vh:'attribute vec3 aW;varying vec3 vW;',fh:'varying vec3 vW;uniform sampler2D uDirt,uDirtN,uRock,uRockN,uNz;uniform float uWet;',
vs:s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=aW;')},
fs:s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`vec3 wpT=cameraPosition+vFW;vec4 mac=texture2D(uNz,vUv*.012);
vec3 tg=mapTexelToLinear(texture2D(map,vUv)).rgb;`+(MOB?'tg*=mix(.86,1.1,mac.r);':'tg=mix(tg,mapTexelToLinear(texture2D(map,vUv*.29+.37)).rgb,smoothstep(.35,.65,mac.r));')+`
vec3 wv=vW;wv.y*=1.+.6*(mac.b-.5);wv/=max(wv.x+wv.y+wv.z,.001);
vec3 tc=tg*wv.x;if(wv.y>.004)tc+=sRGBToLinear(texture2D(uDirt,vUv*1.23)).rgb*wv.y;if(wv.z>.004)tc+=sRGBToLinear(texture2D(uRock,vUv*.64)).rgb*wv.z;tc*=mix(vec3(.88,.93,.84),vec3(1.08,1.03,.94),mac.g);
float fr=smoothstep(150.,215.,length(wpT.xz))*(1.-smoothstep(58.,85.,wpT.y))*(1.-wv.z*.8);
if(fr>.001)tc=mix(tc,vec3(.016,.028,.013)*(.55+.9*texture2D(uNz,wpT.xz*.021).g),fr*.9);
tc*=1.-.3*uWet;diffuseColor.rgb*=tc;`).replace('#include <normal_fragment_maps>',``+(MOB?'vec3 mapN=mix(texture2D(normalMap,vUv).xyz*2.-1.,vec3(0.,0.,1.),.4*(1.-wv.x));':'vec3 mapN=(texture2D(normalMap,vUv).xyz*2.-1.)*wv.x;if(wv.y>.004)mapN+=(texture2D(uDirtN,vUv*1.23).xyz*2.-1.)*wv.y;if(wv.z>.004)mapN+=(texture2D(uRockN,vUv*.64).xyz*2.-1.)*wv.z;mapN=normalize(mapN);')+`mapN.xy*=normalScale;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);`)
.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*(1.-.55*uWet);')}});

// ================= terrain mesh (dense near the hill, sparse toward the mountains)
function buildTerrain(){const N=256,TR=480,g=new THREE.PlaneGeometry(2,2,N,N);g.rotateX(-Math.PI/2);
const p=g.attributes.position,uv=g.attributes.uv,cnt=p.count,wp=t=>Math.sign(t)*TR*(.21*Math.abs(t)+.79*Math.pow(Math.abs(t),4));
for(let i=0;i<cnt;i++){const x=wp(p.getX(i)),z=wp(p.getZ(i));p.setXYZ(i,x,H(x,z),z);uv.setXY(i,x/3.2,-z/3.2)}
g.computeVertexNormals();const nr=g.attributes.normal,w=new Float32Array(cnt*3);
for(let i=0;i<cnt;i++){const W=groundW(p.getX(i),p.getZ(i),nr.getY(i));w[i*3]=W[0];w[i*3+1]=W[1];w[i*3+2]=W[2]}
g.setAttribute('aW',new THREE.BufferAttribute(w,3));const m=new THREE.Mesh(g,terM);m.receiveShadow=true;m.frustumCulled=false;S.add(m)}

// ================= grass (chunked instanced clumps)
const GRASS=[];
function buildGrass(){const geo=new THREE.BufferGeometry(),P=[],Nn=[],U=[],I=[];
for(let k=0;k<3;k++){const a=k*Math.PI/3,cx=Math.cos(a)*.5,cz=Math.sin(a)*.5;for(let j=0;j<=2;j++){const v=j/2,y=v*.62,wj=[.32,.74,1][j];for(const s of[-1,1]){P.push(cx*s*wj,y,cz*s*wj);Nn.push(0,1,0);U.push(s<0?0:1,v)}}
const b=k*6;for(let j=0;j<2;j++){const q=b+j*2;I.push(q,q+1,q+3,q,q+3,q+2)}}
geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setIndex(I);
sseed(4242);const cells=new Map(),CS=MOB?36:24,GMAX=MOB?22000:34000;let tot=0;
geo.boundingSphere=new THREE.Sphere(new V3(0,0,0),CS*.75+2);
for(let i=0;i<90000&&tot<GMAX;i++){const a=srnd()*6.283,r=5+Math.pow(srnd(),.62)*68,x=Math.cos(a)*r,z=Math.sin(a)*r;
if(Math.abs(x)<3.5&&Math.abs(z)<3.1)continue;const W=groundW(x,z,nyAt(x,z));if(srnd()>W[0]*1.35-.25)continue;if(r>62&&srnd()<.55)continue;
const k=Math.floor(x/CS)+','+Math.floor(z/CS);if(!cells.has(k))cells.set(k,[]);cells.get(k).push([x,z]);tot++}
const ms=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new COL(),e=new THREE.Euler();
for(const [k,l] of cells){const [gx,gz]=k.split(',').map(Number),cx=(gx+.5)*CS,cz=(gz+.5)*CS,cy=H(cx,cz);
for(let i=l.length-1;i>0;i--){const j=Math.floor(srnd()*(i+1));const t=l[i];l[i]=l[j];l[j]=t}
const im=new THREE.InstancedMesh(geo,mGrass,l.length);im.position.set(cx,cy,cz);im.receiveShadow=true;im.castShadow=false;
l.forEach(([x,z],i)=>{const s=.7+srnd()*.6,sy=s*(.7+srnd()*.7);e.set((srnd()-.5)*.15,srnd()*6.28,(srnd()-.5)*.15);q.setFromEuler(e);
ms.compose(w_p.set(x-cx,H(x,z)-cy-.04,z-cz),q,w_s.set(s,sy,s));im.setMatrixAt(i,ms);
const dry=sst(.55,.8,fbm(x*.04+5,z*.04+1)),v=.82+srnd()*.3;c.setRGB(v*(1+.25*dry),v*(1+.05*dry),v*(.9-.15*dry));im.setColorAt(i,c)});
im.userData.n=l.length;S.add(im);GRASS.push(im)}}
function grassQ(){for(const g of GRASS)g.count=HQ?g.userData.n:Math.ceil(g.userData.n*(MOB?.42:.45));GDU.value=HQ?58:MOB?34:40}

// ================= trees
const TG_=()=>({p:[],n:[],u:[],i:[]});
function toGeo(G){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));g.setIndex(G.i);g.computeBoundingSphere();return g}
function tube(G,pts,rads,sides,vs,uo){const n=pts.length,base=G.p.length/3,N=new V3(),B=new V3(),T=new V3(),t0=new V3().subVectors(pts[1],pts[0]).normalize();
N.set(0,0,1);if(Math.abs(t0.z)>.9)N.set(1,0,0);N.addScaledVector(t0,-N.dot(t0)).normalize();let len=0;
for(let i=0;i<n;i++){if(i>0)len+=pts[i].distanceTo(pts[i-1]);T.subVectors(pts[Math.min(i+1,n-1)],pts[Math.max(i-1,0)]).normalize();N.addScaledVector(T,-N.dot(T)).normalize();B.crossVectors(T,N);
for(let j=0;j<=sides;j++){const a=j/sides*6.2832,ca=Math.cos(a),sa=Math.sin(a),nx=N.x*ca+B.x*sa,ny=N.y*ca+B.y*sa,nz=N.z*ca+B.z*sa;
G.p.push(pts[i].x+nx*rads[i],pts[i].y+ny*rads[i],pts[i].z+nz*rads[i]);G.n.push(nx,ny,nz);G.u.push(j/sides*uo,len/vs)}}
for(let i=0;i<n-1;i++)for(let j=0;j<sides;j++){const a=base+i*(sides+1)+j,b=a+sides+1;G.i.push(a,a+1,b,b,a+1,b+1)}}
function cards(G,c,size,count,spread,crown,up,lo){for(let k=0;k<count;k++){
const o=new V3(srnd()-.5,srnd()-.5,srnd()-.5).normalize().multiplyScalar(spread*Math.cbrt(srnd())),ctr=c.clone().add(o);
const nn=new V3(srnd()-.5,srnd()-.5+(up||0),srnd()-.5).normalize(),t=Math.abs(nn.y)>.9?new V3(1,0,0):new V3(0,1,0);
const ua=new V3().crossVectors(nn,t).normalize(),va=new V3().crossVectors(nn,ua),ro=srnd()*6.283,cr=Math.cos(ro),sr=Math.sin(ro);
const U=ua.clone().multiplyScalar(cr).addScaledVector(va,sr),Vv=ua.clone().multiplyScalar(-sr).addScaledVector(va,cr),s=size*(.75+srnd()*.5)/2*(lo?1.6:1),b=G.p.length/3;
if(lo&&k%3)continue;
for(const [a,bb,uu,vv] of[[-1,-1,0,0],[1,-1,1,0],[1,1,1,1],[-1,1,0,1]]){const p=ctr.clone().addScaledVector(U,a*s).addScaledVector(Vv,bb*s);G.p.push(p.x,p.y,p.z);
const sn=p.clone().sub(crown).normalize().multiplyScalar(.75).addScaledVector(nn,.25).addScaledVector(_up,.25).normalize();G.n.push(sn.x,sn.y,sn.z);G.u.push(uu,vv)}
G.i.push(b,b+1,b+2,b,b+2,b+3)}}
function quad(G,st,en,sv,w,ctr,u0){const b=G.p.length/3,h=w/2,P=[st.clone().addScaledVector(sv,-h),en.clone().addScaledVector(sv,-h),en.clone().addScaledVector(sv,h),st.clone().addScaledVector(sv,h)],UV=[[u0||0,0],[1,0],[1,1],[u0||0,1]];
for(let i=0;i<4;i++){const p=P[i];G.p.push(p.x,p.y,p.z);const n=p.clone().sub(ctr).normalize().addScaledVector(_up,.6).normalize();G.n.push(n.x,n.y,n.z);G.u.push(UV[i][0],UV[i][1])}G.i.push(b,b+1,b+2,b,b+2,b+3)}
// lo=true builds a cheaper version of the same tree (same random sequence, so the silhouette matches)
function oakGeo(seed,lo){sseed(seed);const W=TG_(),L=TG_(),H0=4.2+srnd()*2.2,lean=new V3((srnd()-.5)*.7,0,(srnd()-.5)*.7),tp=[],tr=[],R0=.3+srnd()*.1;
for(let i=0;i<=9;i++){const t=i/9;tp.push(new V3(lean.x*t*t+(srnd()-.5)*.08*t,t*H0,lean.z*t*t+(srnd()-.5)*.08*t));tr.push(R0*lerp(1,.45,t)*(1+.7*Math.pow(1-t,8)))}
tube(W,lo?tp.filter((p,i)=>i%3==0):tp,lo?tr.filter((p,i)=>i%3==0):tr,lo?6:11,1.4,2);const crown=new V3(lean.x,H0+1.8,lean.z),nb=5+Math.floor(srnd()*3);
for(let b=0;b<nb;b++){const t0=.45+srnd()*.5,si=Math.min(8,Math.floor(t0*9)),st=tp[si].clone(),r0=tr[si]*.62,az=b/nb*6.283+srnd()*.7,el=.35+srnd()*.6;
let d=new V3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));const len=2.2+srnd()*2,bp=[st],br=[r0];let p=st.clone();
for(let k=1;k<=6;k++){d.y+=.05;d.x+=(srnd()-.5)*.25;d.z+=(srnd()-.5)*.25;d.normalize();p=p.clone().addScaledVector(d,len/6);bp.push(p);br.push(r0*lerp(1,.18,k/6))}
tube(W,lo?[bp[0],bp[3],bp[6]]:bp,lo?[br[0],br[3],br[6]]:br,lo?4:6,1.2,1);
for(let k=2;k<=6;k++){const sp=bp[k],sd=d.clone().add(new V3(srnd()-.5,srnd()*.6,srnd()-.5)).normalize(),sl=.8+srnd()*1.1,e=sp.clone().addScaledVector(sd,sl),m=sp.clone().addScaledVector(sd,sl*.5).add(new V3(0,.12,0));
if(!lo)tube(W,[sp,m,e],[br[k]*.55,br[k]*.35,.02],4,1,1);cards(L,e,1.3,6,.55,crown,.3,lo);cards(L,m,1.15,3,.45,crown,.3,lo)}
cards(L,bp[6],1.35,7,.6,crown,.4,lo)}
cards(L,crown,1.45,16,1.3,crown,.5,lo);return [toGeo(W),toGeo(L),H0]}
function pineGeo(seed,lo){sseed(seed);const W=TG_(),L=TG_(),H0=9+srnd()*5,R0=.26+srnd()*.1,tp=[],tr=[];
for(let i=0;i<=8;i++){const t=i/8;tp.push(new V3((srnd()-.5)*.06,t*H0,(srnd()-.5)*.06));tr.push(R0*lerp(1,.08,t)*(1+.5*Math.pow(1-t,10)))}
tube(W,lo?tp.filter((p,i)=>i%2==0):tp,lo?tr.filter((p,i)=>i%2==0):tr,lo?5:9,1.4,2);const yb=1.7+srnd()*.8;
for(let y=yb;y<H0-.3;y+=.4+srnd()*.14){const f=(y-yb)/(H0-yb),Lb=.35+2.6*Math.pow(1-f,1.05)*(.85+srnd()*.3),nw=5+Math.floor(srnd()*3),a0=srnd()*6.28,ctr=new V3(0,y+.8,0);
for(let k=0;k<nw;k++){const a=a0+k/nw*6.283+(srnd()-.5)*.4,droop=-.12-.35*(1-f)+(srnd()-.5)*.15,dir=new V3(Math.cos(a),droop,Math.sin(a)).normalize(),side=new V3(-Math.sin(a),0,Math.cos(a));
const st=new V3(0,y,0).addScaledVector(dir,.03),en=st.clone().addScaledVector(dir,Lb);
for(const rl of[-.45,.4]){const r2=rl+(srnd()-.5)*.3,sv=side.clone().multiplyScalar(Math.cos(r2)).add(new V3(0,Math.sin(r2),0)).normalize();if(!lo||rl<0)quad(L,st,en,lo?side:sv,Lb*(lo?.75:.62),ctr)}}
if(y<yb+2&&srnd()<.5&&!lo)tube(W,[new V3(0,y-.3,0),new V3(Math.cos(a0)*.5,y-.45,Math.sin(a0)*.5)],[.03,.01],3,1,1)}
for(let k=0;k<3;k++){const a=k*1.05,sv=new V3(Math.cos(a),0,Math.sin(a));quad(L,new V3(0,H0-1.2,0),new V3(0,H0+.35,0),sv,.7,new V3(0,H0-2,0))}
return [toGeo(W),toGeo(L),H0]}
function bushGeo(seed){sseed(seed);const L=TG_();cards(L,new V3(0,.55,0),.95,26,.6,new V3(0,-.2,0),.7);return toGeo(L)}
function fernGeo(seed){sseed(seed);const G=TG_();for(let k=0;k<8;k++){const a=k/8*6.283+srnd()*.4,tilt=.5+srnd()*.45,L=.7+srnd()*.35,h=new V3(Math.cos(a),0,Math.sin(a)),side=new V3(-Math.sin(a),0,Math.cos(a)),w=.2;
const pts=[new V3(0,.02,0),h.clone().multiplyScalar(L*.45).add(new V3(0,Math.sin(tilt)*L*.5,0)),h.clone().multiplyScalar(L*.9).add(new V3(0,Math.sin(tilt)*L*.35,0))],b=G.p.length/3;
pts.forEach((p,i)=>{for(const s of[-1,1]){const q=p.clone().addScaledVector(side,s*w*(i==0?.4:1));G.p.push(q.x,q.y,q.z);G.n.push(0,1,0);G.u.push(s<0?0:1,i/2)}});
for(let i=0;i<2;i++){const q=b+i*2;G.i.push(q,q+1,q+3,q,q+3,q+2)}}return toGeo(G)}
function rockGeo(seed,lo){const g=new THREE.IcosahedronGeometry(1,lo?1:3),p=g.attributes.position,o=seed*3.7;
for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=1+.42*(n3(x*1.2+o,y*1.2,z*1.2)-.5)+.14*(n3(x*3+o,y*3,z*3)-.5)+.05*(n3(x*7+o,y*7,z*7)-.5);x*=k;y*=k*.72;z*=k*1.1;if(y<-.25)y=-.25+(y+.25)*.25;p.setXYZ(i,x,y,z)}
g.computeVertexNormals();return smoothN(g)}
// ---- view/distance culling: each set rewrites its instance list per frame (frustum + range), shared by its meshes
const TRK=[],RCK=[],LGS=[],STP=[];// collision records for VR physics: trunks, rocks, logs, stumps
const TREES=[],CSETS=[],_fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere();
function instM(geo,mat,cap,shadow,depth){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,cap));m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=!!shadow;m.receiveShadow=true;
if(depth)m.customDepthMaterial=depth;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m);return m}
function mkSet(items,meshes,minD,maxD,shD){const attr=meshes[0].instanceMatrix;for(const m of meshes)m.instanceMatrix=attr;CSETS.push({items,meshes,attr,minD,maxD,shD})}
function item(mt,x,y,z,r){return {e:new Float32Array(mt.elements),x,y,z,r}}
function cullAll(){C.updateMatrixWorld();_pm.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse);_fr.setFromProjectionMatrix(_pm);const cx=HEADW.x,cz=HEADW.z,qf=HQ?1:.7;
for(const s of CSETS){let n=0;const arr=s.attr.array,lo2=(s.minD*qf)**2,hi2=Math.min(s.maxD*qf,150)**2,sh2=(s.shD*qf)**2;
for(const it of s.items){const dx=it.x-cx,dz=it.z-cz,d2=dx*dx+dz*dz;if(d2>=hi2||d2<lo2)continue;_sp.center.set(it.x,it.y,it.z);_sp.radius=it.r;if(!_fr.intersectsSphere(_sp)&&d2>sh2)continue;arr.set(it.e,n*16);n++}
for(const m of s.meshes){m.count=n;m.visible=n>0}s.attr.updateRange.offset=0;s.attr.updateRange.count=n*16;s.attr.needsUpdate=true}
const gd2=(GDU.value+(MOB?26:18))**2;for(const g of GRASS){const dx=g.position.x-cx,dz=g.position.z-cz;g.visible=dx*dx+dz*dz<gd2}}
function buildTrees(){const TS=MOB?[[oakGeo,101],[oakGeo,202],[pineGeo,505],[pineGeo,606]]:[[oakGeo,101],[oakGeo,202],[oakGeo,303],[pineGeo,505],[pineGeo,606],[pineGeo,707]],NO=MOB?2:3,
V=TS.map(([f,sd])=>f(sd)),VL=TS.map(([f,sd])=>f(sd,1)),vmap=v=>MOB?(v<3?v%2:2+(v-3)%2):v;
const lists=V.map(()=>[]),mt=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();sseed(777);
let n=0;for(let t=0;t<9000&&n<330;t++){const a=srnd()*6.283,r=13+Math.pow(srnd(),.9)*200,x=Math.cos(a)*r,z=Math.sin(a)*r;
if(pathD(x,z)<3.2||Math.hypot(x-FX,z-FZ)<6)continue;if(nyAt(x,z)<.8)continue;if(nearCirc(x,z,r>95?3.2:3.8))continue;
const v=vmap(Math.floor(srnd()*6)),s=.8+srnd()*.45,y=H(x,z)-.12;e.set((srnd()-.5)*.05,srnd()*6.28,(srnd()-.5)*.05);q.setFromEuler(e);mt.compose(w_p.set(x,y,z),q,w_s.set(s,s*(.9+srnd()*.2),s));
const h=V[v][2]*s;lists[v].push(item(mt,x,y+h*.5,z,h*.62+2));addCirc(x,z,(v<NO?.38:.3)*s);TREES.push([x,z,v]);TRK.push([x,y,z,(v<NO?.4:.33)*s,h]);n++}
const dL=depthMat(TX.leaf),dP=depthMat(TX.pine);
V.forEach((g,i)=>{const bm=i<NO?mBark:mBarkP,lm=i<NO?mLeaf:mPine,dm=i<NO?dL:dP,c=lists[i].length;
mkSet(lists[i],[instM(g[0],bm,c,1),instM(g[1],lm,c,1,dm)],0,62,40);mkSet(lists[i],[instM(VL[i][0],bm,c,0),instM(VL[i][1],lm,c,0)],62,340,0)});
// understory: bushes and ferns
const bg=[bushGeo(11),bushGeo(12)],fg=[fernGeo(21),fernGeo(22)],bl=[[],[]],fl=[[],[]];sseed(31);
for(let t=0;t<4000;t++){const a=srnd()*6.283,r=9+srnd()*85,x=Math.cos(a)*r,z=Math.sin(a)*r;if(pathD(x,z)<2||Math.hypot(x-FX,z-FZ)<4||nearCirc(x,z,.6))continue;if(groundW(x,z,1)[0]<.6)continue;
const nearT=nearCirc(x,z,4.5);if(!nearT&&srnd()<.75)continue;const s=.6+srnd()*.8,y=H(x,z)-.05;e.set(0,srnd()*6.28,0);q.setFromEuler(e);mt.compose(w_p.set(x,y,z),q,w_s.set(s,s*(.8+srnd()*.4),s));
if(srnd()<.45){if(bl[0].length+bl[1].length<170)bl[t&1].push(item(mt,x,y+.5*s,z,1.2*s))}else if(fl[0].length+fl[1].length<420)fl[MOB?0:t&1].push(item(mt,x,y+.3,z,1))}
if(MOB)fl[0]=fl[0].filter((f,i)=>i%2==0);
bg.forEach((g,i)=>mkSet(bl[i],[instM(g,mLeaf,bl[i].length,!MOB,dL)],0,75,30));fg.forEach((g,i)=>{if(fl[i].length)mkSet(fl[i],[instM(g,mFern,fl[i].length,0)],0,42,0)});
// rocks
const rg=[rockGeo(1),rockGeo(2),rockGeo(3),rockGeo(4,1)],rl=[[],[],[],[]];sseed(51);
for(let t=0;t<3000;t++){const a=srnd()*6.283,r=6+srnd()*90,x=Math.cos(a)*r,z=Math.sin(a)*r,big=t<40,med=t<160;if(!big&&!med&&r>45)continue;if(Math.abs(x)<4&&Math.abs(z)<3.5)continue;
if(pathD(x,z)<(big?3:1.2)||Math.hypot(x-FX,z-FZ)<(big?4:1.6))continue;if(big&&(r<12||nearCirc(x,z,2.5)))continue;
const s=big?1+srnd()*1.6:med?.3+srnd()*.6:.06+srnd()*.16,y=H(x,z)-s*.18;e.set((srnd()-.5)*.3,srnd()*6.28,(srnd()-.5)*.3);q.setFromEuler(e);mt.compose(w_p.set(x,y,z),q,w_s.set(s,s,s));
rl[big||med?t%3:3].push(item(mt,x,y,z,s*1.3));if(big||s>.7)addCirc(x,z,s*.85);if(s>.26)RCK.push([x,y,z,s,e.y]);if(t>420)break}
rg.forEach((g,i)=>mkSet(rl[i],[instM(g,mRock,rl[i].length,i<3)],0,i<3?160:32,i<3?34:0));
// fallen logs and stumps
sseed(61);for(let k=0;k<14;k++){const a=srnd()*6.283,r=16+srnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r;if(pathD(x,z)<3||nearCirc(x,z,1.5))continue;const y=H(x,z);
if(k<6){const L=2.5+srnd()*2.5,rr=.2+srnd()*.12,g=new THREE.CylinderGeometry(rr,rr*1.1,L,12,1).toNonIndexed(),uv=g.attributes.uv;for(let i=0;i<72;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,u*2,v*L/1.4)}
xf(g,0,0,0,0,0,Math.PI/2);const lry=srnd()*6.28;xf(g,x,y+rr*.7,z,0,lry,0);addB(mBark,sliceG(g,0,72));addB(mEnd,sliceG(g,72,g.attributes.position.count-72));addCirc(x,z,.6);LGS.push([x,y+rr*.7,z,L,rr*1.05,lry])}
else{const rr=.28+srnd()*.15,h=.3+srnd()*.4,g=new THREE.CylinderGeometry(rr,rr*1.25,h,12,1).toNonIndexed(),uv=g.attributes.uv;for(let i=0;i<72;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*h/1.4);xf(g,x,y+h/2-.05,z,0,srnd()*6,0);STP.push([x,y-.05,z,rr*1.15,h]);
addB(mBark,sliceG(g,0,72));addB(mEnd,sliceG(g,72,36));addCirc(x,z,rr+.05)}}
flushB(S);
// distant forest silhouettes on the far slopes (one cheap draw)
const cg=mergeG([xf(new THREE.CylinderGeometry(.15,.25,2,5),0,1,0),xf(new THREE.ConeGeometry(2,5,7),0,3.5,0),xf(new THREE.ConeGeometry(1.4,4,7),0,6,0)]),cl2=[];sseed(71);
for(let t=0;t<6000&&cl2.length<900;t++){const a=srnd()*6.283,r=170+srnd()*240,x=Math.cos(a)*r,z=Math.sin(a)*r,y=H(x,z);if(y>75||nyAt(x,z)<.78)continue;const s=.9+srnd()*1.1;e.set(0,srnd()*6,0);q.setFromEuler(e);mt.compose(w_p.set(x,y-.5,z),q,w_s.set(s,s*(.8+srnd()*.5),s));cl2.push(mt.clone())}
const fm2=new THREE.InstancedMesh(cg,MS({color:lc(0x1a2618),roughness:1}),cl2.length);cl2.forEach((t,i)=>fm2.setMatrixAt(i,t));fm2.frustumCulled=false;S.add(fm2);
// flowers
const fgeo=new THREE.SphereGeometry(.035,5,4),fm=MS({roughness:.7}),fi=new THREE.InstancedMesh(fgeo,fm,420),fc=new COL(),fli=[];sseed(81);let nfl=0;
for(let t=0;t<3000&&nfl<420;t++){const a=srnd()*6.283,r=8+srnd()*60,x=Math.cos(a)*r,z=Math.sin(a)*r;if(groundW(x,z,1)[0]<.8)continue;const cx=x,cz=z;
for(let j=0;j<5&&nfl<420;j++){const fx2=cx+(srnd()-.5)*1.2,fz2=cz+(srnd()-.5)*1.2,y=H(fx2,fz2)+.28+srnd()*.15;mt.compose(w_p.set(fx2,y,fz2),q.identity(),w_s.set(1,.7,1));fli.push(item(mt,fx2,y,fz2,.1));
fi.setColorAt(nfl,fc.copy(lc([0xf2f0e6,0xe8c838,0xa878c8,0xd85050,0xf0e8a0][Math.floor(srnd()*5)])));nfl++}}
fi.frustumCulled=false;fi.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(fi);fi.count=0;mkSet(fli,[fi],0,38,0)}

// ================= log cabin
const HUT=new THREE.Group();HUT.position.y=hy;S.add(HUT);const LR=.155,LOGS=[],ENDS=[];
function addLog(axis,fixed,a,b,yc,r){r=r||LR*(1+(srnd()-.5)*.1);const len=b-a,g=new THREE.CylinderGeometry(r,r*(1+(srnd()-.5)*.05),len,14,1).toNonIndexed(),uv=g.attributes.uv,off=srnd()*5,ov=srnd();
for(let i=0;i<84;i++){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,v*len/2+off,u+ov)}
g.rotateY(srnd()*6.28);if(axis==='x')g.rotateZ(-Math.PI/2);else g.rotateX(Math.PI/2);g.translate(axis==='x'?(a+b)/2:fixed,yc+(srnd()-.5)*.01,axis==='x'?fixed:(a+b)/2);
LOGS.push(sliceG(g,0,84));ENDS.push(sliceG(g,84,g.attributes.position.count-84))}
function cutSeg(segs,a,b){const o=[];for(const [s,e] of segs){if(b<=s||a>=e){o.push([s,e]);continue}if(a>s)o.push([s,a]);if(b<e)o.push([b,e])}return o}
function logWall(axis,fixed,a,b,y0,rows,ops){for(let i=0;i<rows;i++){const yc=y0+i*.3;let segs=[[a,b]];for(const o of ops)if(yc+.15>o.y0+.02&&yc-.15<o.y1-.02)segs=cutSeg(segs,o.a-(o.in?-.045:.045),o.b+(o.in?-.045:.045));for(const [s,e] of segs)if(e-s>.06)addLog(axis,fixed,s,e,yc)}}
function rectSub(rs,o){const out=[];for(const r of rs){const [a,b,y0,y1]=r;if(o.b<=a||o.a>=b||o.y1<=y0||o.y0>=y1){out.push(r);continue}if(o.a>a)out.push([a,o.a,y0,y1]);if(o.b<b)out.push([o.b,b,y0,y1]);const xa=Math.max(a,o.a),xb=Math.min(b,o.b);if(o.y0>y0)out.push([xa,xb,y0,o.y0]);if(o.y1<y1)out.push([xa,xb,o.y1,y1])}return out}
function chink(axis,fixed,a,b,top,ops){let rs=[[a,b,0,top]];for(const o of ops)rs=rectSub(rs,o.in?{a:o.a+.045,b:o.b-.045,y0:o.y0,y1:o.y1}:{a:o.a-.045,b:o.b+.045,y0:o.y0>0?o.y0-.035:o.y0,y1:o.y1+.054});for(const [s,e,y0,y1] of rs){const X=axis==='x',g=boxG(X?e-s:.17,y1-y0,X?.17:e-s,1.2);g.translate(X?(s+e)/2:fixed,(y0+y1)/2,X?fixed:(s+e)/2);addB(mChink,g)}}
function winFrame(axis,fixed,o,sill){const t=.09,X=axis==='x',L=o.b-o.a,m=(o.a+o.b)/2,h=o.y1-o.y0,dp=.44;
const P=(w,hh,d,cx,cy,mat)=>{const g=boxG(X?w:d,hh,X?d:w,1.2);if(!X){const uv=g.attributes.uv;}g.translate(X?cx:fixed,cy,X?fixed:cx);addB(mat||mWoodD,g)};
P(t,h,dp,o.a-t/2,o.y0+h/2);P(t,h,dp,o.b+t/2,o.y0+h/2);P(L+2*t,t*1.2,dp,m,o.y1+t*.6);if(sill)P(L+2*t+.06,.07,dp+.14,m,o.y0-.035)}
function shutter(axis,out,c,y0,side){const X=axis==='x',ang=(X?-side:side)*.35*Math.sign(out),M=new THREE.Matrix4().compose(new V3(X?c:out,y0+.5,X?out:c),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ang,0)),new V3(1,1,1));
const g=boxG(X?.5:.045,1.0,X?.045:.5,1.2);g.translate(X?side*.25:0,0,X?0:side*.25);addB(mWoodD,g.applyMatrix4(M));
for(const yy of[-.34,.34]){const b=boxG(X?.46:.05,.06,X?.05:.46,1);b.translate(X?side*.25:out>0?.04:-.04,yy,X?(out>0?.04:-.04):side*.25);addB(mWoodD,b.applyMatrix4(M))}}
let DOOR,DBOLT,LANT,HL,FL,HEARTH;
// the door: a = swing angle (0 shut .. 1.75 wide open, outward), v = angular speed, lk = barrel bolt (0 drawn back .. 1 shot = locked)
const DR={a:0,v:0,lk:0,held:-1};
let OPF,OPB,OPR,OPL;
function buildHut(){sseed(9001);
OPF=[{a:-.62,b:.62,y0:0,y1:2.1},{a:-2.3,b:-1.3,y0:.6,y1:1.6}],OPB=[{a:-.5,b:.5,y0:.6,y1:1.6}],OPR=[{a:-.5,b:.5,y0:.6,y1:1.6}],OPL=[{a:-.15,b:1.35,y0:-1,y1:9,in:1}];
logWall('x',2.35,-3.15,3.15,.15,11,OPF);logWall('x',-2.35,-3.15,3.15,.15,11,OPB);logWall('z',2.85,-2.65,2.65,.3,10,OPR);logWall('z',-2.85,-2.65,2.65,.3,10,OPL);
const lm=new THREE.Mesh(mergeG(LOGS),mLog),em=new THREE.Mesh(mergeG(ENDS),mEnd);for(const m of[lm,em]){m.castShadow=m.receiveShadow=true;m.layers.enable(1);HUT.add(m)}LOGS.length=0;ENDS.length=0;
chink('x',2.35,-2.85,2.85,3.3,OPF);chink('x',-2.35,-2.85,2.85,3.3,OPB);chink('z',2.85,-2.35,2.35,3.15,OPR);chink('z',-2.85,-2.35,2.35,3.15,OPL);
winFrame('x',2.35,OPF[0],0);winFrame('x',2.35,OPF[1],1);winFrame('x',-2.35,OPB[0],1);winFrame('z',2.85,OPR[0],1);
shutter('x',2.6,-2.3,.6,-1);shutter('x',2.6,-1.3,.6,1);shutter('x',-2.6,-.5,.6,-1);shutter('x',-2.6,.5,.6,1);shutter('z',3.06,-.5,.6,-1);shutter('z',3.06,.5,.6,1);
// foundation, floor
for(const s of[-1,1]){const a=boxG(6.6,.36,.5,1.5);a.translate(0,-.12,s*2.35);addB(mStone,a);const b=boxG(.5,.36,4.9,1.5);b.translate(s*2.85,-.12,0);addB(mStone,b)}
const fl=boxG(5.55,.08,4.55,1.25);fl.translate(0,.04,0);addB(mWood,fl);
// roof: thatch slabs, ridge, gables, rafters
const RY=5.15,EZ=3.2,EY=2.92,sl=Math.hypot(EZ,RY-EY),al=Math.atan2(RY-EY,EZ),T=.34;
for(const s of[1,-1]){const g=boxG(7.3,T,sl+.25,1.6);g.rotateX(s*al);g.translate(0,(RY+EY)/2+Math.cos(al)*T/2+.03,s*EZ/2+s*Math.sin(al)*T/2);addB(mThatch,g)}
const rc=new THREE.CylinderGeometry(.26,.26,7.4,12,1).toNonIndexed();xf(rc,0,RY+.27,0,0,0,Math.PI/2);addB(mThatch,rc);
const gs=new THREE.Shape([new THREE.Vector2(-2.65,0),new THREE.Vector2(2.65,0),new THREE.Vector2(2.65,.15),new THREE.Vector2(0,RY-3.15-.05),new THREE.Vector2(-2.65,.15)]);
for(const s of[-1,1]){const g=new THREE.ExtrudeGeometry(gs,{depth:.1,bevelEnabled:false}),uv=g.attributes.uv,pp=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pp.getY(i)/1.2,pp.getX(i)/1.2);
g.rotateY(Math.PI/2);g.translate(s*2.85-.05,3.15,0);addB(mWoodD,g)}
for(const x of[-2.4,-1.2,0,1.2,2.4])for(const s of[1,-1]){const g=new THREE.CylinderGeometry(.07,.08,sl,8,1).toNonIndexed();g.rotateX(Math.PI/2+s*al);
g.translate(x,(RY+EY)/2+.03-.08*Math.cos(al),s*EZ/2-.08*s*Math.sin(al));addB(mLog,g)}
const rb=new THREE.CylinderGeometry(.11,.11,6.2,10,1).toNonIndexed();xf(rb,0,RY-.16,0,0,0,Math.PI/2);addB(mLog,rb);
for(const x of[-1.3,1.3]){const g=new THREE.CylinderGeometry(.09,.09,5,10,1).toNonIndexed();g.rotateX(Math.PI/2);g.translate(x,3.25,0);addB(mLog,g)}
// stone hearth + chimney
const SB=(x0,x1,y0,y1,z0,z1,m)=>{const g=boxG(x1-x0,y1-y0,z1-z0,1.4);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);addB(m||mStone,g)};
SB(-3.25,-2.75,-.1,3.45,-.15,1.35);SB(-2.75,-2.1,0,.85,-.15,.17);SB(-2.75,-2.1,0,.85,1.03,1.35);SB(-2.75,-2.1,.85,1.3,-.15,1.35);SB(-2.75,-2.3,1.3,3.45,-.05,1.25);
SB(-3.2,-2.4,3.45,6.7,.02,1.18);SB(-3.27,-2.33,6.7,6.84,-.05,1.25);SB(-2.12,-1.48,0,.105,-.28,1.48);SB(-2.745,-2.73,.02,.84,.17,1.03,mSoot);SB(-2.74,-2.1,.84,.86,.17,1.03,mSoot);
const mant=boxG(.28,.14,1.8,1);mant.translate(-2.2,1.36,.6);addB(mWoodD,mant);
// furniture
const B=(w,h,d,x,y,z,m,ry)=>{const g=boxG(w,h,d,1.1);if(ry)g.rotateY(ry);g.translate(x,y,z);addB(m||mWood,g)};
for(const [x,z] of[[-2.62,-2.12],[-1.74,-2.12],[-2.62,-.52],[-1.74,-.52]])B(.08,.45,.08,x,.225,z,mWoodD);
B(.06,.16,1.7,-2.64,.32,-1.32,mWoodD);B(.06,.16,1.7,-1.72,.32,-1.32,mWoodD);B(1,.55,.07,-2.18,.62,-2.16,mWoodD);B(1,.16,.06,-2.18,.32,-.5,mWoodD);
B(.9,.15,1.6,-2.18,.44,-1.32,mCloth(0xa08a5c));B(.96,.05,1.08,-2.18,.54,-.98,mCloth(0x5e2622));B(.5,.1,.3,-2.18,.56,-1.92,mCloth(0xd4c9b0));
B(1.25,.06,.82,1.5,.78,-1.3);for(const [x,z] of[[.94,-1.64],[2.06,-1.64],[.94,-.96],[2.06,-.96]])B(.07,.75,.07,x,.375,z,mWoodD);
for(const [x,z] of[[.72,-1.25],[1.55,-.55]]){const g=new THREE.CylinderGeometry(.2,.2,.05,14).toNonIndexed();g.translate(x,.46,z);addB(mWood,g);for(let k=0;k<3;k++){const a=k*2.09,l=new THREE.CylinderGeometry(.025,.03,.45,6).toNonIndexed();l.translate(x+Math.cos(a)*.13,.22,z+Math.sin(a)*.13);addB(mWoodD,l)}}
B(1.3,.04,.3,1.42,1.55,-2.08);B(.05,.18,.25,.86,1.45,-2.1,mWoodD);B(.05,.18,.25,1.98,1.45,-2.1,mWoodD);
const clay=MS({color:lc(0x8a5a3a),roughness:.8});for(let k=0;k<5;k++){const r=.06+srnd()*.04,h=.12+srnd()*.12,g=new THREE.CylinderGeometry(r*.75,r,h,12).toNonIndexed();g.translate(.9+k*.26,1.57+h/2,-2.08);addB(k%2?clay:mIron,g)}
B(.8,.42,.5,2.25,.21,1.62);B(.84,.1,.54,2.25,.47,1.62,mWoodD);for(const x of[2.0,2.5])B(.05,.5,.56,x,.26,1.62,mIron);
const bp=[];for(let i=0;i<=8;i++){const t=i/8;bp.push(new THREE.Vector2(.26+.06*Math.sin(Math.PI*t),t*.8))}const bar=new THREE.LatheGeometry(bp,16).toNonIndexed();bar.translate(2.32,0,-1.9);addB(mWoodD,bar);
for(const y of[.15,.65]){const g=new THREE.TorusGeometry(.29,.012,5,20).toNonIndexed();g.rotateX(Math.PI/2);g.translate(2.32,y,-1.9);addB(mIron,g)}
const rug=new THREE.CylinderGeometry(1.05,1.05,.015,28).toNonIndexed();rug.scale(1,1,.72);rug.translate(.2,.09,.35);addB(mCloth(0x6a3a2a),rug);
const bowl=new THREE.SphereGeometry(.09,12,6,0,6.283,Math.PI/2,Math.PI/2).toNonIndexed();bowl.translate(1.3,.9,-1.2);addB(clay,bowl);const mug=new THREE.CylinderGeometry(.045,.04,.11,12).toNonIndexed();mug.translate(1.75,.865,-1.4);addB(mIron,mug);
for(let k=0;k<7;k++){const g=new THREE.CylinderGeometry(.06,.06,.5,8).toNonIndexed();g.rotateX(Math.PI/2);g.translate(-2.3+(k%3)*.14,.06+Math.floor(k/3)*.11,1.85);addB(mBark,g)}
for(let k=0;k<3;k++){const g=new THREE.CylinderGeometry(.05,.05,.45,8).toNonIndexed();g.rotateZ(Math.PI/2);g.rotateY(k*.6-.6);g.translate(-2.42,.08+k*.03,.6);addB(mBark,g)}
// exterior: woodpile, chopping block, campfire seats
for(let r=0;r<4;r++)for(let k=0;k<5-r;k++)addLog('z',3.42+k*.21+r*.105,-1.95,-.55,.1+r*.18,.095);
flushB(HUT,true);
const lm2=new THREE.Mesh(mergeG(LOGS.splice(0)),mLog),em2=new THREE.Mesh(mergeG(ENDS.splice(0)),mEnd);for(const m of[lm2,em2]){m.castShadow=m.receiveShadow=true;HUT.add(m)}
// door: planks hung on the left, swinging OUT; an old mortise lock (brass knob, backplate, keyhole) on both faces, a barrel bolt inside
DOOR=new THREE.Group();DOOR.position.set(-.6,0,2.35);HUT.add(DOOR);
const dg=boxG(1.18,2.0,.06,1.2),duv=dg.attributes.uv;for(let i=0;i<duv.count;i++)duv.setXY(i,duv.getY(i),duv.getX(i));dg.translate(.59,1.07,0);
const dw=[dg],di=[],db=[];for(const [w,h,x,y,rz] of[[1.08,.12,.59,.42,0],[1.08,.12,.59,1.7,0],[1.42,.1,.59,1.06,-.95]])dw.push(xf(boxG(w,h,.04,1.2),x,y,.05,0,0,rz));
for(const y of[.42,1.7])di.push(xf(boxG(.42,.05,.015,1),.22,y,.075));
const kp=[[.016,0],[.016,.004],[.009,.009],[.009,.028],[.017,.034],[.025,.043],[.027,.052],[.024,.061],[.014,.068],[0,.07]].map(([r,y])=>new THREE.Vector2(r,y));
for(const s_ of[1,-1]){const kn=new THREE.LatheGeometry(kp,8).toNonIndexed();kn.rotateX(s_*Math.PI/2);kn.translate(1.03,.86,s_*.033);db.push(kn,xf(boxG(.052,.2,.006,1),1.03,.8,s_*.033));
 di.push(xf(boxG(.008,.022,.003,1),1.03,.753,s_*.0365),xf(new THREE.CylinderGeometry(.0068,.0068,.003,8).rotateX(Math.PI/2),1.03,.767,s_*.0365))}
di.push(xf(boxG(.15,.034,.006,1),1.08,.7,-.033),xf(boxG(.018,.03,.016,1),1.02,.7,-.04),xf(boxG(.018,.03,.016,1),1.13,.7,-.04));
const mBrassO=MS({map:TX.metal,roughnessMap:TX.metalR,color:lc(0xb08a4c),metalness:.45,roughness:.55});
for(const [l,m] of[[dw,mWood],[di,mIron],[db,mBrassO]]){const me=new THREE.Mesh(mergeG(l),m);me.castShadow=me.receiveShadow=true;me.layers.enable(1);DOOR.add(me)}
DBOLT=new THREE.Group();DBOLT.position.set(1.07,.7,-.045);DOOR.add(DBOLT);
DBOLT.add(new THREE.Mesh(mergeG([new THREE.CylinderGeometry(.0075,.0075,.11,6).rotateZ(Math.PI/2),xf(new THREE.CylinderGeometry(.0065,.0065,.03,6).rotateX(Math.PI/2),0,0,-.015)]),mIron));
// lantern
LANT=new THREE.Group();LANT.position.set(-1.3,2.55,.2);HUT.add(LANT);
const lg=[xf(new THREE.CylinderGeometry(.006,.006,.6,4),0,.42,0),xf(new THREE.ConeGeometry(.11,.09,4),0,.17,0,0,Math.PI/4,0),xf(boxG(.15,.03,.15,1),0,-.13,0)];
for(const [x,z] of[[-1,-1],[1,-1],[1,1],[-1,1]])lg.push(xf(new THREE.CylinderGeometry(.008,.008,.26,4),x*.065,0,z*.065));LANT.add(new THREE.Mesh(mergeG(lg),mIron));
const glow=new THREE.Mesh(boxG(.11,.2,.11,1),fx(new THREE.MeshBasicMaterial({color:new COL(2.2,1.3,.55)})));LANT.add(glow);
HL=new THREE.PointLight(0xff9a48,1.4,8.5,2);HL.position.set(-1.45,1.75,.35);HUT.add(HL);HEARTH=new V3(-2.43,hy+.1,.6);
// colliders
WL.push([-3.0,-.66,2.2,2.5],[.66,3.0,2.2,2.5],[-3.0,3.0,-2.5,-2.2],[-3.0,-2.7,-2.5,2.5],[2.7,3.0,-2.5,2.5],[-3.25,-2.08,-.15,1.35],
[-2.7,-1.65,-2.2,-.45],[.9,2.1,-1.72,-.88],[1.82,2.68,1.35,1.9],[2.04,2.62,-2.2,-1.62],[3.2,4.4,-1.98,-.5]);
EWL.push([-.66,.66,2.2,2.7])}

// ================= campfire
function buildCampfire(){sseed(333);const g=new THREE.Group();g.position.set(FX,fy,FZ);S.add(g);const rgeo=rockGeo(9);
{const sl=[];for(let i=0;i<11;i++){const a=i/11*6.283+srnd()*.2,s=.17+srnd()*.07,o=new THREE.Object3D();o.scale.set(s,s*.85,s);o.position.set(Math.cos(a)*.72,.05,Math.sin(a)*.72);o.rotation.y=srnd()*6;o.updateMatrix();sl.push(rgeo.clone().applyMatrix4(o.matrix));RCK.push([FX+Math.cos(a)*.72,fy+.03,FZ+Math.sin(a)*.72,s*.95,o.rotation.y])}
const m=new THREE.Mesh(mergeG(sl),mRock);m.castShadow=m.receiveShadow=true;g.add(m)}
for(let i=0;i<4;i++){const c=new THREE.CylinderGeometry(.065,.075,.95,9,1).toNonIndexed();c.rotateZ(Math.PI/2-.35);c.rotateY(i*1.57+.3);c.translate(0,.2,0);addB(mBark,sliceG(c,0,54));addB(mEnd,sliceG(c,54,c.attributes.position.count-54))}
const ash=new THREE.Mesh(new THREE.CircleGeometry(.62,20),MS({color:lc(0x141210),roughness:1}));ash.rotation.x=-Math.PI/2;ash.position.y=.03;ash.receiveShadow=true;g.add(ash);
flushB(g);
for(const [x,z,ry] of[[FX+2.3,FZ+.4,.2],[FX-.4,FZ+2.4,1.5]]){const L=1.7,c=new THREE.CylinderGeometry(.21,.23,L,14,1).toNonIndexed(),uv=c.attributes.uv;for(let i=0;i<84;i++)uv.setXY(i,uv.getX(i)*2,uv.getY(i)*L/1.4);
xf(c,0,0,0,0,0,Math.PI/2);xf(c,x,H(x,z)+.17,z,0,ry,0);LGS.push([x,H(x,z)+.17,z,L,.23,ry]);addB(mBark,sliceG(c,0,84));addB(mEnd,sliceG(c,84,c.attributes.position.count-84));addCirc(x+Math.cos(ry)*.5,z-Math.sin(ry)*.5,.3);addCirc(x-Math.cos(ry)*.5,z+Math.sin(ry)*.5,.3)}
flushB(S,true);
const cb=new THREE.CylinderGeometry(.32,.38,.55,14,1).toNonIndexed(),cuv=cb.attributes.uv;for(let i=0;i<84;i++)cuv.setXY(i,cuv.getX(i)*2,cuv.getY(i)*.4);xf(cb,4.6,H(4.6,1.4)+.22,1.4,0,.4,0);STP.push([4.6,H(4.6,1.4)-.06,1.4,.38,.56]);addB(mBark,sliceG(cb,0,84));addB(mEnd,sliceG(cb,84,cb.attributes.position.count-84));
const ah=new THREE.CylinderGeometry(.018,.02,.75,8).toNonIndexed();xf(ah,4.6,H(4.6,1.4)+.75,1.25,.75,.4,0);addB(mWoodD,ah);const ax=boxG(.04,.12,.18,1);xf(ax,4.6,H(4.6,1.4)+.52,1.47,.75,.4,0);addB(mIron,ax);
flushB(S,true);addCirc(4.6,1.4,.4);WL.push([FX-.8,FX+.8,FZ-.8,FZ+.8]);
FL=new THREE.PointLight(0xff8a30,2.2,24,2);FL.position.set(FX,fy+.9,FZ);FL.shadow.mapSize.set(512,512);FL.shadow.camera.near=.3;FL.shadow.camera.far=24;FL.shadow.bias=-.004;FL.shadow.camera.layers.set(1);FL.shadow.autoUpdate=false;FL.castShadow=HQ;S.add(FL)}

// ================= yard: window glass, the generator out back (powers the cabin light), the dumpster for bodies
const WIN=[],GEN={on:true,p:new V3(),hl:new V3(),q:0},DUMP={p:new V3(),hw:.95,hd:.58,h:1.05};let GENG,GENLAMP,GLOWB;
const mGlass=MS({color:lc(0x23302a),roughness:.12,metalness:.2,transparent:true,opacity:.42,depthWrite:false}),mLampOn=MS({color:lc(0x203a10),emissive:lc(0x7dff4a),emissiveIntensity:1.4}),mLampOff=MS({color:lc(0x1a0606),roughness:.6});
const mTank=MS({map:TX.metal,roughnessMap:TX.metalR,color:lc(0x6a2014),metalness:.45,roughness:1}),mEng=MS({map:TX.metal,roughnessMap:TX.metalR,color:lc(0x4a3e30),metalness:.6,roughness:1}),mDump=MS({map:TX.metal,roughnessMap:TX.metalR,color:lc(0x2e4a30),metalness:.5,roughness:1}),mBag=MS({color:lc(0x0c0c0d),roughness:.45}),mTrash=MS({color:lc(0x101310),roughness:.32,metalness:.15});
// sash windows (front, back, side): a fixed upper sash and a lower sash you lift by its bottom rail; a little barrel bolt on that rail locks it
function buildWindows(){for(const [axis,fixed,o] of[['x',2.35,OPF[1]],['x',-2.35,OPB[0]],['z',2.85,OPR[0]]]){const X=axis==='x',w=o.b-o.a,h=o.y1-o.y0,m=(o.a+o.b)/2,yc=o.y0+h/2,g=new THREE.Group();
 g.position.set(X?m:fixed,hy+yc,X?fixed:m);if(!X)g.rotation.y=Math.PI/2;S.add(g);const oz=X?Math.sign(fixed):1,zi=-oz*.022,zo=oz*.022;
 const sash=(y0,y1,z)=>{const hh=y1-y0,cy=(y0+y1)/2;return[xf(boxG(.045,hh,.04,1),-w/2+.0225,cy,z),xf(boxG(.045,hh,.04,1),w/2-.0225,cy,z),xf(boxG(w-.09,.05,.04,1),0,y0+.025,z),xf(boxG(w-.09,.04,.04,1),0,y1-.02,z),
  xf(boxG(.016,hh-.09,.026,1),0,cy+.0025,z),xf(boxG(w-.09,.016,.026,1),0,cy+.0025,z)]};
 const up=new THREE.Mesh(mergeG(sash(-.012,h/2,zo)),mWoodD),upg=new THREE.Mesh(boxG(w-.09,h/2-.08,.004,1),mGlass);upg.position.set(0,h/4+.008,zo);upg.renderOrder=2;
 const lo=new THREE.Group(),lm=new THREE.Mesh(mergeG(sash(-h/2,.012,zi)),mWoodD),lg=new THREE.Mesh(boxG(w-.09,h/2-.08,.004,1),mGlass);lg.position.set(0,-h/4+.003,zi);lg.renderOrder=2;
 const by=-h/2+.03,bz=zi-oz*.032,li=new THREE.Mesh(mergeG([xf(boxG(.05,.02,.024,1),-w/4,by,bz),xf(boxG(.05,.02,.024,1),w/4-.08,by,bz),xf(boxG(.1,.028,.006,1),w/2-.1,by,zi-oz*.023)]),mIron);
 const bo=new THREE.Group();bo.add(new THREE.Mesh(mergeG([new THREE.CylinderGeometry(.006,.006,.075,6).rotateZ(Math.PI/2),xf(new THREE.CylinderGeometry(.0055,.0055,.026,6).rotateX(Math.PI/2),0,0,-oz*.013)]),mIron));
 lo.add(lm,lg,li,bo);g.add(up,upg,lo);for(const mm of[up,lm])mm.receiveShadow=true;
 const W={g,up,lo,bo,axis,fixed,o,oz,w,h,c:new V3(X?m:fixed,hy+yc,X?fixed:m),n:new V3(X?0:Math.sign(fixed),0,X?Math.sign(fixed):0),lift:0,max:h/2-.06,lk:1,bx0:w/2-.1,bx1:w/2-.03,by,bz,slam:0,rcd:0};
 bo.position.set(W.bx1,by,bz);WIN.push(W)}}
function buildYard(){sseed(4242);
buildWindows();
// generator behind the cabin
const gx=1.75,gz=-4.05,gy=H(gx,gz);GENG=new THREE.Group();GENG.position.set(gx,gy,gz);S.add(GENG);GEN.p.set(gx,gy,gz);
const fr=[],en=[],tk=[];
for(const z of[-.27,.27])fr.push(xf(boxG(.95,.06,.06,1),0,.03,z));for(const x of[-.42,.42]){fr.push(xf(boxG(.05,.62,.05,1),x,.34,-.27),xf(boxG(.05,.62,.05,1),x,.34,.27),xf(boxG(.05,.05,.58,1),x,.64,0))}
en.push(xf(boxG(.42,.34,.38,1),-.06,.24,0),xf(new THREE.CylinderGeometry(.13,.13,.08,10),.2,.26,0,0,0,Math.PI/2),xf(new THREE.CylinderGeometry(.05,.05,.32,8),-.3,.46,.16,0,0,Math.PI/2),xf(new THREE.CylinderGeometry(.02,.02,.14,6),-.46,.52,.16));
tk.push(xf(boxG(.52,.18,.34,1),0,.53,0),xf(new THREE.CylinderGeometry(.035,.035,.05,8),.12,.645,.06));
for(const [l,m] of[[fr,mIron],[en,mEng],[tk,mTank]]){const me=new THREE.Mesh(mergeG(l),m);me.castShadow=me.receiveShadow=true;GENG.add(me)}
const hd=new THREE.Mesh(mergeG([boxG(.025,.11,.025,1),xf(new THREE.CylinderGeometry(.004,.004,.05,4),-.02,0,0,0,0,Math.PI/2)]),mWoodD);hd.position.set(.53,.3,0);GENG.add(hd);GEN.handle=hd;GEN.hl.set(gx+.53,gy+.3,gz);
const crd=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.3,4).rotateZ(Math.PI/2),mBag);crd.position.set(.39,.28,0);GENG.add(crd);GEN.cord=crd;
GENLAMP=new THREE.Mesh(new THREE.SphereGeometry(.025,6,4),mLampOn);GENLAMP.position.set(.12,.66,-.12);GENG.add(GENLAMP);
// power cable up the back wall
const cab=new THREE.CylinderGeometry(.012,.012,1,4).toNonIndexed(),a=new V3(gx-.35,gy+.3,gz),b=new V3(1.2,hy+2.4,-2.55),d=b.clone().sub(a);cab.translate(0,.5,0);
const cm=new THREE.Mesh(cab,mBag);cm.position.copy(a);cm.scale.y=d.length();cm.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());S.add(cm);
// dumpster further back, lid thrown open, bags piled beside it
const dx=-2.4,dz=-6.6,dy=H(dx,dz);DUMP.p.set(dx,dy,dz);const DG=new THREE.Group();DG.position.set(dx,dy,dz);DG.rotation.y=.12;S.add(DG);
const W=1.9,Hh=1.05,Dd=1.16,t=.05,bx=[xf(boxG(W,t,Dd,1.5),0,.12,0),xf(boxG(W,Hh,t,1.5),0,Hh/2,Dd/2),xf(boxG(W,Hh,t,1.5),0,Hh/2,-Dd/2),xf(boxG(t,Hh,Dd,1.5),W/2,Hh/2,0),xf(boxG(t,Hh,Dd,1.5),-W/2,Hh/2,0),
 xf(boxG(W+.08,.06,.08,1),0,Hh,Dd/2),xf(boxG(W+.08,.06,.08,1),0,Hh,-Dd/2)];for(const x of[-.75,.75])for(const z of[-.45,.45])bx.push(xf(new THREE.CylinderGeometry(.06,.06,.05,8),x,.06,z,Math.PI/2,0,0));
const lid=xf(boxG(W,.04,Dd*.98,1.5),0,0,Dd/2);lid.rotateX(-2.2);lid.translate(0,Hh+.02,-Dd/2);bx.push(lid);
const dm=new THREE.Mesh(mergeG(bx),mDump);dm.castShadow=dm.receiveShadow=true;DG.add(dm);
const bg=[];for(const [x,y,z,s_] of[[-.4,.62,0,.4],[.35,.58,.1,.36],[1.25,.2,.75,.28],[1.0,.16,1.05,.23],[1.5,.17,.4,.22]]){const g=new THREE.IcosahedronGeometry(s_,1),pa=g.attributes.position,ph=srnd()*10;
 for(let i=0;i<pa.count;i++){const vx=pa.getX(i),vy=pa.getY(i),vz=pa.getZ(i),k=1+.15*Math.sin(vx/s_*4.1+vy/s_*2.3+ph)*Math.cos(vz/s_*3.7-vy/s_*1.9+ph*1.7);pa.setXYZ(i,vx*k,vy*k*(vy<0?.62:.8),vz*k)}g.computeVertexNormals();bg.push(xf(g,x,y,z),xf(new THREE.ConeGeometry(s_*.18,s_*.42,5),x,y+s_*.82,z))}
const bm=new THREE.Mesh(mergeG(bg),mTrash);bm.castShadow=bm.receiveShadow=true;DG.add(bm);DUMP.ry=.12}
