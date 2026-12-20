'use strict';
// ================= retro horror pipeline: the world renders small, then is blown up with hard square pixels,
// graded, grained and colour-reduced with an ordered dither (PS1 / VHS look). UI panels render sharp on top.
const PXM=[{n:'Chunky',w:440},{n:'Medium',w:640},{n:'Fine',w:880}];let pxi=1;try{const v=+localStorage.hh_px;if(v>=0&&v<PXM.length)pxi=v|0}catch(e){}
const RTO={minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,format:THREE.RGBAFormat,depthBuffer:true,stencilBuffer:false,generateMipmaps:false};
const RT=new THREE.WebGLRenderTarget(16,16,RTO);RT.texture.encoding=THREE.sRGBEncoding;
const HASD=GL2;if(HASD){RT.depthTexture=new THREE.DepthTexture(16,16);RT.depthTexture.type=THREE.UnsignedIntType}
const BLM=new THREE.ShaderMaterial({uniforms:{tC:{value:RT.texture},tD:{value:HASD?RT.depthTexture:null},uRes:{value:new THREE.Vector2(16,16)},uT:{value:0},uEyes:{value:1},uIns:{value:0},uFl:{value:0},uSt:{value:0}},
defines:HASD?{HAS_DEPTH:1}:{},extensions:{fragDepth:HASD},depthTest:HASD,depthWrite:HASD,depthFunc:THREE.AlwaysDepth,toneMapped:false,
vertexShader:`varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`,
fragmentShader:`uniform sampler2D tC;
#ifdef HAS_DEPTH
uniform sampler2D tD;
#endif
uniform vec2 uRes;uniform float uT,uEyes,uIns,uFl,uSt;varying vec2 vU;
float bay2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}
float h21(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
void main(){vec2 px=floor(vU*uRes),uv=(px+.5)/uRes;float m2=uIns*uIns;
// madness: the picture swims and splits; a jumpscare tears it with static
vec2 wv=vec2(sin(uv.y*38.+uT*2.3)+.5*sin(uv.y*91.-uT*3.7),0.)*.0035*m2+vec2(0.,sin(uv.x*21.+uT*1.7)*.002*m2);
float tear=step(.985-.05*uSt,fract(sin(floor(px.y/6.)*12.9+floor(uT*20.))*437.5))*uSt*.03;
vec2 su=uv+wv+vec2(tear,0.);vec3 c=texture2D(tC,su).rgb;float ca=.0025*m2+.004*uSt;c.r=mix(c.r,texture2D(tC,su+vec2(ca,0.)).r,step(.001,ca));c.b=mix(c.b,texture2D(tC,su-vec2(ca,0.)).b,step(.001,ca));
float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,.74-.45*uIns)*mix(vec3(1.,.985,.93),vec3(.96,.9,1.),uIns);c=max(c-.01-.03*m2,0.)*1.03;
c+=(h21(px+floor(uT*12.)*17.31)-.5)*.022;
float sl=mod(px.y,2.);c*=1.-.05*sl;
vec2 e=vec2(fract(vU.x*uEyes),vU.y)-.5;c*=1.-(.9+2.2*m2)*dot(e,e);
c=mix(c,vec3(h21(px*.5+floor(uT*30.)*7.7)),clamp(uSt*.45,0.,.6));c=mix(c,vec3(1.,.97,.95),pow(clamp(uFl,0.,1.),6.)*.8);
float bd=fract(bay2(.5*px)*.25+bay2(px));c=floor(clamp(c,0.,1.)*31.+bd)/31.;
gl_FragColor=vec4(c,1.);
#ifdef HAS_DEPTH
gl_FragDepthEXT=texture2D(tD,uv).x;
#endif
}`});
const BLS=new THREE.Scene(),BLC=new THREE.OrthographicCamera(-1,1,1,-1,0,1),BLQ=new THREE.Mesh(new THREE.PlaneGeometry(2,2),BLM);BLQ.frustumCulled=false;BLS.add(BLQ);
const _vps=[new THREE.Vector4(),new THREE.Vector4()];let rtFail=false;
function setPx(i){pxi=(i+PXM.length)%PXM.length;try{localStorage.hh_px=pxi}catch(e){}}
function sizeRT(w,h){w=Math.max(16,Math.round(w));h=Math.max(16,Math.round(h));if(RT.width!==w||RT.height!==h)RT.setSize(w,h);BLM.uniforms.uRes.value.set(w,h)}
// draw the frame: world -> small target -> full screen hard-pixel blit (+ depth, so the UI is hidden behind things) -> sharp UI
function retroRender(){const U=BLM.uniforms;U.uT.value=tcur;U.uIns.value=INS/100;U.uFl.value=scareFx;U.uSt.value=staticFx;
if(rtFail){R.render(S,C);R.autoClear=false;R.render(SUI,C);R.autoClear=true;return}
try{
 if(R.xr.isPresenting){const cv=R.xr.getCamera(C),cams=cv.cameras,bl=R.xr.getSession().renderState.baseLayer,W=bl.framebufferWidth,H=bl.framebufferHeight;
  const eyeW=cams.length?cams[0].viewport.z:W/2,f=cl(PXM[pxi].w/eyeW,.15,1);sizeRT(W*f,H*f);BLM.uniforms.uEyes.value=Math.max(1,cams.length);
  for(let i=0;i<cams.length;i++){const v=cams[i].viewport;_vps[i].copy(v);v.set(Math.round(v.x*f),Math.round(v.y*f),Math.round(v.z*f),Math.round(v.w*f))}
  R.setRenderTarget(RT);R.render(S,C);
  for(let i=0;i<cams.length;i++)cams[i].viewport.copy(_vps[i]);
  R.setRenderTarget(null);const pr=R.getPixelRatio();R.setViewport(0,0,W/pr,H/pr);R.autoClear=false;if(!HASD)R.clearDepth();
  R.xr.enabled=false;R.render(BLS,BLC);R.xr.enabled=true;R.setViewport(0,0,innerWidth,innerHeight);
  R.render(SUI,C);R.autoClear=true}
 else{const w=R.domElement.width,h=R.domElement.height,f=cl(300/h,.1,1);sizeRT(w*f,h*f);BLM.uniforms.uEyes.value=1;
  R.setRenderTarget(RT);R.render(S,C);R.setRenderTarget(null);R.autoClear=false;if(!HASD)R.clearDepth();R.render(BLS,BLC);R.render(SUI,C);R.autoClear=true}
}catch(err){console.warn('retro pipeline off:',err);rtFail=true;R.xr.enabled=true;R.autoClear=true;R.setRenderTarget(null)}}
