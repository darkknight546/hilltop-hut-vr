'use strict';
// ================= core helpers
const $=id=>document.getElementById(id),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=Math.random,lerp=(a,b,t)=>a+(b-a)*t;
const sst=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const setT=(el,t)=>{if(el.textContent!==t)el.textContent=t};
const touch='ontouchstart' in window||navigator.maxTouchPoints>0;
// phones/tablets get a dedicated performance profile (fewer draw calls, cheaper shaders, no post-processing by default)
const MOB=true;// VR headsets are mobile GPUs: always use the lean profile
const V3=THREE.Vector3,COL=THREE.Color;
const lc=h=>new COL(h).convertSRGBToLinear();
let SEED=1;const sseed=s=>{SEED=(Math.abs(s|0)%2147483646)+1},srnd=()=>{SEED=SEED*16807%2147483647;return (SEED-1)/2147483646};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

// ================= renderer
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const GL2=R.capabilities.isWebGL2;
let HQ=false;
const MAXPR=Math.min(window.devicePixelRatio||1,1.25);
let resS=.8;
R.setPixelRatio(MAXPR*resS);R.setSize(innerWidth,innerHeight);R.xr.enabled=true;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;
// phones: 4-tap bilinear shadow filtering instead of 17 taps (smooth edges at a quarter of the cost)
if(MOB){const ch=THREE.ShaderChunk.shadowmap_pars_fragment,ka='float dx0 = - texelSize.x * shadowRadius;',kb='* ( 1.0 / 17.0 );',a=ch.indexOf(ka),b=ch.indexOf(kb,a);
if(a>0&&b>a)THREE.ShaderChunk.shadowmap_pars_fragment=ch.slice(0,a)+'vec2 tq=shadowCoord.xy*shadowMapSize-.5,fq=fract(tq),bq=(floor(tq)+.5)*texelSize;shadow=mix(mix(texture2DCompare(shadowMap,bq,shadowCoord.z),texture2DCompare(shadowMap,bq+vec2(texelSize.x,0.),shadowCoord.z),fq.x),mix(texture2DCompare(shadowMap,bq+vec2(0.,texelSize.y),shadowCoord.z),texture2DCompare(shadowMap,bq+texelSize,shadowCoord.z),fq.x),fq.y);'+ch.slice(b+kb.length)}
document.body.prepend(R.domElement);
// the player rig: tracking space (real room) lives inside RIG; moving RIG moves you through the world
const SUI=new THREE.Scene();// sharp UI drawn over the pixelated world
const cv=R.domElement,S=new THREE.Scene(),C=new THREE.PerspectiveCamera(80,innerWidth/innerHeight,.04,900),RIG=new THREE.Group();S.add(RIG);RIG.add(C);
S.fog=new THREE.FogExp2(0,.0001);

// ================= textures
const LM=new THREE.LoadingManager(),TL=new THREE.TextureLoader(LM),ANI=Math.min(MOB?4:8,R.capabilities.getMaxAnisotropy());
let texDone=0,texTot=1,texReady=false;LM.onProgress=(u,l,t)=>{texDone=l;texTot=t};LM.onLoad=()=>{texReady=true};
const KEEPTX=['fx.png','moon.jpg','noise.jpg','hskin.jpg'];
function tx(n,srgb,clamp){const keep=KEEPTX.includes(n),t=TL.load('t/'+n,keep?undefined:tt=>{const im=tt.image,sz=n.includes('_n')||n.includes('_r')?64:128,w=Math.min(sz,im.width),h=Math.min(sz,im.height);
const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,0,0,w,h);tt.image=c;tt.needsUpdate=true});
t.wrapS=t.wrapT=clamp?THREE.ClampToEdgeWrapping:THREE.RepeatWrapping;t.anisotropy=keep?ANI:1;if(!keep)t.magFilter=THREE.NearestFilter;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
const TX={grass:tx('grass_c.jpg',1),grassN:tx('grass_n.jpg'),dirt:tx('dirt_c.jpg',1),dirtN:tx('dirt_n.jpg'),rock:tx('rock_c.jpg',1),rockN:tx('rock_n.jpg'),
bark:tx('bark_c.jpg',1),barkN:tx('bark_n.jpg'),log:tx('log_c.jpg',1),logN:tx('log_n.jpg'),logEnd:tx('logend_c.jpg',1,1),wood:tx('wood_c.jpg',1),woodN:tx('wood_n.jpg'),
thatch:tx('thatch_c.jpg',1),thatchN:tx('thatch_n.jpg'),stone:tx('stone_c.jpg',1),stoneN:tx('stone_n.jpg'),skin:tx('skin_c.jpg',1),
cloth:tx('cloth_c.jpg',1),clothN:tx('cloth_n.jpg'),metal:tx('metal_c.jpg',1),metalR:tx('metal_r.jpg'),robe:tx('robe.png',1),leaf:tx('leaf.png',1,1),pine:tx('pine.png',1,1),
grassB:tx('grassb.png',1,1),fern:tx('fern.png',1,1),fx:tx('fx.png',1,1),moon:tx('moon.jpg',1,1),noise:tx('noise.jpg'),hskin:tx('hskin.jpg')};

// ================= shared atmosphere uniforms + GLSL
const AT={uSun:{value:new V3(0,1,0)},uMoon:{value:new V3(0,-1,0)},uZen:{value:new COL()},uHor:{value:new COL()},uSunC:{value:new COL()},uMoonC:{value:new COL()},
uFogD:{value:.004},uFogK:{value:.07},uFogY:{value:0},uTime:{value:0},uNight:{value:0},uIn:{value:.13},uHutC:{value:new V3(0,0,0)},uHutE:{value:new V3(2.72,2.75,2.22)},uWind:{value:0}};
const GL_AT=`
uniform vec3 uSun,uMoon,uZen,uHor,uSunC,uMoonC,uHutC,uHutE;uniform float uFogD,uFogK,uFogY,uTime,uNight,uIn,uWind;
vec3 skyBase(vec3 d){float h=clamp(d.y,0.,1.);vec2 dh=normalize(d.xz+1e-5),sh2=normalize(uSun.xz+1e-5);float fs=max(dot(dh,sh2),0.);
float gl=(1.-smoothstep(.02,.42,uSun.y))*smoothstep(-.24,-.02,uSun.y);
vec3 hor=uHor*mix(vec3(1.),mix(vec3(.6,.68,1.08),vec3(1.28,.9,.62),fs*fs),gl);vec3 c=mix(hor,uZen,pow(h,.5));
float s=max(dot(d,uSun),0.);c+=uSunC*(.04*pow(s,3.)+.2*pow(s,20.)+.7*pow(s,300.))*(1.-.6*h);
float m=max(dot(d,uMoon),0.);c+=uMoonC*.05*pow(m,10.);return c;}
`;
const GL_FOG=`#ifdef USE_FOG
{float fd=length(vFW);vec3 fdir=vFW/max(fd,.001);float k=uFogK,dy=vFW.y;float f0=exp(-k*(cameraPosition.y-uFogY));
float ig=abs(k*dy)>.001?f0*(1.-exp(-k*dy))/(k*dy):f0;float fa=clamp(1.-exp(-uFogD*fd*max(ig,0.)),0.,1.);
vec3 fc=skyBase(normalize(vec3(fdir.x,max(fdir.y,0.)*.5+.002,fdir.z)));
#ifdef TONE_MAPPING
fc=toneMapping(fc);
#endif
fc=linearToOutputTexel(vec4(fc,1.)).rgb;
#ifdef ADDFOG
gl_FragColor.rgb*=1.-fa;
#else
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,fa);
#endif
}
#endif`;
const GL_SHEL=`{vec3 wpS=cameraPosition+vFW;vec3 qS=abs(wpS-uHutC)-uHutE;float inS=1.-smoothstep(-.06,.1,max(max(qS.x,qS.y),qS.z));float kS=mix(1.,uIn,inS);
#if defined( RE_IndirectDiffuse )
irradiance*=kS;iblIrradiance*=kS;
#endif
#if defined( RE_IndirectSpecular )
radiance*=kS;
#endif
}
#include <lights_fragment_end>`;
// patch any built-in material: sky-matched height fog, hut shelter for ambient light, optional custom code
function fx(m,o){o=o||{};
m.onBeforeCompile=s=>{for(const k in AT)s.uniforms[k]=AT[k];if(o.uni)for(const k in o.uni)s.uniforms[k]=o.uni[k];
s.vertexShader=s.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\nvarying vec3 vFW;\n'+GL_AT+(o.vh||'')).replace('#include <fog_vertex>','#include <fog_vertex>\nvFW=vec3(dot(viewMatrix[0].xyz,mvPosition.xyz),dot(viewMatrix[1].xyz,mvPosition.xyz),dot(viewMatrix[2].xyz,mvPosition.xyz));');
s.fragmentShader=s.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\nvarying vec3 vFW;\n'+GL_AT+(o.fh||'')).replace('#include <fog_fragment>',(o.add?'#define ADDFOG\n':'')+GL_FOG).replace('#include <lights_fragment_end>',GL_SHEL);
if(o.flip)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);');
if(o.vs)o.vs(s);if(o.fs)o.fs(s)};
m.customProgramCacheKey=()=>'fx'+(o.key||'')+(o.add?'a':'');return m}
const MS=(p,o)=>fx(new THREE.MeshStandardMaterial(Object.assign({roughness:.9,metalness:0},p)),o);
// wind sway for foliage (world-space gusts, instancing aware)
const GL_WIND=`vec3 transformed=vec3(position);
#ifdef USE_INSTANCING
vec3 iP=instanceMatrix[3].xyz;vec3 c0=instanceMatrix[0].xyz,c2=instanceMatrix[2].xyz;float iS=max(dot(c0,c0),1e-4);
#else
vec3 iP=vec3(0.);vec3 c0=vec3(1.,0.,0.),c2=vec3(0.,0.,1.);float iS=1.;
#endif
float gst=sin(uTime*.9+iP.x*.05+iP.z*.04)*.5+.5;
vec3 W=vec3(sin(uTime*1.9+iP.x*.31+iP.z*.17+position.y*1.3),0.,cos(uTime*1.6+iP.z*.29+position.x))*(.35+gst)*(1.+uWind*1.5);
transformed+=vec3(dot(c0,W),0.,dot(c2,W))/iS*WK*WF;`;
const windVS=(k,f)=>s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#define WK '+k+'\n#define WF '+(f||'1.')+'\n'+GL_WIND)};
const transl=s=>{s.fragmentShader=s.fragmentShader.replace(/#include <lights_fragment_end>(?![\s\S]*#include <lights_fragment_end>)/,'#include <lights_fragment_end>\n{float bl=pow(max(dot(normalize(vFW),uSun),0.),4.);reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*bl*.3;}')};

// ================= sky dome
const SKYU=Object.assign({uNoise:{value:TX.noise},uMoonT:{value:TX.moon},uCloud:{value:.38},uRain:{value:0},uFlash:{value:0}},AT);
const skyMat=new THREE.ShaderMaterial({uniforms:SKYU,side:THREE.BackSide,depthWrite:false,fog:false,
vertexShader:'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
fragmentShader:GL_AT+`varying vec3 vD;uniform sampler2D uNoise,uMoonT;uniform float uCloud,uRain,uFlash;
float hs3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=skyBase(d);float sd=dot(d,uSun);
c+=uSunC*smoothstep(.99988,.99995,sd)*28.*smoothstep(-.01,.02,h);
float nk=uNight*smoothstep(-.03,.14,h);
if(nk>.001){vec3 p=d*280.;vec3 ip=floor(p);float r=hs3(ip);
 if(r>.982){vec3 sp=ip+.5+.32*(vec3(hs3(ip+1.7),hs3(ip+3.1),hs3(ip+5.3))-.5);float dd=length(p-sp);float b=(r-.982)/.018;float tw=.6+.4*sin(uTime*(1.5+r*7.)+r*90.);
 c+=mix(vec3(.7,.8,1.),vec3(1.,.88,.7),hs3(ip+9.))*smoothstep(.42,.0,dd)*(.12+b*b*2.)*tw*nk;}
 vec3 mw=normalize(vec3(.35,.5,.79));float bd=exp(-pow(dot(d,mw)/.22,2.));vec2 mu=vec2(atan(d.z,d.x),asin(clamp(h,-1.,1.)));
 float mn=texture2D(uNoise,mu*vec2(.35,.7)).g*.6+texture2D(uNoise,mu*vec2(1.1,2.)).b*.4;c+=vec3(.5,.55,.72)*bd*smoothstep(.3,.85,mn)*.03*nk;}
float md=dot(d,uMoon);
if(md>.995){vec3 up=abs(uMoon.y)>.97?vec3(1.,0.,0.):vec3(0.,1.,0.);vec3 mr=normalize(cross(up,uMoon));vec3 mu2=cross(uMoon,mr);vec2 q=vec2(dot(d,mr),dot(d,mu2))/.021;float l=length(q);
 if(l<1.){vec3 mt=texture2D(uMoonT,q*.5+.5).rgb;c=mix(c,mt*vec3(1.,.97,.9)*(.35+.65*sqrt(1.-l*l))*1.5*smoothstep(-.03,.05,h),smoothstep(1.,.95,l)*smoothstep(-.04,.01,h));}}
if(h>0.){vec2 cu=d.xz/(h+.12)*.16+vec2(uTime*.0035,uTime*.0012);
 float n=texture2D(uNoise,cu).r*.5+texture2D(uNoise,cu*2.03+.31).g*.28+texture2D(uNoise,cu*4.1+.7).b*.14+`+(MOB?'.04':'texture2D(uNoise,cu*8.3+.13).g*.08')+`;
 float cov=mix(uCloud,.97,uRain);float cd=smoothstep(1.-cov,1.-cov+.25,n)*smoothstep(0.,.13,h);float th=smoothstep(.45,.95,n);
 vec3 amb=mix(uHor,uZen,.55);vec3 lit=uSunC*(.3+1.1*pow(max(sd,0.),5.))*(1.-.6*th)+uMoonC*.7*(1.-th*.5);
 vec3 cc=amb*(1.1-.5*th)+lit;cc=mix(cc,amb*.55,uRain*.75);c=mix(c,cc,cd*.96);}
c+=vec3(.55,.6,.8)*uFlash*.35*smoothstep(-.1,.3,h);
if(h<0.)c=mix(c,uHor*.3,smoothstep(0.,.1,-h));
c*=1.-.85*uNight;
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,40,20),skyMat);sky.frustumCulled=false;sky.renderOrder=-10;S.add(sky);

// ================= lights
const hemi=new THREE.HemisphereLight(0xbfd8ff,0x3a4a2a,.3);S.add(hemi);
const key=new THREE.DirectionalLight(0xffffff,1);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:260});key.shadow.bias=-.0005;key.shadow.normalBias=.04;
key.shadow.mapSize.set(HQ?2048:1024,HQ?2048:1024);key.shadow.autoUpdate=!(MOB&&!HQ);S.add(key,key.target);

// ================= image based light from the sky
const pmrem=new THREE.PMREMGenerator(R),envScene=new THREE.Scene();envScene.add(new THREE.Mesh(new THREE.SphereGeometry(100,32,16),skyMat));
// one-time sky reflection map, used only by metal surfaces (no per-pixel sky lighting on the world = much cheaper)
function makeEnv(){atmos(Math.PI*.3,0,0,0,0,0);const t=pmrem.fromScene(envScene,0,.1,1000).texture;pmrem.dispose();return t}

// ================= time-of-day colours (linear HDR) keyed by sun elevation
const SKYK=[
[-1,[.0022,.0035,.009],[.005,.008,.016],[0,0,0],0],
[-.28,[.0022,.0035,.009],[.005,.008,.016],[0,0,0],0],
[-.14,[.006,.011,.028],[.02,.024,.042],[0,0,0],0],
[-.05,[.02,.036,.085],[.19,.1,.085],[0,0,0],0],
[0,[.045,.088,.19],[.62,.3,.15],[1,.38,.12],.25],
[.08,[.08,.165,.37],[.8,.52,.33],[1,.62,.36],1.1],
[.22,[.105,.24,.54],[.6,.64,.7],[1,.86,.68],2.1],
[.45,[.095,.23,.56],[.5,.62,.78],[1,.95,.88],2.7],
[1,[.085,.21,.54],[.48,.6,.78],[1,.97,.92],2.9]];
const _ka=new COL(),_kb=new COL();
function skyAt(e,out){let i=0;while(i<SKYK.length-2&&e>SKYK[i+1][0])i++;const A=SKYK[i],B=SKYK[i+1],t=cl((e-A[0])/(B[0]-A[0]),0,1);
for(let j=1;j<4;j++)out[j-1].setRGB(lerp(A[j][0],B[j][0],t),lerp(A[j][1],B[j][1],t),lerp(A[j][2],B[j][2],t));return lerp(A[4],B[4],t)}
const _zc=new COL(),_hc=new COL(),_sc=new COL(),_tmp=new V3(),_grey=new COL(.33,.35,.38),_rx=new V3(),_ux=new V3(),_ctr=new V3(),_ax=new V3(1,0,0),_ay=new V3(0,1,0);
let sunE=0,moonE=0,ATM={li:0,ml:0};
// th: 0..2PI over a full day+night, rain 0..1, flash 0..1, insF 0..1 (inside hut)
function atmos(th,rain,flash,insF,px,pz){
const sd=AT.uSun.value.set(Math.cos(th),Math.sin(th)*.86,.38).normalize();sunE=sd.y;
const md=AT.uMoon.value.set(-Math.cos(th)*.95,-Math.sin(th)*.8,-.22).normalize();moonE=md.y;
let li=skyAt(sunE,[_zc,_hc,_sc]);
const gm=Math.max(rain,.5),ov=gm*.8;// overcast: grey out the sky, dim the sun
const dayL=sst(-.2,.25,sunE);_grey.setRGB(.30,.32,.35).multiplyScalar(.03+.97*dayL);
_zc.lerp(_grey,ov);_hc.lerp(_grey,ov);
AT.uZen.value.copy(_zc);AT.uHor.value.copy(_hc);
const sunVis=sst(-.04,.03,sunE);AT.uSunC.value.copy(_sc).multiplyScalar((.65+li*.3)*sunVis*(1-.85*gm));
const moonVis=sst(-.03,.12,moonE)*(1-sst(-.1,.12,sunE));AT.uMoonC.value.setRGB(.55,.62,.82).multiplyScalar(.32*moonVis*(1-.8*rain));
AT.uNight.value=1-sst(-.16,-.02,sunE);
SKYU.uRain.value=gm*.85;SKYU.uFlash.value=flash;
// fog: denser at night and in rain, pooled low in the valleys
AT.uFogD.value=lerp(.06,.026,dayL)*(1+1.2*rain);AT.uFogK.value=.02;AT.uFogY.value=0;
// key light: sun by day, moon at night
const sunI=li*sunVis*(1-.7*gm),moonI=.24*moonVis*(1-.65*rain);
const useSun=sunI>=moonI,ld=useSun?sd:md;
key.color.copy(useSun?_sc:_kb.setRGB(.58,.68,1));key.intensity=(useSun?sunI:moonI)+flash*1.5;
// texel-snapped shadow camera following the player
const step=68/key.shadow.mapSize.x;
_tmp.set(px,hy,pz);const rx=_rx,ux=_ux;rx.crossVectors(ld,Math.abs(ld.y)>.99?_ax:_ay).normalize();ux.crossVectors(rx,ld);
const a=Math.round(_tmp.dot(rx)/step)*step,b=Math.round(_tmp.dot(ux)/step)*step,c=_tmp.dot(ld);
const ctr=_ctr.set(0,0,0).addScaledVector(rx,a).addScaledVector(ux,b).addScaledVector(ld,c);
key.target.position.copy(ctr);key.position.copy(ctr).addScaledVector(ld,120);
// ambient
hemi.color.copy(_zc).lerp(_hc,.4).multiplyScalar(1.6).addScalar(.004);hemi.groundColor.setRGB(.05,.06,.035).multiplyScalar(.2+.8*dayL);
hemi.intensity=(.95+.35*(1-dayL))*(1-.75*insF)+flash*1.2;
ATM.li=li;ATM.day=dayL;return dayL}
