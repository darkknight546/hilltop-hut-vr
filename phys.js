'use strict';
// ================= collision world as a signed distance field: terrain + analytic shapes in a 4 m grid
// (used by Gorilla-Tag style hand locomotion, head collision and standing support)
const PH={grid:new Map(),n:0};
const _pk=(gx,gz)=>gx*4096+gz;
function phAdd(f,x0,z0,x1,z1){PH.n++;for(let gx=Math.floor((x0-.6)/4);gx<=Math.floor((x1+.6)/4);gx++)for(let gz=Math.floor((z0-.6)/4);gz<=Math.floor((z1+.6)/4);gz++){const k=_pk(gx,gz);let a=PH.grid.get(k);if(!a)PH.grid.set(k,a=[]);a.push(f)}}
// shapes
function sdBox(px,py,pz,hx,hy_,hz){const qx=Math.abs(px)-hx,qy=Math.abs(py)-hy_,qz=Math.abs(pz)-hz;const ox=Math.max(qx,0),oy=Math.max(qy,0),oz=Math.max(qz,0);return Math.sqrt(ox*ox+oy*oy+oz*oz)+Math.min(Math.max(qx,qy,qz),0)}
function addBox(cx,cy,cz,hx,hy_,hz,ry){ry=ry||0;const c=Math.cos(ry),s=Math.sin(ry);
phAdd((x,y,z)=>{const dx=x-cx,dz=z-cz;return sdBox(c*dx-s*dz,y-cy,s*dx+c*dz,hx,hy_,hz)},cx-hx-hz,cz-hx-hz,cx+hx+hz,cz+hx+hz)}
// box from min/max corners (axis aligned)
const addAB=(x0,y0,z0,x1,y1,z1)=>addBox((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,(x1-x0)/2,(y1-y0)/2,(z1-z0)/2,0);
function addCyl(x,y0,z,r,h){phAdd((px,py,pz)=>{const d=Math.hypot(px-x,pz-z)-r,e=Math.abs(py-(y0+h/2))-h/2;return Math.min(Math.max(d,e),0)+Math.hypot(Math.max(d,0),Math.max(e,0))},x-r,z-r,x+r,z+r)}
function addCap(ax,ay,az,bx,by,bz,r){const ux=bx-ax,uy=by-ay,uz=bz-az,l2=ux*ux+uy*uy+uz*uz||1;
phAdd((x,y,z)=>{const px=x-ax,py=y-ay,pz=z-az;const t=Math.max(0,Math.min(1,(px*ux+py*uy+pz*uz)/l2));const qx=px-ux*t,qy=py-uy*t,qz=pz-uz*t;return Math.sqrt(qx*qx+qy*qy+qz*qz)-r},Math.min(ax,bx)-r,Math.min(az,bz)-r,Math.max(ax,bx)+r,Math.max(az,bz)+r)}
function addEll(cx,cy,cz,rx,ry_,rz,rot){const c=Math.cos(rot),s=Math.sin(rot),m=Math.max(rx,rz);
phAdd((x,y,z)=>{const dx=x-cx,dz=z-cz,lx=(c*dx-s*dz),ly=y-cy,lz=(s*dx+c*dz);const k0=Math.sqrt((lx/rx)**2+(ly/ry_)**2+(lz/rz)**2),k1=Math.sqrt((lx/rx/rx)**2+(ly/ry_/ry_)**2+(lz/rz/rz)**2);return k0*(k0-1)/Math.max(k1,1e-6)},cx-m,cz-m,cx+m,cz+m)}
// tilted roof slab: box rotated about x by a
function addSlabX(cx,cy,cz,hx,hy_,hz,a){const c=Math.cos(a),s=Math.sin(a);phAdd((x,y,z)=>{const dy=y-cy,dz=z-cz;return sdBox(x-cx,c*dy+s*dz,-s*dy+c*dz,hx,hy_,hz)},cx-hx,cz-hz-1,cx+hx,cz+hz+1)}
// wall with rectangular openings: axis 'x' runs along x at z=fixed, 'z' along z at x=fixed; openings [{a,b,y0,y1}] in hut-local coords
function addWall(axis,fixed,a,b,y0,y1,ops,th,base){let rs=[[a,b,y0,y1]];for(const o of ops){const out=[];for(const r of rs){const [ra,rb,ry0,ry1]=r;if(o.b<=ra||o.a>=rb||o.y1<=ry0||o.y0>=ry1){out.push(r);continue}
if(o.a>ra)out.push([ra,o.a,ry0,ry1]);if(o.b<rb)out.push([o.b,rb,ry0,ry1]);const xa=Math.max(ra,o.a),xb=Math.min(rb,o.b);if(o.y0>ry0)out.push([xa,xb,ry0,o.y0]);if(o.y1<ry1)out.push([xa,xb,o.y1,ry1])}rs=out}
for(const [ra,rb,ry0,ry1] of rs){if(rb-ra<.02||ry1-ry0<.02)continue;if(axis==='x')addAB(ra,base+ry0,fixed-th,rb,base+ry1,fixed+th);else addAB(fixed-th,base+ry0,ra,fixed+th,base+ry1,rb)}}
function buildPhys(){
const b=hy;// hut floor level
// log walls with the real door / window openings (hands, blades and your head fit through the windows)
const OPF=[{a:-.66,b:.66,y0:-1,y1:2.1},{a:-2.3,b:-1.3,y0:.6,y1:1.6}],OPB=[{a:-.5,b:.5,y0:.6,y1:1.6}],OPR=[{a:-.5,b:.5,y0:.6,y1:1.6}];
addWall('x',2.35,-3.15,3.15,-.05,3.3,OPF,.17,b);addWall('x',-2.35,-3.15,3.15,-.05,3.3,OPB,.17,b);addWall('z',2.85,-2.65,2.65,-.05,3.15,OPR,.17,b);addWall('z',-2.85,-2.65,2.65,-.05,3.15,[],.17,b);
addAB(-3.05,b-.32,-2.6,3.05,b+.08,2.6);// floor + foundation
// roof slabs, ridge, gables, chimney
const RY=5.15,EZ=3.2,EY=2.92,al=Math.atan2(RY-EY,EZ),sl=Math.hypot(EZ,RY-EY);
for(const sg of[1,-1])addSlabX(0,b+(RY+EY)/2+.2,sg*EZ/2+sg*.1,3.68,.19,sl/2+.14,sg*al);
addCap(-3.7,b+RY+.27,0,3.7,b+RY+.27,0,.26);
for(const sg of[-1,1])phAdd((x,y,z)=>{const d=sdBox(x-sg*2.85,y-(b+4.15),z,.08,1.05,2.65);const p1=(y-(b+EY))*Math.cos(al)-(Math.abs(z)-EZ)*-Math.sin(al);return Math.max(d,(Math.abs(z)*(RY-EY)/EZ+(y-b-RY)))},sg*2.85-.1,-2.7,sg*2.85+.1,2.7);
addAB(-3.27,b-.1,-.15,-2.33,b+3.45,1.35);addAB(-3.2,b+3.45,.02,-2.4,b+6.84,1.18);
// hearth, furniture
addAB(-2.75,b,-.15,-2.1,b+.85,.17);addAB(-2.75,b,1.03,-2.1,b+.85,1.35);addAB(-2.75,b+.85,-.15,-2.1,b+1.3,1.35);addAB(-2.75,b+1.3,-.05,-2.3,b+3.45,1.25);
addAB(-2.68,b,-2.22,-1.68,b+.52,-.44);addAB(-2.68,b,-2.2,-1.68,b+.9,-2.12);// bed + headboard
addAB(.87,b+.75,-1.73,2.13,b+.81,-.87);for(const [x,z] of[[.94,-1.64],[2.06,-1.64],[.94,-.96],[2.06,-.96]])addCyl(x,b,z,.045,.76);// table
for(const [x,z] of[[.72,-1.25],[1.55,-.55]])addCyl(x,b,z,.2,.48);// stools
addAB(1.83,b,1.35,2.67,b+.52,1.89);addCyl(2.32,b,-1.9,.31,.8);addAB(.77,b+1.53,-2.23,2.07,b+1.57,-1.93);// chest, barrel, shelf
addAB(-2.4,b,1.6,-1.95,b+.38,2.1);addAB(3.25,b,-1.98,4.42,b+.78,-.52);// woodpiles
// trees, rocks, logs, stumps recorded while the world was generated
for(const [x,y,z,r,h] of TRK)addCyl(x,y-.3,z,r,h*.72+.3);
for(const [x,y,z,s,ry] of RCK)addEll(x,y+s*.05,z,s*.98,s*.7,s*1.06,ry);
for(const [x,y,z,L,r,ry] of LGS){const c=Math.cos(ry)*L/2,s=-Math.sin(ry)*L/2;addCap(x-c,y,z-s,x+c,y,z+s,r)}
for(const [x,y,z,r,h] of STP)addCyl(x,y,z,r,h)}
// world distance (terrain is a height field: scaled so marching never overshoots)
function sdW(x,y,z){let d=(y-H(x,z))*.82;const a=PH.grid.get(_pk(Math.floor(x/4),Math.floor(z/4)));if(a)for(let i=0;i<a.length;i++){const e=a[i](x,y,z);if(e<d)d=e}return d}
function nW(p,out){const e=.004,x=p.x,y=p.y,z=p.z;out.set(sdW(x+e,y,z)-sdW(x-e,y,z),sdW(x,y+e,z)-sdW(x,y-e,z),sdW(x,y,z+e)-sdW(x,y,z-e));const l=out.length();if(l<1e-9)out.set(0,1,0);else out.multiplyScalar(1/l);return out}

// ================= Gorilla-Tag locomotion (after Another Axiom's open-source GorillaLocomotion), adapted to an SDF world
const GT={RH:.055,RHEAD:.17,PREC:.995,SLIDE:.03,ARM:1.5,UNSTICK:1,VLIM:.35,JMUL:1.1,JMAX:6.5,HN:6,
last:[new V3(),new V3()],was:[false,false],col:[false,false],vel:new V3(),hist:[],hi:0,avg:new V3(),lastRig:new V3(),init:false,floorOff:.45,grounded:false,airT:0,touchT:[0,0],STEP:.22,gy:-1e9,CHEST:.3};
for(let i=0;i<GT.HN;i++)GT.hist.push(new V3());
const _c1={pos:new V3(),n:new V3()},_c2={pos:new V3(),n:new V3()},_g1=new V3(),_g2=new V3(),_g3=new V3(),_g4=new V3(),_first=[new V3(),new V3()],_cur=[new V3(),new V3()];
// sphere cast through the SDF: true on contact (out.pos = sphere centre at contact, out.n = surface normal)
function sCast(s,mv,r,out){const L=mv.length(),d0=sdW(s.x,s.y,s.z)-r;
if(d0<.002){nW(s,out.n);if(L>1e-7&&mv.dot(out.n)>0&&d0>-.004)return false;out.pos.copy(s);if(d0<0)out.pos.addScaledVector(out.n,-d0);return true}
if(L<1e-7)return false;const ix=mv.x/L,iy=mv.y/L,iz=mv.z/L;let t=0;
for(let i=0;i<40;i++){t+=Math.max(i?sdW(s.x+ix*t,s.y+iy*t,s.z+iz*t)-r:d0,.002);if(t>=L)return false;
const x=s.x+ix*t,y=s.y+iy*t,z=s.z+iz*t,d=sdW(x,y,z)-r;if(d<.002){out.pos.set(x,y,z);nW(out.pos,out.n);if(d<0)out.pos.addScaledVector(out.n,-d);return true}}return false}
// cast + slide a little along the surface (two-handed holds slide more, like GorillaLocomotion)
// head sweep: like sCast, but a head already touching something may still move as long as it doesn't go deeper (never gets stuck)
function hCast(s,mv,r,out){const d0=sdW(s.x,s.y,s.z)-r;if(d0<.002){const d1=sdW(s.x+mv.x,s.y+mv.y,s.z+mv.z)-r;if(d1>=Math.min(d0,0)-1e-4)return false;out.pos.copy(s);nW(s,out.n);return true}return sCast(s,mv,r,out)}
function iCast(s,r,mv,single,out){if(!sCast(s,mv,r*GT.PREC,out))return false;
const fx=out.pos.x,fy=out.pos.y,fz=out.pos.z;_g1.copy(s).add(mv).sub(out.pos);_g1.addScaledVector(out.n,-_g1.dot(out.n)).multiplyScalar(single?.001:GT.SLIDE);
if(_g1.lengthSq()<1e-12)return true;_g2.set(fx,fy,fz);if(sCast(_g2,_g1,r,out))return true;out.pos.set(fx+_g1.x,fy+_g1.y,fz+_g1.z);return true}
// one locomotion step. head: world head position, hand[i]: world tracked hand positions (both already include the rig)
function gtStep(dt,head,hand){const g=GT;
for(let i=0;i<2;i++){_cur[i].copy(hand[i]);const d=_cur[i].distanceTo(head);if(d>g.ARM)_cur[i].sub(head).multiplyScalar(g.ARM/d).add(head)}
if(!g.init){g.last[0].copy(_cur[0]);g.last[1].copy(_cur[1]);g.lastRig.copy(RIG.position);g.gy=-1e9;g.init=true}
const col=g.col;col[0]=col[1]=false;_first[0].set(0,0,0);_first[1].set(0,0,0);
PQ=1;for(let i=0;i<2;i++){if(GHOLD[i])continue;_g3.copy(_cur[i]).sub(g.last[i]);_g3.y-=2*9.8*dt*dt;
 if(iCast(g.last[i],g.RH,_g3,true,_c1)){if(g.was[i])_first[i].copy(g.last[i]).sub(_cur[i]);else _first[i].copy(_c1.pos).sub(_cur[i]);g.vel.set(0,0,0);col[i]=true}}
PQ=0;const both=(col[0]||g.was[0])&&(col[1]||g.was[1]);
const mv=_g4.copy(_first[0]).add(_first[1]);if(both)mv.multiplyScalar(.5);
// the head may not be pushed into geometry
if(mv.lengthSq()>0){if(hCast(head,mv,g.RHEAD,_c1)){mv.copy(_c1.pos).sub(head)}}
RIG.position.add(mv);head.add(mv);for(let i=0;i<2;i++)_cur[i].add(mv);
// final hand positions: hands stop at surfaces (these are what you see)
PQ=1;for(let i=0;i<2;i++){_g3.copy(_cur[i]).sub(g.last[i]);if(!GHOLD[i]&&iCast(g.last[i],g.RH,_g3,!both,_c1)){g.last[i].copy(_c1.pos);col[i]=true}else g.last[i].copy(_cur[i])}PQ=0;
// velocity history -> launch speed when pushing off
const cv=_g3.copy(RIG.position).sub(g.lastRig).multiplyScalar(1/Math.max(dt,1e-3));g.hi=(g.hi+1)%g.HN;g.avg.addScaledVector(g.hist[g.hi],-1/g.HN).addScaledVector(cv,1/g.HN);g.hist[g.hi].copy(cv);
if(col[0]||col[1]){const sp=g.avg.length();if(sp>g.VLIM)g.vel.copy(g.avg).multiplyScalar(sp*g.JMUL>g.JMAX?g.JMAX/sp:g.JMUL)}
for(let i=0;i<2;i++){if(col[i]&&_cur[i].distanceTo(g.last[i])>g.UNSTICK){g.last[i].copy(_cur[i]);col[i]=false}g.touchT[i]=col[i]?g.touchT[i]+dt:0}
// free flight: gravity while no hand holds on
const holding=col[0]||col[1];
if(!holding){g.vel.y-=9.8*dt;g.vel.multiplyScalar(Math.pow(.92,dt));RIG.position.addScaledVector(g.vel,dt);head.addScaledVector(g.vel,dt)}
// standing support: your virtual feet are floorOff above the real floor, under your head
// (vertical only: step up onto low things, but a bed or table edge under your head never pops you up or drops you through the floor)
g.grounded=false;const fy=RIG.position.y+g.floorOff;
if(sdW(head.x,fy,head.z)<0){let lift=-1;
 for(let s=.015;s<=g.STEP+.03;s+=.03)if(sdW(head.x,fy+s,head.z)>=0){let lo=Math.max(0,s-.03),hi=s;for(let k=0;k<6;k++){const m=(lo+hi)/2;if(sdW(head.x,fy+m,head.z)>=0)hi=m;else lo=m}lift=hi;break}
 let up=0;if(lift>=0){up=Math.min(lift,Math.max(.004,dt*2.2));g.gy=fy+up}else if(g.gy>fy-.6)up=Math.max(0,g.gy-fy);// deep inside furniture: hold your last floor height
 RIG.position.y+=up;head.y+=up;g.grounded=true;if(g.vel.y<0)g.vel.y=0;if(!holding){const k=Math.pow(.0008,dt);g.vel.x*=k;g.vel.z*=k}}
// head and chest never inside walls/roof
for(const oy of[0,-g.CHEST]){_g1.set(head.x,head.y+oy,head.z);const e=sdW(_g1.x,_g1.y,_g1.z)-g.RHEAD;if(e<0){nW(_g1,_g2);if(oy<0&&_g2.y>.42)continue;
 if(g.grounded){_g2.y=0;const l=_g2.length();if(l<.35)continue;_g2.multiplyScalar(1/l)}// standing: push sideways only (no shoving up onto tables or down into the floor)
 RIG.position.addScaledVector(_g2,-e);head.addScaledVector(_g2,-e);const vn=g.vel.dot(_g2);if(vn<0)g.vel.addScaledVector(_g2,-vn)}}
// stay on the map
const hr=Math.hypot(head.x,head.z);if(hr>84){const k=(hr-84)/hr;RIG.position.x-=head.x*k;RIG.position.z-=head.z*k;head.x-=head.x*k;head.z-=head.z*k;g.vel.x*=.5;g.vel.z*=.5}
if(fy<-30){RIG.position.set(0,H(0,9.5)-g.floorOff,9.5);g.vel.set(0,0,0);g.init=false}
g.was[0]=col[0];g.was[1]=col[1];g.lastRig.copy(RIG.position);if(g.grounded)g.airT=0;else g.airT+=dt}
// rotate the rig (snap turn) around the head, keeping hand anchors consistent
const _q1=new THREE.Quaternion(),_ya=new V3(0,1,0);
function rigTurn(a,head){_q1.setFromAxisAngle(_ya,a);_g1.copy(RIG.position).sub(head).applyQuaternion(_q1);RIG.position.copy(head).add(_g1);RIG.quaternion.premultiply(_q1);
for(let i=0;i<2;i++)GT.last[i].sub(head).applyQuaternion(_q1).add(head);GT.vel.applyQuaternion(_q1);GT.lastRig.copy(RIG.position)}
// moving parts: the door (a box swinging round its hinge; once unbolted your hands pass into it so they can push it), the window sashes
let DOORA=0,PQ=0;const GHOLD=[false,false];// DOORA mirrors DR.a; PQ=1 while casting hands; GHOLD: hand i is holding something
function physYard(){
 phAdd((x,y,z)=>{if(PQ&&DR.lk<.5)return 9;const a=DR.a,c=Math.cos(a),s=Math.sin(a),px=x+.6,pz=z-2.35;return sdBox(px*c+pz*s-.59,y-(hy+1.07),-px*s+pz*c,.59,1.0,.035)},-1.85,2.2,.7,3.65);
 for(const W of WIN){const X=W.axis==='x',oz=W.oz,q=W.h/4,hw=W.w/2;phAdd((x,y,z)=>{const dx=x-W.c.x,dz=z-W.c.z,lx=X?dx:-dz,lz=X?dz:dx,ly=y-W.c.y;
  return Math.min(sdBox(lx,ly-q,lz-oz*.022,hw,q+.012,.024),sdBox(lx,ly+q-W.lift,lz+oz*.022,hw,q+.012,.024))},W.c.x-.8,W.c.z-.8,W.c.x+.8,W.c.z+.8)}
 const gp=GEN.p;phAdd((x,y,z)=>sdBox(x-gp.x,y-(gp.y+.35),z-gp.z,.48,.36,.3),gp.x-.6,gp.z-.4,gp.x+.6,gp.z+.4);
 const dp=DUMP.p;phAdd((x,y,z)=>sdBox(x-dp.x,y-(dp.y+.53),z-dp.z,1.0,.53,.66),dp.x-1.1,dp.z-.8,dp.x+1.1,dp.z+.8)}
